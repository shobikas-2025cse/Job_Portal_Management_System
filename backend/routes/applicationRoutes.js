const router = require("express").Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const { uploadLimit, withResume } = require("../services/resume");
const controller = require("../controllers/applicationController");

const seeker = authorizeRoles("job_seeker");
const recruiter = authorizeRoles("recruiter");
const participant = authorizeRoles("job_seeker", "recruiter");

router.use((req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
}, protect);

for (const param of ["jobId", "id"]) {
  router.param(param, (req, res, next, id) => {
    if (!/^[a-f\d]{24}$/i.test(id)) {
      return res.status(400).json({ success: false, message: "Invalid identifier." });
    }
    next();
  });
}

router.post("/:jobId", seeker, uploadLimit, withResume(controller.apply));
router.get("/my", seeker, controller.list);
router.get("/recruiter/jobs/:jobId", recruiter, controller.list);
router.get("/recruiter/summary", recruiter, controller.summary);
router.get("/:id", participant, controller.details);
router.get("/:id/resume", participant, controller.download);
router.patch("/:id/status", recruiter, controller.updateStatus);

module.exports = router;
