FROM node:22-bookworm-slim AS ui
WORKDIR /build
COPY frontend/package*.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
ARG SUPABASE_URL
ARG VITE_SUPABASE_KEY
RUN test -n "$SUPABASE_URL" && test -n "$VITE_SUPABASE_KEY" && VITE_SUPABASE_URL="$SUPABASE_URL" npm run build

FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /srv/backend
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/app ./app
COPY --from=ui /build/dist /srv/frontend/dist
USER 10001
CMD ["sh","-c","exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
