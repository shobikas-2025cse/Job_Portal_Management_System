const mongoose = require("mongoose");
const statuses = ["submitted", "reviewing", "shortlisted", "rejected", "accepted"];
const reference = ref => ({ type: mongoose.Schema.Types.ObjectId, ref, required: true, immutable: true });

const schema = new mongoose.Schema({
  job: reference("Job"),
  applicant: reference("User"),
  recruiter: reference("User"),
  resume: {
    fileId: { type: mongoose.Schema.Types.ObjectId, required: true, select: false, immutable: true },
    extension: { type: String, enum: ["pdf", "doc", "docx"], required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true, min: 1, max: 5 * 1024 * 1024 },
  },
  coverLetter: { type: String, trim: true, maxlength: 5000, default: "" },
  status: { type: String, enum: statuses, default: "submitted", required: true },
  appliedAt: { type: Date, default: Date.now, immutable: true },
  statusUpdatedAt: { type: Date, default: Date.now },
}, { timestamps: true });

schema.index({ job: 1, applicant: 1 }, { unique: true });
schema.index({ applicant: 1, appliedAt: -1, _id: -1 });
schema.index({ job: 1, appliedAt: -1, _id: -1 });
schema.index({ recruiter: 1, status: 1 });

module.exports = { Application: mongoose.model("Application", schema), statuses };
