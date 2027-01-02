const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const mongoose = require("mongoose");
process.env.JWT_SECRET = randomUUID();
const app = require("./server");
const { Application } = require("./models/Application");
const { Job } = require("./models/Job");

const { PDFDocument } = require("pdf-lib");
const cfb = require("cfb");
const { validateResume, withResume } = require("./services/resume");
let pdf;
let server, base, owner, other, seeker, second, jobId, id;
const record = { title: "Test role", location: "Test", companyName: "Test company", description: "Test",
  employmentType: "contract", workplaceType: "remote", status: "published" };

async function request(path, token, status = 200, method = "GET", body) {
  const headers = token ? { Authorization: "Bearer " + token } : {};
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }
  const response = await fetch(base + path, { headers, method, body });
  if (status) assert.equal(response.status, status, method + " " + path + " returned " + response.status);
  if (response.ok && path.endsWith("/resume")) {
    assert.match(response.headers.get("content-disposition"), /^attachment/);
    return Buffer.from(await response.arrayBuffer());
  }
  const result = await response.json();
  assert.equal(result.success, response.ok);
  return status ? result.data : response.status;
}

async function account(role) {
  const data = { role, name: "Test account", email: randomUUID() + "@example.invalid", password: randomUUID() };
  return (await request("/auth/register", null, 201, "POST", data)).token;
}

function form(buffer = pdf, name = "test.pdf", type = "application/pdf") {
  const body = new FormData();
  body.append("resume", new Blob([buffer], { type }), name);
  body.append("coverLetter", "Test letter");
  return body;
}
const submit = (token, status, body = form(), job = jobId) =>
  request("/applications/" + job, token, status, "POST", body);
const create = async fields => (await request("/jobs", owner, 201, "POST", { ...record, ...fields })).job._id;

before(async () => {
  const document = await PDFDocument.create();
  document.addPage().drawText("Resume test");
  pdf = Buffer.from(await document.save());
  await mongoose.connect("mongodb://127.0.0.1:27017/hirele_test_" + randomUUID(), { serverSelectionTimeoutMS: 5000 });
  await Application.init();
  server = app.listen(0, "127.0.0.1");
  await new Promise(resolve => server.once("listening", resolve));
  base = "http://127.0.0.1:" + server.address().port + "/api";
  owner = await account("recruiter");
  other = await account("recruiter");
  seeker = await account("job_seeker");
  second = await account("job_seeker");
  jobId = await create({});
  id = (await submit(seeker, 201)).application._id;
});

