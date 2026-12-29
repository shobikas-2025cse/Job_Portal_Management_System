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

GET /api/jobs
GET /api/jobs/:id
POST /api/jobs
PATCH /api/jobs/:id
DELETE /api/jobs/:id

Recruiters can manage only their own job listings.
Public users can browse published jobs.

## Application APIs

POST /api/applications
GET /api/applications/my
GET /api/applications/recruiter
PATCH /api/applications/:id/status

Prevent duplicate applications.
Only authorized recruiters can update applications
for jobs they own.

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
