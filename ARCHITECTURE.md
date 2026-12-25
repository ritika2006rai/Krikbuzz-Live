# System Architecture

## Overview

Krikbuzz Live uses a layered backend architecture
with REST APIs and WebSocket communication.

## Backend Layers

- Routes: API endpoint definitions
- Controllers: Business logic
- Models: MongoDB schemas
- Middleware: Authentication and rate limiting
- Services: AI integration and event management
- Simulator: Cricket match generation
- WebSocket: Real-time event broadcasting

## Data Models

- User
- Match
- Ball
- Prediction
- Chat

## API Endpoints

| Method | Endpoint |
|---|---|
| GET | /api/health |
| POST | /api/auth/signup |
| POST | /api/auth/login |
| GET | /api/auth/me |
| GET | /api/matches |
| GET | /api/matches/:id |
| GET | /api/matches/:id/balls |
| POST | /api/matches/:id/predictions |
| GET | /api/matches/:id/leaderboard |
| POST | /api/matches/:id/chat |
| GET | /api/matches/:id/chat |
| POST | /api/matches/:id/ask |
| POST | /api/matches/:id/simulate |

## Real-time Communication

WebSocket endpoint:

/ws?matchId=demo&since=0

Event types:

- ball
- chat
- commentary
- auth

## Design Decisions

- MongoDB stores persistent match data.
- Sequence numbers support missed-ball recovery.
- JWT protects authenticated endpoints.
- Admin simulation requires admin authorization.
- AI commentary runs asynchronously.
- Chat messages require moderation.
- Rate limiting controls repeated API requests.

## Current Limitations

- Single-server architecture.
- In-memory queues and rate limiting.
- AI request quotas limit commentary coverage.
- Full database transaction support is pending.
- Production load testing is pending.
