# Backend Dockerfile
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# System deps
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Install Python deps
COPY requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r /app/requirements.txt

# Copy backend source
COPY backend /app/backend

# Create static/media dirs
RUN mkdir -p /app/static /app/media

ENV DJANGO_SETTINGS_MODULE=sponsor_mgmt.settings \
    DJANGO_DEBUG=False \
    DJANGO_ALLOWED_HOSTS=* \
    DB_ENGINE=django.db.backends.postgresql \
    DB_NAME=sponsorship \
    DB_USER=postgres \
    DB_PASSWORD=postgres \
    DB_HOST=db \
    DB_PORT=5432

# Collect static at build time (optional). We will also run at startup to be safe.
RUN python backend/manage.py collectstatic --noinput || true

EXPOSE 8000

# Entrypoint runs migrations, collectstatic, then starts gunicorn
CMD bash -lc "python backend/manage.py migrate --noinput && python backend/manage.py collectstatic --noinput && gunicorn sponsor_mgmt.wsgi:application --bind 0.0.0.0:8000 --workers 3"
