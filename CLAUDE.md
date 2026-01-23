# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Yummary is a full-stack recipe collection web app (React + Express + MongoDB). It uses npm workspaces with `server/` and `client/` directories.

## Commands

```bash
# Start both servers (frontend + backend)
npm run dev

# Start individual servers
npm run dev:server    # Backend on port 3001
npm run dev:client    # Frontend on port 5173

# Build
npm run build         # Build both workspaces

# Lint
npm run lint          # Lint both workspaces

# Start MongoDB (required before running dev)
docker compose up -d
```

## Architecture

**Monorepo Structure:**
- `server/` - Express backend with TypeScript (tsx for dev, tsc for build)
- `client/` - React 19 + Vite frontend with TypeScript

**Backend Pattern (server/src/):**
- `app.ts` - Entry point with Express middleware pipeline
- `routes/` → `controllers/` → `services/` → `models/` (MVC pattern)
- `middleware/auth.ts` - JWT verification (authMiddleware, optionalAuthMiddleware)
- `middleware/validation.ts` - Input validation with express-validator

**Frontend Pattern (client/src/):**
- `App.tsx` - Router with ProtectedRoute/PublicRoute HOCs
- `context/AuthContext.tsx` - Global auth state
- `api/client.ts` - Axios instance with automatic token refresh on 401
- `i18n/` - i18next for ru/en translations

**Authentication Flow:**
- JWT access tokens (15min) + refresh tokens (7 days)
- Tokens stored in localStorage
- Auto-refresh handled by axios interceptor in `client/src/api/client.ts`

## Key Files

- `SPECIFICATION.md` - Full project spec in Russian (data models, phases, features)
- `DATABASE_SCHEMA.md` - MongoDB schema documentation with ER diagram
- `DESIGN_SYSTEM.md` - Visual design system (colors, fonts, components)
- `.env.example` - Required environment variables (copy to `.env` for server)

## Design Philosophy

Yummary styled as a "culinary adventure book" — cozy game aesthetic inspired by Animal Crossing, Good Pizza Great Pizza. Key principles:
- **Cozy & Casual** — playful, not serious
- **Tactile** — 3D buttons with press effects
- **Friendly** — emoji decorations, soft rounded shapes
- Font: **Nunito** (weight 400-800)
- Palette: mint greens, soft creams, forest accents
- See `DESIGN_SYSTEM.md` for full color codes and component specs

## Environment Setup

MongoDB runs on port 27018 (not default 27017) via Docker. The connection string uses:
- User: `yummary_app`
- Database: `yummary`
