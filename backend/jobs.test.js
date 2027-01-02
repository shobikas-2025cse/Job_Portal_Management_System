const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const mongoose = require("mongoose");
process.env.JWT_SECRET = randomUUID();
const app = require("./server");

let server, base, owner, other, seeker, draft, closed, published;
const job = {
  title: "Designer", companyName: "Integration Labs", location: "Chennai",
  employmentType: "part_time", workplaceType: "hybrid", skills: ["C++"],
  salaryMin: 20, salaryMax: 50, description: "Integration test",
  applicationDeadline: new Date(Date.now() + 86400000).toISOString(),
};

async function request(path, status = 200, token, method = "GET", body) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  const response = await fetch(base + path, { method, headers, body: JSON.stringify(body) });
  const result = await response.json();
  assert.equal(response.status, status, path + " " + result.message);
  assert.equal(result.success, status < 400);
  return result.data;
}

async function account(role) {
  const credentials = { email: randomUUID() + "@example.invalid", password: randomUUID() };
  await request("/auth/register", 201, null, "POST", { ...credentials, name: "Integration Tester", role });
  return (await request("/auth/login", 200, null, "POST", credentials)).token;
}
const create = async fields => (await request("/jobs", 201, owner, "POST", { ...job, ...fields })).job._id;

before(async () => {
  await mongoose.connect("mongodb://127.0.0.1:27017/hirele_test_" + randomUUID(), { serverSelectionTimeoutMS: 5000 });
  server = app.listen(0, "127.0.0.1");
  await new Promise(resolve => server.once("listening", resolve));
  base = "http://127.0.0.1:" + server.address().port + "/api";
  owner = await account("recruiter");
  other = await account("recruiter");
  seeker = await account("job_seeker");
  draft = await create({});
  closed = await create({ status: "closed" });
  published = await create({ status: "published" });
  await create({ title: "Analyst", companyName: "Second", skills: [], location: "Delhi",
    employmentType: "contract", workplaceType: "remote", status: "published" });
});

after(async () => {
  server?.close();
  if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test("health and authenticated session", async () => {
  await request("/health");
  assert.equal((await request("/auth/me", 200, owner)).user.role, "recruiter");
  assert.equal((await request("/auth/me", 200, seeker)).user.role, "job_seeker");
});
test("public and seeker listings and details", async () => {
  for (const token of [null, seeker]) {
    const { jobs } = await request("/jobs", 200, token);
    assert.equal(jobs.length, 2);
    assert.ok(jobs.every(item => item.status === "published"));
    assert.equal((await request("/jobs/" + published, 200, token)).job.description, job.description);
    for (const id of [draft, closed]) await request("/jobs/" + id, 404, token);
  }
});
test("private listings and default draft", async () => {
  assert.equal((await request("/jobs?mine=true", 200, owner)).jobs.length, 4);
  assert.equal((await request("/jobs?mine=true", 200, other)).jobs.length, 0);
  assert.equal((await request("/jobs/" + draft, 200, owner)).job.status, "draft");
  await request("/jobs/" + closed, 404, other);
});
test("authentication and role checks", async () => {
  for (const [token, status] of [[null, 401], ["invalid", 401], [seeker, 403]]) {
    await request("/jobs?mine=true", status, token);
    await request("/jobs", status, token, "POST", job);
    await request("/jobs/" + draft, status, token, "PATCH", { title: "Denied" });
    await request("/jobs/" + draft, status, token, "DELETE");
  }
});
test("other recruiter cannot change published jobs", async () => {
  await request("/jobs/" + published, 404, other, "PATCH", { title: "Denied" });
  await request("/jobs/" + published, 404, other, "DELETE");
});
test("literal search and filters", async () => {
  for (const query of ["search=design", "search=LABS", "search=C%2B%2B", "location=chen",
    "employmentType=part_time", "workplaceType=hybrid", "location=Chennai&workplaceType=hybrid&employmentType=part_time"]) {
    assert.deepEqual((await request("/jobs?" + query)).jobs.map(item => item._id), [published]);
  }
  assert.equal((await request("/jobs?search=.*")).jobs.length, 0);
});
test("pagination", async () => {
  const first = await request("/jobs?limit=1");
  assert.deepEqual(first.pagination, { total: 2, totalPages: 2, page: 1, limit: 1 });
  assert.equal(first.jobs.length, 1);
  assert.notEqual(first.jobs[0]._id, (await request("/jobs?limit=1&page=2")).jobs[0]._id);
});
test("invalid queries and IDs", async () => {
  for (const q of ["page=0", "limit=51", "page=10001", "search[$ne]=x", "status=draft", "limit=1.1"]) {
    await request("/jobs?" + q, 400);
  }
  await request("/jobs/bad", 400);
});
test("invalid input including partial ranges and ownership injection", async () => {
  for (const fields of [{ title: " " }, { createdBy: draft }, { applicationDeadline: "2000-01-01" },
    { applicationDeadline: "2099-02-30" }, { salaryMax: 1 }, { skills: [2] }, { status: "other" }]) {
    await request("/jobs", 400, owner, "POST", { ...job, ...fields });
  }
  await request("/jobs/" + draft, 400, owner, "PATCH", { salaryMin: 100 });
  await request("/jobs/" + draft, 400, owner, "PATCH", {});
});
test("owner can publish, edit, close and delete", async () => {
  const path = "/jobs/" + draft;
  await request(path, 200, owner, "PATCH", { status: "published", title: "Edited" });
  assert.equal((await request(path)).job.title, "Edited");
  await request(path, 200, owner, "PATCH", { status: "closed" });
  await request(path, 404);
  await request(path, 200, owner, "DELETE");
  await request(path, 404, owner);
});
