import mongoose from "mongoose";

const registrationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    universityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "University",
      required: true,
    },
    status: {
      type: String,
      enum: ["REGISTERED", "CANCELLED"],
      default: "REGISTERED",
      required: true,
    },
    attendanceStatus: {
      type: String,
      enum: ["NOT_MARKED", "PRESENT", "ABSENT"],
      default: "NOT_MARKED",
      required: true,
    },
    registeredAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
    attendanceMarkedAt: {
      type: Date,
      default: null,
    },
    attendanceMarkedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

registrationSchema.index(
  { studentId: 1, eventId: 1 },
  { unique: true }
);
registrationSchema.index({ eventId: 1, status: 1, attendanceStatus: 1 });
registrationSchema.index({ studentId: 1, status: 1 });

const Registration = mongoose.model("Registration", registrationSchema);

export default Registration;
