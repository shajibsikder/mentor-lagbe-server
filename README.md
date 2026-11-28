# MentorLagbe (Server)

This is the backend REST API for MentorLagbe. It handles user authentication, tuition posts, student applications, admin controls, and Stripe payments using Express and MongoDB.

## Live URL
- Live API: https://mentor-lagbe-server-three-weld.vercel.app
- Client Site: https://mentor-lagbe-client-rv6j.vercel.app

## Admin Credentials
- Admin Email: `admin@gmail.com`
- Admin Password: `123456`

## Key Features
- JWT authentication with role checks (`verifyToken`, `verifyStudent`, `verifyTutor`, `verifyAdmin`)
- Four MongoDB collections: `users`, `tuitions`, `applications`, `payments`
- Server-side search, filter, and pagination for tuitions
- Google OAuth login support
- Stripe checkout session, verification, and webhook handling
- Initial seed script for sample users and tuitions

## NPM Packages Used
- `express`, `mongoose`, `cors`, `dotenv`
- `jsonwebtoken`, `bcryptjs`
- `stripe`
- `nodemon`
