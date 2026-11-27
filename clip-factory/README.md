# Clip Factory

Sistema local-first de produção, organização, renderização, agendamento e publicação de cortes de vídeos.

## Stack
- Backend: Rust (Axum + SQLx + PostgreSQL) + Next.js API routes (Prisma + PostgreSQL)
- Frontend: Next.js 16 + React 19 + TypeScript + shadcn/ui + Tailwind CSS 4
- Mídia: FFmpeg/FFprobe
- Banco: PostgreSQL 16

## Quickstart
```bash
cp .env.example .env
bun run db:push
bun run dev
```
