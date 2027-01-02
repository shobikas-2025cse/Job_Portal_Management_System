const router = require("express").Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const { Job } = require("../models/Job");
const { Application } = require("../models/Application");
const schemas = require("../validators/job");

const requireRecruiter = authorizeRoles("recruiter");
const recruiter = [protect, requireRecruiter];
const fail = (res, status, message) => res.status(status).json({ success: false, message });
const send = (res, message, data, status = 200) => res.status(status).json({ success: true, message, data });
const missing = res => fail(res, 404, "Job not found.");
const literal = value => new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");

function validate(schema, source = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const issue = result.error.issues[0];
      const field = issue.path.join(".");
      return fail(res, 400, field ? field + ": " + issue.message : issue.message);
    }
    req.input = result.data;
    next();
  };
}

router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

router.param("id", (req, res, next, id) => {
  if (!/^[a-f\d]{24}$/i.test(id)) return fail(res, 400, "Invalid job ID.");
  next();
});

router.get("/", validate(schemas.list, "query"),
  (req, res, next) => req.input.mine === "true" ? protect(req, res, next) : next(),
  (req, res, next) => req.input.mine === "true" ? requireRecruiter(req, res, next) : next(),
  async (req, res) => {
    const { mine, search, location, employmentType, workplaceType, page, limit } = req.input;
    const filter = mine === "true" ? { createdBy: req.user._id } : { status: "published" };
    if (employmentType) filter.employmentType = employmentType;
    if (workplaceType) filter.workplaceType = workplaceType;
    if (location) filter.location = literal(location);
    if (search) filter.$or = ["title", "companyName", "skills"].map(key => ({ [key]: literal(search) }));

    const [jobs, total] = await Promise.all([
      Job.find(filter).select("-__v -description -requirements -responsibilities")
        .sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Job.countDocuments(filter),
    ]);
    send(res, "Jobs fetched.", { jobs, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  });

router.get("/:id", (req, res, next) => req.headers.authorization ? protect(req, res, next) : next(),
  async (req, res) => {
    const visibility = [{ status: "published" }];
    if (req.user?.role === "recruiter") visibility.push({ createdBy: req.user._id });
    const job = await Job.findOne({ _id: req.params.id, $or: visibility }).select("-__v");
    if (!job) return missing(res);
    const previous = req.user?.role === "job_seeker"
      ? await Application.exists({ job: job._id, applicant: req.user._id })
      : null;
    send(res, "Job fetched.", { job, applicationId: previous?._id });
  });

router.post("/", ...recruiter, validate(schemas.create), async (req, res) => {
  const job = await Job.create({ ...req.input, createdBy: req.user._id });
  send(res, "Job created.", { job }, 201);
});

router.patch("/:id", ...recruiter, validate(schemas.update), async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, createdBy: req.user._id });
  if (!job) return missing(res);
  job.set(req.input);
  await job.save();
  send(res, "Job updated.", { job });
});

router.delete("/:id", ...recruiter, async (req, res) => {
  const owned = { _id: req.params.id, createdBy: req.user._id };
  const result = await Job.deleteOne({ ...owned, applicationCount: { $not: { $gt: 0 } } });
  if (!result.deletedCount) {
    if (!await Job.exists(owned)) return missing(res);
    return fail(res, 409, "This job has applications. Close it to preserve applicant history.");
  }
  send(res, "Job deleted.", { id: req.params.id });
});

router.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.name === "ValidationError") return fail(res, 400, Object.values(error.errors)[0].message);
  if (error.name === "VersionError") return fail(res, 409, "Job changed. Reload and try again.");
  if (error instanceof URIError) return fail(res, 400, "Invalid job ID.");
  fail(res, 500, "Unable to process the job request.");
});

module.exports = router;
