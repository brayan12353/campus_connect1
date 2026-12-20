import mongoose from "mongoose";

const universityApplicationSchema = new mongoose.Schema(
  {
    universityName: { type: String, required: true, trim: true, maxlength: 150 },
    acronym: { type: String, required: true, trim: true, uppercase: true, maxlength: 20 },
    officialEmail: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    address: { type: String, required: true, trim: true, maxlength: 250 },
    website: { type: String, trim: true, maxlength: 500, default: "" },
    logo: { type: String, trim: true, maxlength: 500, default: "" },
    representativeName: { type: String, required: true, trim: true, maxlength: 100 },
    representativeEmail: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    representativePhone: { type: String, trim: true, maxlength: 30, default: "" },
    representativePosition: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    reasonForJoining: { type: String, trim: true, maxlength: 2000, default: "" },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
      required: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: { type: Date, default: null },
    rejectionReason: { type: String, trim: true, maxlength: 1000, default: "" },
  },
  { timestamps: true }
);

universityApplicationSchema.index({ status: 1, createdAt: -1 });
universityApplicationSchema.index({ acronym: 1, status: 1 });
universityApplicationSchema.index({ officialEmail: 1, status: 1 });

const UniversityApplication = mongoose.model(
  "UniversityApplication",
  universityApplicationSchema
);

export default UniversityApplication;
