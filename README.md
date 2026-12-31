# CloudServiceTracker

A full-stack web application to monitor and manage cloud services from a single dashboard.

## Features
- User registration and login with JWT authentication
- Dashboard with total, healthy, down and maintenance service counts
- Add, view and search cloud services
- Service status tracking (Healthy / Down / Maintenance)
- Protected routes for logged-in users

## Tech Stack
- Frontend: React, Vite, Axios
- Backend: Node.js, Express.js
- Database: MongoDB Atlas
- Authentication: JWT, bcrypt

## How to Run
Backend: cd backend, npm install, npm run dev
Frontend: cd frontend, npm install, npm run dev

Create a .env file inside backend/ with your MongoDB connection string and JWT secret.