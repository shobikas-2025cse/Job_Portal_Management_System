# HIRELE – API Contract

## Project

Job Portal Management System

## Stack

- Frontend: React, Vite, JavaScript, Tailwind CSS
- Backend: Node.js, Express.js
- Database: MongoDB Atlas, Mongoose
- Authentication: JWT, bcrypt
- Validation: Zod
- HTTP client: Axios

## User Roles

1. Job Seeker
2. Recruiter
3. Admin

## Authentication

POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET /api/auth/me

Registration supports job_seeker and recruiter.
Admin accounts must be provisioned securely.

## Job APIs

Use the existing Bearer token for protected operations. IDs are 24 hexadecimal characters.
All responses use the envelope below.

| Method and path | Access | Success data |
| --- | --- | --- |
| GET /api/jobs | Published jobs for everyone | 200 `{ jobs, pagination }` |
| GET /api/jobs?mine=true | Recruiter's own jobs in all states | 200 `{ jobs, pagination }` |
| GET /api/jobs/:id | Published jobs or the authenticated recruiter's own job | 200 `{ job }` |
| POST /api/jobs | Recruiter | 201 `{ job }` |
| PATCH /api/jobs/:id | Owning recruiter | 200 `{ job }` |
| DELETE /api/jobs/:id | Owning recruiter | 200 `{ id }` |

### List parameters

- `search` matches literal text in title, company name or skills (up to 100 characters).
- `location` matches literal text up to 150 characters. Both searches ignore case.
- `employmentType` and `workplaceType` match the exact values below. Filters combine with AND.
- `mine` defaults to false. Only the verified account can supply the owner identity.
- `page` defaults to 1 (1–10000). `limit` defaults to 12 (1–50). Use positive decimal integers.
- `pagination` contains page, limit, total and totalPages. Results sort by createdAt then _id, both descending.
  Cards omit description, requirements and responsibilities. Fetch details for full text.

### JSON fields

| Field | Format |
| --- | --- |
| title, companyName, location | Required nonblank strings, each up to 150 characters |
| description | Required nonblank string, up to 10000 characters |
| requirements, responsibilities | Optional strings up to 5000 characters each, default empty |
| employmentType | Required, full_time, part_time, internship or contract |
| workplaceType | Required, onsite, remote or hybrid |
| salaryMin, salaryMax | Optional nonnegative numbers up to Number.MAX_SAFE_INTEGER. Minimum cannot exceed maximum. Null clears a bound. |
| skills | Optional array of up to 30 nonblank strings of at most 60 characters each, default empty |
| applicationDeadline | Optional future ISO date (end of day UTC) or timestamp with time zone. Null clears it. |
| status | draft (default), published or closed |

PATCH requires at least one writable field. Omitted fields retain their values.
The server sets _id, createdBy (User reference), createdAt and updatedAt. Unknown fields are rejected.
Status controls visibility. A deadline does not automatically close a job.
To edit a published job after its deadline, extend or clear the deadline or change its status.

Invalid IDs, query parameters or fields return 400. Missing or invalid authentication on
protected requests returns 401. Invalid credentials supplied to detail requests also return 401.
An unauthorized role returns 403. Missing jobs, private jobs outside the viewer's scope and
non-owner mutations return 404. Concurrent save conflicts return 409. Rate limiting returns 429.

### Integration checks

Run `node --test jobs.test.js` in backend with MongoDB running on local port 27017.
The suite creates and removes a randomly named local test database and uses a temporary signing key.

## Application APIs

All routes require a Bearer token. These job-specific routes replace the earlier placeholder paths.

| Method and path | Access and response data |
| --- | --- |
| POST /api/applications/:jobId | Job seeker, 201 `{ application }` |
| GET /api/applications/my | Job seeker, own `{ applications, pagination }` |
| GET /api/applications/:id | Applicant or owning recruiter, `{ application }` |
| GET /api/applications/:id/resume | Applicant or owning recruiter, binary attachment |
| GET /api/applications/recruiter/jobs/:jobId | Owning recruiter, `{ job, applications, pagination }` |
| PATCH /api/applications/:id/status | Owning recruiter, JSON `{ status }`, returns `{ application }` |
| GET /api/applications/recruiter/summary | Recruiter, own `{ total, counts }` by status |

Submit multipart/form-data with one nonempty `resume` (PDF, DOC or DOCX, at most
5 MiB) and optional `coverLetter` (up to 5000 characters). Applicant identity and
job ownership come from the server. Only published jobs before their deadline
accept applications. Job details include `data.applicationId` for authenticated
seekers who already applied. Jobs with applications must be closed instead of deleted.
Job ownership is immutable. Each application stores the verified job owner at
submission. Details and downloads require the applicant or that owner.

Both lists accept optional `status` and `page` (1–10000), newest first with 12 per page.
Statuses are submitted (initial), reviewing, shortlisted, rejected and accepted.
Details include the cover letter and resume type and size. Recruiters see applicant
name and email. GridFS identifiers and storage filenames stay private.

Errors use the standard envelope. Invalid fields or file contents return 400,
missing authentication 401, forbidden role 403, absent or inaccessible record 404,
duplicate or ineligible application 409 and oversized upload 413. Uploads return
429 after 20 attempts per account in 15 minutes or while concurrency limits are
reached (two per account, four per server process). The general IP limit still applies.
Duplicate responses additionally include `code: "ALREADY_APPLIED"`.

### Application storage and testing

Files use the current MongoDB database's `resumes.files` and `resumes.chunks`
GridFS collections. No additional storage credentials are required. The server
checks extension, MIME and document structure. DOCX archives allow at most
512 entries, 8 MiB per expanded entry, 24 MiB total expanded data and a maximum
100:1 expansion ratio per entry. Validation runs in memory with a five-second
parser timeout. Encrypted files are unsupported. This is not malware scanning.
Downloads are attachments. Applications and files are retained when a job closes.
There is no application deletion endpoint.

Failed submissions attempt to release reservations and remove unreferenced files.
A crash, an uncertain insert outcome or a failed cleanup can require manual
reconciliation of application records, job counts and GridFS files and chunks.
Check references and exclude in-progress submissions before removing any files.

Run `node --test jobs.test.js applications.test.js` from backend with local MongoDB
on port 27017. Tests use disposable databases, including a temporary insert constraint
to check that a failed submission removes its uploaded file and releases the job.

## User APIs

GET /api/users/profile
PATCH /api/users/profile

## Admin APIs

GET /api/admin/dashboard
GET /api/admin/users
PATCH /api/admin/users/:id/status
GET /api/admin/jobs
PATCH /api/admin/jobs/:id/status

## Security

- Password hashing with bcrypt.
- Authentication on protected endpoints.
- Role-based authorization.
- Input validation.
- Secure cookie or token handling.
- CORS restricted to approved frontend origins.
- Never expose passwords or secrets.
- Never allow users to assign themselves admin privileges.

## API Response Convention

Success:
{
"success": true,
"message": "Operation successful",
"data": {}
}

Failure:
{
"success": false,
"message": "Meaningful error message"
}

All frontend and backend implementations must follow
this contract. Document any proposed changes before
implementing incompatible APIs.