after(async () => {
  server?.close();
  if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test("private details, lists and existing application indicator", async () => {
  assert.equal((await request("/jobs/" + jobId, seeker)).applicationId, id);
  const { applications } = await request("/applications/my", seeker);
  assert.equal(applications[0].job.title, record.title);
  assert.equal(applications[0].status, "submitted");
  for (const token of [seeker, owner]) {
    const { application } = await request("/applications/" + id, token);
    assert.equal(application.coverLetter, "Test letter");
    assert.equal(application.resume.extension, "pdf");
    assert.ok(!application.resume.fileId);
    assert.deepEqual(await request("/applications/" + id + "/resume", token), pdf);
  }
  const list = await request("/applications/recruiter/jobs/" + jobId, owner);
  assert.deepEqual(Object.keys(list.applications[0].applicant).sort(), ["email", "name"]);
});

test("authentication, roles and record isolation", async () => {
  await submit(null, 401);
  await submit(owner, 403);
  await request("/applications/my", owner, 403);
  await request("/applications/recruiter/summary", seeker, 403);
  await request("/applications/recruiter/jobs/" + jobId, other, 404);
  for (const token of [other, second, null]) {
    for (const suffix of ["", "/resume"]) await request("/applications/" + id + suffix, token, token ? 404 : 401);
  }
  await request("/applications/" + id + "/status", seeker, 403, "PATCH", { status: "accepted" });
  await request("/applications/" + id + "/status", other, 404, "PATCH", { status: "accepted" });
});

test("status validation, filters and scoped summary", async () => {
  const path = "/applications/" + id + "/status";
  await request(path, owner, 400, "PATCH", { status: "invalid" });
  await request(path, owner, 400, "PATCH", { status: "rejected", applicant: id });
  for (const status of ["reviewing", "shortlisted", "rejected", "accepted"]) {
    await request(path, owner, 200, "PATCH", { status });
    assert.equal((await request("/applications/" + id, seeker)).application.status, status);
  }
  assert.equal((await request("/applications/my?status=reviewing", seeker)).pagination.total, 0);
  assert.equal((await request("/applications/recruiter/summary", owner)).counts.accepted, 1);
  assert.equal((await request("/applications/recruiter/summary", other)).total, 0);
  await request("/applications/my?page=0", seeker, 400);
  await request("/applications/my?status=no", seeker, 400);
});

test("closed, draft, expired, missing and invalid jobs", async () => {
  for (const status of ["closed", "draft"]) await submit(seeker, 404, form(), await create({ status }));
  const expired = await create({});
  await Job.updateOne({ _id: expired }, { applicationDeadline: new Date(0) });
  await submit(seeker, 409, form(), expired);
  await submit(seeker, 404, form(), new mongoose.Types.ObjectId());
  await submit(seeker, 400, form(), "invalid");
  await request("/applications/bad/resume", seeker, 400);
});

test("multipart validation and size limit", async () => {
  const injected = form();
  injected.set("applicant", id);
  injected.delete("coverLetter");
  const long = form();
  long.set("coverLetter", "x".repeat(5001));
  for (const body of [injected, long, {}, new FormData(), form(Buffer.alloc(0)), form(Buffer.alloc(64)),
    form(pdf, "cv.exe"), form(pdf, "cv.pdf", "text/plain"), form(pdf, "cv.doc", "application/msword"),
    form(pdf, "cv.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document")]) {
    await submit(second, 400, body);
  }
  await submit(second, 413, form(Buffer.alloc(5242881)));
});

test("duplicate race leaves one file and one reservation, deletion preserves history", async () => {
  await submit(seeker, 409);
  const results = await Promise.all([submit(second, null), submit(second, null)]);
  assert.deepEqual(results.sort(), [201, 409]);
  assert.equal(await mongoose.connection.db.collection("resumes.files").countDocuments(), 2);
  assert.equal(await mongoose.connection.db.collection("resumes.chunks").countDocuments(), 2);
  assert.equal((await Job.findById(jobId).select("+applicationCount")).applicationCount, 2);
  await request("/jobs/" + jobId, owner, 409, "DELETE");
});

test("maximum size file round trips through GridFS", async () => {
  const trailer = pdf.lastIndexOf("startxref");
  const bytes = Buffer.concat([pdf.subarray(0, trailer), Buffer.alloc(5242880 - pdf.length, 32), pdf.subarray(trailer)]);
  const result = await submit(seeker, 201, form(bytes), await create({}));
  assert.ok(bytes.equals(await request("/applications/" + result.application._id + "/resume", owner)));
});

test("own job and extra identity fields cannot bypass role checks", async () => {
  const account = (await request("/auth/me", seeker)).user;
  const own = await Job.create({ ...record, createdBy: account.id });
  await submit(seeker, 409, form(), own.id);
  assert.equal(await Application.countDocuments({ job: own._id }), 0);
});

test("failed insert removes uploaded GridFS files, chunks and reservation", async () => {
  const db = mongoose.connection.db;
  const fresh = await create({});
  const counts = () => Promise.all(["resumes.files", "resumes.chunks"].map(name =>
    db.collection(name).countDocuments()));
  const initial = await counts();
  // This constraint applies only to this test's disposable database.
  await db.command({ collMod: "applications", validator: { status: "impossible" } });
  try {
    await submit(seeker, 500, form(), fresh);
    assert.deepEqual(await counts(), initial);
    assert.equal((await Job.findById(fresh).select("+applicationCount")).applicationCount, 0);
    await request("/jobs/" + fresh, owner, 200, "DELETE");
  } finally {
    await db.command({ collMod: "applications", validator: {} });
  }
});

const docxType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
function archive(extra = {}) {
  const file = cfb.utils.cfb_new();
  const parts = {
    "[Content_Types].xml": '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="/word/document.xml" ContentType="' + docxType + '.main+xml"/></Types>',
    "_rels/.rels": '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
    "word/document.xml": '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p/></w:body></w:document>',
    ...extra,
  };
  for (const [name, contents] of Object.entries(parts)) {
    cfb.utils.cfb_add(file, name, Buffer.from(contents), { unsafe: true });
  }
  return cfb.write(file, { type: "buffer", fileType: "zip", compression: true });
}

function compoundDoc() {
  const file = cfb.utils.cfb_new();
  const word = Buffer.alloc(4096);
  word.writeUInt16LE(0xa5ec);
  word.writeUInt16LE(0xc1, 2);
  word.writeUInt32LE(1024, 24);
  word.writeUInt32LE(1030, 28);
  word.write("Resume", 1024);
  cfb.utils.cfb_add(file, "WordDocument", word);
  cfb.utils.cfb_add(file, "0Table", Buffer.alloc(128));
  return cfb.write(file, { type: "buffer" });
}

test("DOC container and DOCX package round trip through authorized downloads", async () => {
  const applicant = await account("job_seeker");
  for (const [bytes, filename, type] of [[compoundDoc(), "cv.doc", "application/msword"], [archive(), "cv.docx", docxType]]) {
    const result = await submit(applicant, 201, form(bytes, filename, type), await create({}));
    const path = "/applications/" + result.application._id + "/resume";
    assert.ok(bytes.equals(await request(path, owner)));
    await request(path, other, 404);
  }
});

test("rejects signature-only files and malformed DOCX contents", async () => {
  const applicant = await account("job_seeker");
  const doc = Buffer.alloc(1024);
  doc.write("d0cf11e0a1b11ae1", "hex");
  doc.write("WordDocument", 512, "utf16le");
  await submit(applicant, 400, form(Buffer.from("%PDF-1.7\n%%EOF")));
  await submit(applicant, 400, form(doc, "cv.doc", "application/msword"));
  for (const parts of [{ "word/document.xml": "<invalid>" }, { "word/document.xml": "<other/>" },
    { "[Content_Types].xml": "<Types/>" }, { "word/vbaProject.bin": "unsupported" },
    { "_rels/.rels": "<!DOCTYPE Relationships><Relationships/>" }]) {
    await submit(applicant, 400, form(archive(parts), "cv.docx", docxType));
  }
});

test("DOCX entry count, ratio, per-entry and aggregate size limits", async () => {
  const validate = buffer => validateResume({ buffer, originalname: "cv.docx", mimetype: docxType, size: buffer.length });
  const entries = n => Object.fromEntries(Array.from({ length: n }, (_, i) => ["part" + i, "x"]));
  assert.ok(await validate(archive(entries(509))));
  assert.equal(await validate(archive(entries(510))), null);
  assert.equal(await validate(archive({ "ratio.bin": Buffer.alloc(100000) })), null);
  const part = Buffer.alloc(8 * 1024 ** 2 + 1);
  for (let i = 0; i < part.length - 1; i += 256) part.writeUInt32LE(i, i);
  const chunk = part.subarray(0, -1);
  const single = archive({ "one.bin": chunk });
  assert.ok(single.length < 5242880 && await validate(single));
  assert.equal(await validate(archive({ "one.bin": part })), null);
  const large = archive({ a: chunk, b: chunk, c: chunk });
  assert.ok(large.length < 5242880);
  assert.equal(await validate(large), null);
});

test("upload rate limits belong to authenticated accounts", async t => {
  // Exercise the real router separately from the server-wide IP request budget.
  const isolated = require("express")();
  isolated.use("/applications", require("./routes/applicationRoutes"));
  const listener = isolated.listen(0, "127.0.0.1");
  t.after(() => listener.close());
  await new Promise(resolve => listener.once("listening", resolve));
  const url = "http://127.0.0.1:" + listener.address().port + "/applications/" + jobId;
  const attempt = async token => (await fetch(url, {
    method: "POST", headers: { Authorization: "Bearer " + token }, body: new FormData(),
  })).status;
  const applicant = await account("job_seeker");
  for (let i = 0; i < 20; i++) assert.equal(await attempt(applicant), 400);
  assert.equal(await attempt(applicant), 429);
  assert.equal(await attempt(seeker), 400);
});

test("concurrency gate releases permits after handler failures", async () => {
  const { Readable } = require("node:stream");
  const gate = Promise.withResolvers();
  const upload = withResume(async () => {
    await gate.promise;
    throw new Error("test failure");
  });
  const run = id => {
    const data = "--test\r\nContent-Disposition: form-data; name=\"coverLetter\"\r\n\r\nhi\r\n--test--\r\n";
    const req = Readable.from([Buffer.from(data)]);
    req.headers = { "content-length": String(data.length), "content-type": "multipart/form-data; boundary=test" };
    req.user = { id };
    req.is = () => true;
    return upload(req, { status: code => ({ json: () => code }) });
  };
  const pending = [run("a"), run("a")];
  assert.equal(await run("a"), 429);
  pending.push(run("b"), run("c"));
  assert.equal(await run("d"), 429);
  gate.resolve();
  for (const result of await Promise.allSettled(pending)) assert.equal(result.reason.message, "test failure");
  await assert.rejects(run("a"), /test failure/);
});

test("interrupted multipart requests release permits", { timeout: 3000 }, async () => {
  const { PassThrough } = require("node:stream");
  const upload = withResume(() => assert.fail("Unexpected submission"));
  for (let i = 0; i < 3; i++) {
    const req = new PassThrough();
    req.headers = { "content-type": "multipart/form-data; boundary=test", "content-length": "250" };
    req.is = () => true;
    req.user = { id: "interrupted" };
    const res = { status: () => assert.fail("Leaked upload permit") };
    const pending = upload(req, res);
    req.write('--test\r\nContent-Disposition: form-data; name="resume"; filename="test.pdf"\r\n\r\n');
    res.destroyed = true;
    req.destroy();
    await pending;
    assert.equal(req.file, undefined);
  }
});

test("GridFS metadata insert failure clears partial chunks and reservation", async t => {
  const db = mongoose.connection.db;
  const job = await create({});
  const chunks = db.collection("resumes.chunks");
  const initial = await chunks.countDocuments();
  await db.command({ collMod: "resumes.files", validator: { length: -1 } });
  t.after(() => db.command({ collMod: "resumes.files", validator: {} }));
  await submit(seeker, 500, form(), job);
  assert.equal(await chunks.countDocuments(), initial);
  assert.equal((await Job.findById(job).select("+applicationCount")).applicationCount, 0);
});

test("unhandled parser errors use safe JSON", async () => {
  const response = await fetch(base + "/applications/my", {
    method: "POST", headers: { "Content-Type": "application/json; charset=unsupported" }, body: "{}",
  });
  assert.equal(response.status, 415);
  assert.deepEqual(await response.json(), { success: false, message: "Unsupported request format." });
});

test("cleanup preserves a referenced file even if the insert reports an error", async t => {
  const job = await create({});
  const insert = Application.create.bind(Application);
  let saved;
  t.mock.method(Application, "create", async data => {
    saved = await insert(data);
    throw Object.assign(new Error("Simulated failed acknowledgement"), { code: 11000 });
  });
  await submit(seeker, 409, form(), job);
  assert.ok(pdf.equals(await request("/applications/" + saved.id + "/resume", seeker)));
  assert.equal((await Job.findById(job).select("+applicationCount")).applicationCount, 1);
});

test("cleanup failure preserves the original response and releases the job reservation", async t => {
  const job = await create({});
  t.mock.method(Application, "create", async () => {
    throw Object.assign(new Error("Simulated duplicate"), { code: 11000 });
  });
  t.mock.method(mongoose.mongo.GridFSBucket.prototype, "delete", async () => {
    throw new Error("Simulated cleanup error");
  });
  const warnings = t.mock.method(console, "warn", () => {});
  await submit(seeker, 409, form(), job);
  assert.equal((await Job.findById(job).select("+applicationCount")).applicationCount, 0);
  assert.equal(warnings.mock.calls.length, 1);
  assert.match(warnings.mock.calls[0].arguments[0], /Reconciliation required/);
});
