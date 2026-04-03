# EventConnect — Event Ticketing Platform

Discover and book events in Nairobi. Browse by category, select seats, and receive a ticket code instantly.

## Features
- Browse events by category (Tech, Music, Sports, Art, Food, Business)
- Book tickets with seat availability tracking
- Unique ticket codes generated per booking
- Cancel bookings
- Organiser dashboard to create and publish events
- JWT authentication

## Tech Stack
- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS + Framer Motion
- **Backend**: Django 5 + Django REST Framework + JWT Auth
- **Database**: PostgreSQL · **Queue**: Redis + Celery · **Deploy**: Docker

## Quick Start

```bash
# Clone & configure
cp backend/.env.example backend/.env
# Edit .env — set SECRET_KEY, DB credentials, DEBUG=True for local dev

# Run with Docker
docker compose up --build

# Frontend: http://localhost:5178   API: http://localhost:8000/api/
```

### Without Docker
```bash
cd backend && python -m venv venv && source venv/bin/activate
pip install -r requirements.txt && python manage.py migrate && python manage.py runserver

cd frontend && npm install && npm run dev
```

## Deploying (Railway backend + Netlify frontend)
1. Push to GitHub
2. Create a Railway project → deploy from repo → set env vars (see `.env.example`)
3. Copy your Railway backend URL (e.g. `https://eventconnect.railway.app`)
4. In Netlify: import frontend folder, set `VITE_API_URL=https://eventconnect.railway.app`
5. Add `CORS_ALLOWED_ORIGINS=https://your-netlify-site.netlify.app` to Railway env vars

## API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register/` | Register |
| POST | `/api/auth/login/` | Login → JWT tokens |
| GET/PATCH | `/api/auth/profile/` | User profile |

### Events
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/events/` | List events / create event |
| GET/PUT/DELETE | `/api/events/<id>/` | Event detail |
| POST | `/api/events/<id>/book/` | Book tickets |
| GET | `/api/my-tickets/` | My booked tickets |

## Environment Variables
| Variable | Description |
|----------|-------------|
| `SECRET_KEY` | Django secret key |
| `DEBUG` | `False` in production |
| `DB_*` | PostgreSQL connection |
| `REDIS_URL` | Redis URL |
| `ALLOWED_HOSTS` | Your domain(s) |
| `CORS_ALLOWED_ORIGINS` | Frontend URL(s) |
