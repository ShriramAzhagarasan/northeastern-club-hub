# Northeastern Club Hub

One place for every Northeastern student club's events. Students browse and search a single calendar and get a notification when something new is posted. Club admins publish events. Platform admins oversee the whole calendar.

## Why

Club news is spread across Instagram pages, group chats and mailing lists, so good events get missed. Club Hub puts every club's events in one feed and tells students when something new is posted.

## Features

- **Landing page** with a live "Coming up" board and category tiles showing how many events are upcoming in each.
- **Accounts and roles**: students, club admins and platform admins sign in with email and password (JWT). Every page except the landing page requires sign-in, and each role only sees its own pages. After signing in you're taken back to whatever you clicked.
- **Event feed**: the next upcoming event is featured, followed by upcoming events loaded 12 at a time. Past events sit in their own section.
- **Search and filters**: search by name, filter by category (academic, cultural, sports) and by date range. Open-ended ranges work, and inverted ranges are flagged.
- **Publishing**: approved club admins publish events from a validated form, and every student is notified.
- **Notifications**: a bell with unread count, mark one or all as read.
- **Platform overview**: a paginated table of every event with its status.
- **Demo data that doesn't go stale**: the backend generates about a year of realistic campus events relative to today and refreshes them on every start, so there are always upcoming events to show.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, MUI, React Router, Day.js |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB |
| Auth | bcrypt password hashing, JSON Web Tokens, role-based route guards |

## Running it locally

You need Node.js 20+ and either Docker or a local MongoDB.

**1. Start MongoDB**

```bash
docker run -d --name clubhub-mongo -p 27017:27017 mongo:7
```

**2. Start the backend** (port 3002)

```bash
cd backend
cp .env.example .env   # then set JWT_SECRET to a long random string
npm install
npm start
```

With `SEED_DEMO_DATA=true` the backend creates the demo accounts and demo events on startup. You can also run `npm run seed` at any time.

**3. Start the frontend** (port 5173)

```bash
cd frontend/app
npm install
npm run dev
```

Open http://localhost:5173. To point the frontend at a different API, set `VITE_API_URL`.

## Demo accounts

All three use the password `gohuskies`. The sign-in page lists them, and clicking one fills in the form.

| Role | Email |
| --- | --- |
| Student | john.doe@clubhub.example |
| Club admin | chess.club@clubhub.example |
| Platform admin | admin@clubhub.example |

New students can also create their own account from the sign-in page.

## API overview

| Method | Path | Access |
| --- | --- | --- |
| POST | `/api/users/register` | Public (students and club admins) |
| POST | `/api/users/login` | Public |
| GET | `/api/users/me` | Signed in |
| PUT | `/api/users/verify/:userId` | Platform admin |
| POST | `/api/events` | Approved club admin or platform admin |
| GET | `/api/filters?name=&category=&startDate=&endDate=` | Public |
| GET | `/api/notifications?recipientType=&recipientId=` | Public |
| PATCH | `/api/notifications/:id` | Public |
| POST | `/api/user/rsvp` | Public |

Full request and response specs are in [`docs/`](docs).

## Project structure

```
backend/
  src/
    controllers/  routes/  services/  models/
    middleware/auth.js     JWT and role checks
    seed/demoData.js       rolling demo calendar and accounts
frontend/app/
  src/
    auth/                  session, route guards
    components/            event cards, filters, notification bell, layout
    hooks/                 event loading and search
    lib/                   roles, dates, filters, campus photos
    pages/                 landing, sign-in, welcome, role dashboards
docs/                      OpenAPI specs
```

## Photo credits

Campus photos come from Wikimedia Commons under Creative Commons licenses. Authors and licenses are listed in [`frontend/app/src/assets/campus/CREDITS.json`](frontend/app/src/assets/campus/CREDITS.json) and in the site footer. This is a student project and not an official Northeastern University website.

## Author

Shriram Azhagarasan
