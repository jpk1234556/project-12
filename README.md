# Sponsorship Management System

A full-stack web application to manage students, sponsors, guardians, and education progress with role-based dashboards and reporting.

## Tech Stack
- Backend: Django 5, Django REST Framework, SimpleJWT, PostgreSQL (configurable via env), CORS
- Frontend: React (Vite) [to be scaffolded next]
- Extras: Chart.js/Recharts (frontend), ReportLab/Pandas for reports

## Quick Start (Backend)
1. Create and activate venv
   - Windows PowerShell:
     - `py -m venv .venv`
     - `.venv\\Scripts\\Activate.ps1`
2. Install deps: `pip install -r requirements.txt`
3. Env vars (create `.env` in project root):
   ```
   DJANGO_SECRET_KEY=change-me
   DJANGO_DEBUG=True
   DJANGO_ALLOWED_HOSTS=*
   DB_ENGINE=django.db.backends.sqlite3
   DB_NAME=db.sqlite3
   # For Postgres
   # DB_ENGINE=django.db.backends.postgresql
   # DB_NAME=sponsorship
   # DB_USER=postgres
   # DB_PASSWORD=postgres
   # DB_HOST=localhost
   # DB_PORT=5432
   ```
4. Run migrations and create superuser:
   - `python backend/manage.py migrate`
   - `python backend/manage.py createsuperuser`
5. Run server: `python backend/manage.py runserver`

Default admin at `/admin/`. API root at `/api/`.

## ERD (Simplified)
```mermaid
erDiagram
  USER ||--o{ SPONSORSHIP : assigns
  USER {
    int id PK
    string username
    string role "admin|sponsor|guardian"
  }
  GUARDIAN ||--o{ STUDENT : cares_for
  GUARDIAN {
    int id PK
    string first_name
    string last_name
    string status "alive|deceased|unknown"
    string phone
  }
  STUDENT ||--o{ EDUCATION_PROGRESS : has
  STUDENT {
    int id PK
    string first_name
    string last_name
    date dob
    string gender
  }
  SPONSOR {
    int id PK
    string organization
    string contact_name
    string email
  }
  SPONSORSHIP {
    int id PK
    date start_date
    date end_date
    string status "active|paused|ended"
  }
  EDUCATION_PROGRESS {
    int id PK
    string level "primary|secondary|university"
    string term
    string year
    float score
    string remarks
  }
  SPONSOR ||--o{ SPONSORSHIP : funds
  STUDENT ||--o{ SPONSORSHIP : benefits
```

## Roles & Permissions
- Admin: full CRUD, can assign sponsors to students, view secret org fields
- Sponsor: can view only their sponsored students and download reports
- Guardian: optional limited access to children they are linked to

## Backend Modules
- `users`: CustomUser with roles, JWT auth
- `core`: Guardians, Students, Sponsors, Sponsorships, EducationProgress
- `dashboard`: summary endpoints for admin/sponsor
- `reports`: PDF/Excel export endpoints

## Seeding Example Data
- After migrate, run: `python backend/manage.py loaddata backend/fixtures/seed.json`

## Frontend
- Will be scaffolded in `/frontend/` and configured to talk to `/api/`.

## Deployment (Docker)

This repo includes production-ready Docker packaging for a full stack:
- `PostgreSQL` database
- `Django` backend served by `gunicorn`
- `React` frontend built and served by `nginx` with proxy to the backend

### Files
- `docker/backend/Dockerfile`: Builds backend image and runs migrations + collectstatic + gunicorn
- `docker/frontend/Dockerfile`: Builds React app and serves it via nginx
- `docker/nginx/default.conf`: Nginx site configuration (proxies `/api/`, `/static/`, `/media/`)
- `docker-compose.yml`: Orchestrates `db`, `backend`, and `frontend` services
- `.dockerignore`: Keeps the context small and excludes virtualenvs and caches

### Environment
Backend container uses these env vars (overridable via compose env or `.env` file):
- `DJANGO_SECRET_KEY` (required in production)
- `DJANGO_DEBUG` (default False in compose)
- `DJANGO_ALLOWED_HOSTS` (default `*`)
- `DB_ENGINE=django.db.backends.postgresql`
- `DB_NAME=sponsorship` `DB_USER=postgres` `DB_PASSWORD=postgres` `DB_HOST=db` `DB_PORT=5432`

### Build and Run
Run from project root:
```
docker compose build
docker compose up -d
```

Services:
- Frontend: http://localhost:5173
- Backend (API): http://localhost:8000
- Postgres: exposed on 5432 (optional)

The backend entrypoint applies migrations and collects static at container start.

### Loading Example Data
If you want example data in Docker:
```
docker compose exec backend python backend/manage.py loaddata backend/fixtures/seed.json
```

### Creating Admin User
If needed:
```
docker compose exec backend python backend/manage.py createsuperuser
```

### Notes
- For real production, set a strong `DJANGO_SECRET_KEY` and restrict `DJANGO_ALLOWED_HOSTS`.
- Consider externalizing static and media to object storage or a shared volume; compose already mounts volumes `static_data` and `media_data`.
