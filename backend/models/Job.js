const mongoose = require("mongoose");

const employmentTypes = ["full_time", "part_time", "internship", "contract"];
const workplaceTypes = ["onsite", "remote", "hybrid"];
const statuses = ["draft", "published", "closed"];
const text = maxlength => ({ type: String, required: true, trim: true, maxlength });

const jobSchema = new mongoose.Schema({
  title: text(150),
  companyName: text(150),
  location: text(150),
  description: text(10000),
  requirements: { ...text(5000), required: false, default: "" },
  responsibilities: { ...text(5000), required: false, default: "" },
  employmentType: { type: String, enum: employmentTypes, required: true },
  workplaceType: { type: String, enum: workplaceTypes, required: true },
  salaryMin: { type: Number, min: 0 },
  salaryMax: { type: Number, min: 0 },
  skills: { type: [text(60)], validate: skills => skills.length <= 30 },
  applicationDeadline: Date,
  applicationCount: { type: Number, default: 0, select: false },
  status: { type: String, enum: statuses, required: true, default: "draft" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
}, { timestamps: true, optimisticConcurrency: true });

jobSchema.pre("validate", function () {
  if (this.salaryMin != null && this.salaryMax != null && this.salaryMax < this.salaryMin) {
    this.invalidate("salaryMax", "Maximum salary must be at least the minimum salary.");
  }
  if (this.applicationDeadline && this.applicationDeadline <= new Date() &&
      (this.isModified("applicationDeadline") || this.status === "published")) {
    this.invalidate("applicationDeadline", "Choose a future deadline or clear it.");
  }
});

jobSchema.index({ status: 1, createdAt: -1, _id: -1 });
jobSchema.index({ createdBy: 1, createdAt: -1, _id: -1 });

module.exports = { Job: mongoose.model("Job", jobSchema), employmentTypes, workplaceTypes, statuses };
