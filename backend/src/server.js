import dotenv from "dotenv";

dotenv.config({
  path: new URL("../.env", import.meta.url),
  quiet: true,
});
import express from "express";
import cors from "cors";
import helmet from "helmet";
import connectDB from "./config/db.js";
import universityRoutes from "./routes/universityRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import registrationRoutes from "./routes/registrationRoutes.js";
import universityApplicationRoutes from "./routes/universityApplicationRoutes.js";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use("/api/universities", universityRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/registrations", registrationRoutes);
app.use("/api/v1/university-applications", universityApplicationRoutes);

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CampusConnect API is running",
    database: "connected",
  });
});

const startServer = async () => {
  await connectDB();

  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`CampusConnect server running on port ${PORT}`);
  });
};

startServer();
