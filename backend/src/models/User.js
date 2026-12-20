import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const BCRYPT_HASH_PATTERN = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;
const BCRYPT_COST = 12;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    avatarUrl: {
      type: String,
      trim: true,
      default: "",
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },
    invitationTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    invitationExpiresAt: {
      type: Date,
      default: null,
    },
    passwordResetTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    passwordResetExpiresAt: {
      type: Date,
      default: null,
    },

    role: {
      type: String,
      enum: [
        "PLATFORM_ADMIN",
        "UNIVERSITY_ADMIN",
        "EVENT_ORGANIZER",
        "STUDENT",
      ],
      required: true,
    },

    universityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "University",
      required: function () {
        return this.role !== "PLATFORM_ADMIN";
      },
    },

    status: {
      type: String,
      enum: ["ACTIVE", "PENDING", "INVITED", "SUSPENDED"],
      default: "ACTIVE",
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  if (BCRYPT_HASH_PATTERN.test(this.password)) {
    return;
  }

  this.password = await bcrypt.hash(this.password, BCRYPT_COST);
});

const hashPasswordInUpdate = async function () {
  const update = this.getUpdate();
  if (!update) {
    return;
  }

  let password = update.password;
  if (update.$set && update.$set.password !== undefined) {
    password = update.$set.password;
  }

  if (typeof password !== "string" || BCRYPT_HASH_PATTERN.test(password)) {
    return;
  }

  const hashedPassword = await bcrypt.hash(password, BCRYPT_COST);
  if (update.$set) {
    update.$set.password = hashedPassword;
  } else {
    update.password = hashedPassword;
  }
};

userSchema.pre("findOneAndUpdate", hashPasswordInUpdate);
userSchema.pre("findByIdAndUpdate", hashPasswordInUpdate);
userSchema.pre("updateOne", hashPasswordInUpdate);
userSchema.pre("updateMany", hashPasswordInUpdate);

userSchema.methods.comparePassword = function (plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};

userSchema.set("toJSON", {
  transform: (_document, returnedObject) => {
    delete returnedObject.password;
    return returnedObject;
  },
});

const User = mongoose.model("User", userSchema);

export default User;