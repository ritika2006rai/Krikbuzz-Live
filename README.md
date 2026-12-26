# Krikbuzz Live

An AI-powered cricket match centre built using
the MERN stack and WebSocket technology.

## Features

- User authentication and role-based authorization
- Automatic cricket match simulator
- Real-time score updates
- Ball-by-ball commentary
- Fan engagement with non-monetary points
- Leaderboard
- Moderated fan chat
- AI-generated cricket commentary
- Ask the Match AI assistant

All cricket matches are simulated.

## Technologies

- Node.js
- Express.js
- MongoDB
- Mongoose
- WebSocket
- JWT
- bcryptjs
- Google Gemini AI
- React and Tailwind CSS (frontend planned)

## Backend Setup

1. Navigate to the backend directory.
2. Run npm install.
3. Copy .env.example to .env.
4. Configure MongoDB and environment variables.
5. Run npm run dev.

Local backend URL: http://localhost:3000
Production backend URL: https://krikbuzz-live-1y1z.onrender.com

## Frontend Production API

Vite loads `frontend/.env.production` for production builds. It configures
the deployed backend's `/api` endpoint and secure `/ws` WebSocket endpoint.
For another deployment, set `VITE_API_URL` and `VITE_WS_URL` in the frontend
hosting provider's build environment. Set the backend's `CLIENT_URL` to the
frontend's deployed origin so browser API requests are allowed by CORS.

## Environment Variables

- PORT
- MONGO_URI
- JWT_SECRET
- CLIENT_URL
- GEMINI_API_KEY
- GEMINI_MODEL

Never publish actual secret keys.

## Testing

Start the backend before running tests.

Run npm test for basic API tests.

Run node scripts/ws-load-test.js for local WebSocket
load testing.

## Current Status

- Basic API tests: 9 passed, 0 failed.
- WebSocket basic connection: verified.
- WebSocket load test: verification pending.
- AI functionality: partial runtime verification.
- Frontend and deployment: pending.

## AI Usage

ChatGPT was used for coding guidance, debugging,
code review and technical explanations.

Gemini AI is used for commentary, chat moderation
and match-related question answering.

Normal commentary remains available when
AI commentary generation is unavailable.

## Developer

Ritika Rai