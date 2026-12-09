# Event_Ease — Simple Event Registration and Seat Booking

A beginner-friendly full-stack project built around the decisions made for Event_Ease:

- Organizers and participants can register and log in.
- The backend generates an Organizer ID (`ORG...`) or Participant ID (`PAR...`).
- Organizers create events with date, time, venue and total seat capacity.
- Organizers can view the participants and assigned seat numbers for their events.
- Participants browse events and book a seat. Seat numbers are allocated automatically in order.
- When all seats are taken, the API returns **Event Full**.
- Participants can view their booking history; organizers can manage their own events from the dashboard, including deleting events that have no bookings.

## Technology

- Frontend: React, Vite, React Router, React Hook Form, Zod, Axios and Lucide icons.
- Backend: Node.js, Express, Mongoose, MongoDB, bcrypt, JWT HttpOnly cookie, Helmet, CORS and express-rate-limit.
- Database collections: `organizers`, `participants`, `events`, `bookings`.

The project uses a simple responsive CSS design to keep the UI easy to understand. It follows the uploaded project checklist's key patterns: separated routes/controllers-ready backend structure, input validation, protected role-specific routes, one Axios client, loading/empty/error states, Helmet, restricted CORS, centralized errors, password hashing, and server-side authorization. Advanced features such as AI, file uploads, Socket.io, vector search, Docker and CI/CD are intentionally left out of this first beginner version.

## Requirements

- Node.js 18 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

## Folder structure

- `frontend/` — React application (Vite)
- `server/` — Express API and MongoDB models

## Setup

1. Extract the ZIP and open the `Event_Ease` folder in VS Code.
2. In `server`, copy `.env.example` to `.env` and set `MONGODB_URI` and a long random `JWT_SECRET`.
3. Open a terminal in the project root and install the root helper:

   ```bash
   npm install
   ```

4. Install frontend and backend dependencies:

   ```bash
   npm run install:all
   ```

5. Start MongoDB locally (if using the local database).
6. Start both applications from the project root:

   ```bash
   npm run dev
   ```

7. Open `http://localhost:5173` in your browser. The API runs at `http://localhost:5000` and health check is `http://localhost:5000/health`.

### Environment file

`server/.env` example:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/event_ease
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Never commit `.env` or real secrets. `.gitignore` excludes it.

## Main pages

| Page | Purpose |
|---|---|
| `/` | Home page and featured events |
| `/register` | Organizer or participant registration |
| `/login` | Login with account type |
| `/events` | Browse/search events and book a seat |
| `/dashboard` | Role-based dashboard |
| `/create-event` | Organizer creates an event |
| `/bookings` | Participant booking history |

## API summary

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register/organizer` | Public | Organizer registration |
| POST | `/api/auth/register/participant` | Public | Participant registration |
| POST | `/api/auth/login` | Public | Login |
| POST | `/api/auth/logout` | Public | Clear login cookie |
| GET | `/api/auth/me` | Logged in | Current user |
| GET | `/api/events` | Public | List/search events |
| POST | `/api/events` | Organizer | Create event |
| GET | `/api/events/mine` | Organizer | Organizer's events |
| DELETE | `/api/events/:id` | Event owner | Delete event if it has no bookings |
| POST | `/api/bookings/:eventId` | Participant | Book next available seat |
| GET | `/api/bookings/mine` | Participant | Participant booking history |
| GET | `/api/bookings/event/:eventId` | Event owner | View participants and seat numbers |

## Database design

- `Organizer` has a unique `organizerId` and email.
- `Participant` has a unique `participantId` and email.
- `Event` belongs to one organizer and stores `totalSeats` and `bookedSeats`.
- `Booking` links one participant to one event and stores the assigned `seatNumber`.
- Unique indexes prevent duplicate booking for the same participant/event and duplicate seat numbers for an event.

Seat allocation uses a conditional atomic MongoDB update on the event document. This ensures the booked-seat counter is incremented only while seats remain. The booking is then created with that allocated seat number.

## Important notes

- This is a learning/MVP starter, not a production-audited service. Review security, add automated tests, logging, account lockout/session revocation, production cookie settings, and deployment configuration before real public use.
- For local development, `sameSite: 'lax'` and `secure: false` are used. Configure HTTPS and production cookie settings when deploying.
- Event deletion is blocked after bookings exist so that booking records are not orphaned.
- Advanced capstone checklist items are not represented as completed; add them only when your project scope requires them.
