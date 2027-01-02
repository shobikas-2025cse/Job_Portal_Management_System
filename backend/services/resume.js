const mongoose = require("mongoose");
const multer = require("multer");
const { extname } = require("node:path");
const { Worker } = require("node:worker_threads");
const { once } = require("node:events");
const { promisify } = require("node:util");
const { rateLimit } = require("express-rate-limit");

const types = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

const upload = promisify(multer({
  storage: multer.memoryStorage(),
  limits: { files: 1, fields: 1, parts: 2, fieldNameSize: 32, fieldSize: 20000,
    fieldNestingDepth: 0, fileSize: 5 * 1024 * 1024 },
}).single("resume"));

const uploadLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  keyGenerator: req => req.user.id,
  message: { success: false, message: "Too many uploads. Try again later." },
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

const active = new Map();
let inFlight = 0;

const withResume = handler => async (req, res) => {
  if (req.aborted || res.destroyed) return;
  if (!req.is("multipart/form-data")) {
    return res.status(400).json({ success: false, message: "Upload a resume using multipart form data." });
  }
  const id = req.user.id;
  if (inFlight >= 4 || (active.get(id) || 0) >= 2) {
    return res.status(429).json({ success: false, message: "Uploads busy. Please retry shortly." });
  }
  inFlight++;
  active.set(id, (active.get(id) || 0) + 1);
  try {
    try {
      await upload(req, res);
    } catch (error) {
      if (res.destroyed) return;
      const large = error.code === "LIMIT_FILE_SIZE";
      return res.status(large ? 413 : 400).json({
        success: false,
        message: large ? "Resume exceeds 5 MB." : "Send one resume and an optional cover letter.",
      });
    }
    if (!res.destroyed) await handler(req, res);
  } finally {
    delete req.file;
    inFlight--;
    if (active.get(id) === 1) active.delete(id);
    else active.set(id, active.get(id) - 1);
  }
};

async function validateResume(file) {
  if (!file || file.size < 8 || file.size > 5 * 1024 ** 2) return null;
  const extension = extname(file.originalname).slice(1).toLowerCase();
  const mimeType = types[extension];
  if (!Object.hasOwn(types, extension) || file.mimetype !== mimeType) return null;
  const { buffer, size } = file;
  // Bound synchronous parser work without blocking the HTTP event loop.
  const worker = new Worker(require.resolve("./documentWorker"), {
    workerData: { buffer, extension },
    resourceLimits: { maxOldGenerationSizeMb: 64 },
    stdout: true, stderr: true, env: {},
  });
  try {
    const [valid] = await once(worker, "message", { signal: AbortSignal.timeout(5000) });
    return valid ? { extension, mimeType, size } : null;
  } catch {
    return null;
  } finally {
    await worker.terminate();
  }
}

const bucketName = "resumes";
function bucket() {
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName });
}

async function deleteUnreferencedUpload(id) {
  try {
    await bucket().delete(id);
  } catch (error) {
    // GridFS also reports "file not found" after removing partial chunks
    // when the files metadata insert failed. Confirm both collections are clear.
    const db = mongoose.connection.db;
    if (await db.collection(bucketName + ".files").findOne({ _id: id }, { projection: { _id: 1 } }) ||
        await db.collection(bucketName + ".chunks").findOne({ files_id: id }, { projection: { _id: 1 } })) {
      throw error;
    }
  }
}

module.exports = { uploadLimit, withResume, validateResume, bucket, deleteUnreferencedUpload };
