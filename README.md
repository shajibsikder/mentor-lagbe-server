# MentorLagbe — Backend API Server

Express.js & MongoDB REST API powering **MentorLagbe (Smart Tuition & Mentorship Platform)**.

## Live Deployment
* **Live API URL:** https://mentor-lagbe-server-three-weld.vercel.app
* **Frontend Client:** https://mentor-lagbe-client-rv6j.vercel.app

## Architecture (4 MongoDB Collections)
1. `users` — User accounts, roles (`student` | `tutor` | `admin`), plans (`free` | `pro`), profile info, and saved tuition bookmarks.
2. `tuitions` — Tuition batches created by Tutors, moderated by Admins (`pending` | `approved` | `rejected`), with student reviews.
3. `applications` — Student applications linked to tuitions and tutors (`pending` | `accepted` | `rejected`).
4. `payments` — Stripe Checkout Pro subscription transaction records.

## Security & Middlewares
* `verifyToken` — Verifies JWT Bearer token and attaches authenticated user.
* `verifyStudent`, `verifyTutor`, `verifyAdmin` — Role-based route guards.

## Key API Endpoints
* `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PATCH /api/auth/profile`
* `GET /api/tuitions/featured`, `GET /api/tuitions`, `GET /api/tuitions/:id`, `POST /api/tuitions`, `PATCH /api/tuitions/:id`, `DELETE /api/tuitions/:id`
* `POST /api/tuitions/:id/bookmark`, `POST /api/tuitions/:id/review`
* `POST /api/applications`, `GET /api/applications/my`, `DELETE /api/applications/:id`, `GET /api/applications/tutor`, `PATCH /api/applications/:id/status`
* `GET /api/admin/stats`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/role`, `GET /api/admin/tuitions`, `PATCH /api/admin/tuitions/:id/approval`, `GET /api/admin/transactions`
* `POST /api/payments/create-checkout-session`, `POST /api/payments/verify-session`

## Environment Variables (`.env`)
```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_uri
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:3000
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
IMGBB_API_KEY=your_imgbb_api_key
```

## NPM Packages Used
* `express`, `mongoose`, `cors`, `dotenv`
* `jsonwebtoken`, `bcryptjs`
* `stripe`
* `nodemon`, `mongodb-memory-server` (dev)

## Running Locally
```bash
npm install
npm run seed   # Optional: seed Atlas DB with initial users & 12+ tuitions
npm run dev
```
