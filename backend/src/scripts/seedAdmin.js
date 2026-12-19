import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { z } from "zod";
import User from "../models/User.js";

dotenv.config({
  path: new URL("../../.env", import.meta.url),
  quiet: true,
});

const seedSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email("Invalid administrator email").trim().toLowerCase(),
  password: z
    .string()
    .min(8, "Administrator password must be at least 8 characters")
    .max(72)
    .regex(/[A-Z]/)
    .regex(/[a-z]/)
    .regex(/[0-9]/),
});

const runSeed = async () => {
  try {
    const result = seedSchema.safeParse({
      name: process.env.ADMIN_NAME,
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    });

    if (!result.success) {
      console.error("Invalid administrator seed configuration");
      process.exitCode = 1;
      return;
    }

    if (!process.env.MONGO_URI) {
      console.error("MONGO_URI is required");
      process.exitCode = 1;
      return;
    }

    await mongoose.connect(process.env.MONGO_URI);

    const existingAdmin = await User.findOne({
      email: result.data.email,
    });

    if (existingAdmin) {
      console.log("Platform administrator seed account already exists");
      return;
    }

    const duplicateAdmin = await User.findOne({
      role: "PLATFORM_ADMIN",
    });

    if (duplicateAdmin) {
      console.log("A platform administrator already exists");
      return;
    }

    await User.create({
      name: result.data.name,
      email: result.data.email,
      password: await bcrypt.hash(result.data.password, 12),
      role: "PLATFORM_ADMIN",
      status: "ACTIVE",
    });

    console.log("Platform administrator created successfully");
  } catch (error) {
    console.error("Unable to seed platform administrator");
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

await runSeed();
