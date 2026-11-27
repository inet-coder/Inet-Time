# syntax=docker/dockerfile:1
FROM python:3.12-slim

WORKDIR /app
ENV PYTHONUNBUFFERED=1

COPY apps/api/requirements.txt ./requirements.txt
RUN --mount=type=cache,target=/root/.cache/pip pip install -r requirements.txt

# Core kutubxonalari (telethon, openai, sqlalchemy...) alohida qatlamda: faqat pyproject.toml o'zgarsa qayta
# o'rnatiladi. Kod o'zgarganda deploy tez va kam xotira bilan o'tadi.
COPY packages/core/pyproject.toml ./packages/core/pyproject.toml
RUN --mount=type=cache,target=/root/.cache/pip mkdir -p packages/core/core && touch packages/core/core/__init__.py \
    && pip install -e ./packages/core
COPY packages/core ./packages/core

COPY apps/api ./
RUN chmod +x entrypoint.sh

CMD ["./entrypoint.sh"]
