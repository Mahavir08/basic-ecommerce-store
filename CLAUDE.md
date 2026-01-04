# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Run Commands

### Client (Next.js)
```bash
cd client
npm run dev      # dev server :3000
npm run build    # production build
npm run lint     # eslint
```

### Server (Express)
```bash
cd server
npm run dev      # tsx watch mode
npm run build    # tsc → dist/
npm run start    # node dist/index.js
```

## Architecture

Monorepo with two packages:
- `client/` - Next.js 16 + React 19 + Tailwind 4 (glassmorphism UI)
- `server/` - Express 5 + TypeScript + Stripe API

### Server Structure
- `src/routes/` - API endpoints (auth, cart, checkout, products, admin, discount)
- `src/middleware/auth.ts` - JWT authentication
- `src/services/` - Stripe integration, discount logic
- `src/store/` - In-memory data store (no DB)
- `src/types/` - TypeScript interfaces

### Client Structure
- `src/app/` - Next.js App Router pages
- `src/components/` - React components (GlassCard, ProductCard, Navbar)
- `src/lib/api.ts` - API client with typed endpoints
- `src/lib/auth.tsx` - Auth context + hooks
- `src/styles/glassmorphism.css` - Glass effect utilities

### Key Patterns
- Path alias: `@/*` → `./src/*`
- All prices in cents (divide by 100 for display)
- JWT in localStorage, sent via Bearer token
- Every 5th order generates 10% discount code

## Environment Variables

Server requires: `JWT_SECRET`, `ADMIN_SECRET`, `STRIPE_SECRET_KEY`, `CLIENT_URL`
Client requires: `NEXT_PUBLIC_API_URL`
