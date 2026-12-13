# Railway builds both halves of the application from the same Git commit.
FROM node:22-bookworm-slim AS web
WORKDIR /build
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-fund --no-audit
COPY frontend/ ./
ENV VITE_API_URL=/api
RUN npm run build

FROM python:3.12-slim
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 BIBLELINGO_ENV=production BIBLELINGO_REQUIRE_POSTGRES=1 PORT=8080
COPY requirements.txt requirements.lock.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY api/ api/
COPY app/ app/
COPY data/*.json data/
COPY --from=web /build/dist/ frontend/dist/
LABEL org.opencontainers.image.source="https://github.com/assumcaonerd/biblelingo"
USER 10001:10001
EXPOSE 8080
CMD ["sh", "-c", "exec uvicorn api.web:app --host 0.0.0.0 --port \"$PORT\" --no-access-log"]
