const { pipeline } = require("node:stream/promises");
const { randomUUID } = require("node:crypto");
const { z } = require("zod");
const { Job } = require("../models/Job");
const { Application, statuses } = require("../models/Application");
const { bucket, validateResume, deleteUnreferencedUpload } = require("../services/resume");

const fail = (res, status, message) => res.status(status).json({ success: false, message });
const send = (res, message, data, status = 200) => res.status(status).json({ success: true, message, data });
const missing = res => fail(res, 404, "Application not found.");
const duplicate = res => res.status(409).json({
  success: false, code: "ALREADY_APPLIED", message: "You have already applied to this job.",
});
const submission = z.strictObject({ coverLetter: z.string().trim().max(5000).optional() });
const update = z.strictObject({ status: z.enum(statuses) });
const query = z.strictObject({
  status: z.enum(statuses).optional(),
  page: z.string().regex(/^[1-9]\d{0,4}$/).transform(Number).pipe(z.number().max(10000)).default(1),
});

async function rollbackSubmission(jobId, upload, insertStarted, error) {
  // An acknowledgement can be lost after a successful write. Only compensate
  // definite rejections, never an insert whose outcome is still unknown.
  if (insertStarted && ![11000, 121].includes(error.code) && error.name !== "ValidationError") {
    console.warn("Application insert outcome unknown. Reconciliation required.");
    return;
  }
  if (upload && await Application.exists({ "resume.fileId": upload.id }).read("primary")) return;
  const results = await Promise.allSettled([
    upload && deleteUnreferencedUpload(upload.id),
    Job.updateOne({ _id: jobId }, { $inc: { applicationCount: -1 } }, { timestamps: false }),
  ]);
  if (results.some(result => result.status === "rejected")) {
    console.warn("Application cleanup incomplete. Reconciliation required.");
  }
}

exports.apply = async (req, res) => {
  const body = submission.safeParse(req.body);
  if (!body.success) return fail(res, 400, "Only an optional cover letter of up to 5000 characters is allowed.");
  const resume = await validateResume(req.file);
  if (res.destroyed) return;
  if (!resume) return fail(res, 400, "Upload a valid PDF, DOC or DOCX resume up to 5 MB.");

  const identity = { job: req.params.jobId, applicant: req.user._id };
  if (await Application.exists(identity)) return duplicate(res);
  // Reserve the job atomically against deletion while the file and application are saved.
  const job = await Job.findOneAndUpdate({
    _id: identity.job, createdBy: { $ne: identity.applicant }, status: "published",
    $or: [{ applicationDeadline: null }, { applicationDeadline: { $gt: new Date() } }],
  }, { $inc: { applicationCount: 1 } }, { timestamps: false }).select("createdBy");
  if (!job) {
    if (!await Job.exists({ _id: identity.job, status: "published" })) return fail(res, 404, "Job not found.");
    return fail(res, 409, "This job is no longer accepting applications from this account.");
  }

  let upload, application;
  let insertStarted = false;
  try {
    upload = bucket().openUploadStream(randomUUID() + "." + resume.extension);
    await pipeline([req.file.buffer], upload);
    insertStarted = true;
    application = await Application.create({
      ...identity, ...body.data, recruiter: job.createdBy, resume: { ...resume, fileId: upload.id },
    });
  } catch (error) {
    await rollbackSubmission(job._id, upload, insertStarted, error).catch(() => {
      console.warn("Application cleanup could not be verified. Reconciliation required.");
    });
    if (insertStarted && error.code === 11000) return duplicate(res);
    throw error;
  }
  const { _id, status, appliedAt } = application;
  send(res, "Application submitted.", { application: { _id, status, appliedAt } }, 201);
};

exports.list = async (req, res) => {
  const parsed = query.safeParse(req.query);
  if (!parsed.success) return fail(res, 400, "Invalid status or page.");
  const { status, page } = parsed.data;
  const limit = 12;
  const { jobId } = req.params;
  let job;
  if (jobId) {
    job = await Job.findOne({ _id: jobId, createdBy: req.user._id }).select("title companyName");
    if (!job) return fail(res, 404, "Job not found.");
  }
  const filter = job ? { job: job._id, recruiter: req.user._id } : { applicant: req.user._id };
  if (status) filter.status = status;
  const records = Application.find(filter).select("appliedAt status statusUpdatedAt")
    .sort({ appliedAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit);
  if (job) records.populate("applicant", "name email -_id");
  else records.populate("job", "title companyName status");
  const [applications, total] = await Promise.all([records.lean(), Application.countDocuments(filter)]);
  send(res, "Applications fetched.", {
    job, applications, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
};

// Job.createdBy is immutable. The recruiter reference is copied from the job on submission.
function scope(req) {
  const field = req.user.role === "recruiter" ? "recruiter" : "applicant";
  return { _id: req.params.id, [field]: req.user._id };
}

exports.details = async (req, res) => {
  const request = Application.findOne(scope(req))
    .select("coverLetter appliedAt statusUpdatedAt status resume.extension resume.size")
    .populate("job", "title companyName status");
  if (req.user.role === "recruiter") request.populate("applicant", "name email -_id");
  const application = await request.lean();
  if (!application) return missing(res);
  send(res, "Application fetched.", { application });
};

exports.download = async (req, res) => {
  const application = await Application.findOne(scope(req)).select("+resume.fileId");
  if (!application) return missing(res);
  const { fileId, mimeType, size, extension } = application.resume;
  const storage = bucket();
  if (!await storage.find({ _id: fileId }).hasNext()) return fail(res, 404, "Resume unavailable.");
  res.set({
    "Content-Disposition": 'attachment; filename="resume.' + extension + '"',
    "Content-Type": mimeType,
    "Content-Length": String(size),
    "X-Content-Type-Options": "nosniff",
  });
  await pipeline(storage.openDownloadStream(fileId), res);
};

exports.updateStatus = async (req, res) => {
  const parsed = update.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, "Provide a valid application status.");
  const application = await Application.findOneAndUpdate(scope(req),
    { $set: { status: parsed.data.status, statusUpdatedAt: new Date() } },
    { returnDocument: "after", runValidators: true }).select("status statusUpdatedAt");
  if (!application) return missing(res);
  send(res, "Application status updated.", { application });
};

exports.summary = async (req, res) => {
  const groups = await Application.aggregate([
    { $match: { recruiter: req.user._id } },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);
  const counts = Object.fromEntries(statuses.map(status => [status, 0]));
  let total = 0;
  for (const group of groups) {
    counts[group._id] = group.count;
    total += group.count;
  }
  send(res, "Application summary fetched.", { total, counts });
};
