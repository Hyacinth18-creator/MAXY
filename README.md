# AI Growth Platform

A modular multi-tenant platform for business intelligence, customer discovery, CRM, communications,
meetings, creative production, campaigns and revenue operations.

## Repository structure

- `apps/web` - Next.js App Router frontend
- `apps/api` - application API service foundation
- `apps/ai-engine` - specialised AI agent and orchestration foundation
- `packages/database` - database contracts
- `packages/ui` - shared UI components
- `packages/integrations` - external provider adapters
- `packages/shared` - framework-neutral shared types and utilities
- `supabase/migrations` - PostgreSQL schema migrations
- `supabase/policies` - Row Level Security documentation
- `docs` - architecture and deployment documentation

## Development

```bash
npm install
cp .env.example apps/web/.env.local
npm run dev
```

The frontend runs on `http://localhost:3000`. The API service runs on `http://localhost:4000`.

## Implemented foundation

The current vertical slice contains:

- Next.js responsive application shell
- Business profile onboarding persisted through the versioned API
- Product and service catalog create/list workflows
- Ideal customer profile draft, edit API and approval workflow
- Organisation and RLS foundation
- Business profile, offering and ICP tables
- Prospect tenant ownership table
- Workspace-scoped event logging through database triggers
- OpenAPI contract and frontend/backend state/permission mapping

Apply Supabase migrations in order from `supabase/migrations`. Set the Supabase URL and publishable
key in `apps/web/.env.local` (`NEXT_PUBLIC_SUPABASE_ANON_KEY` is also accepted for older setups).
Set `GOOGLE_GEMINI_API_KEY` in that local environment file to enable Gemini features; keep it
server-side and never add a `NEXT_PUBLIC_` prefix. Email/password sign-up and sign-in use Supabase
Auth. Confirmed accounts get
a personal organisation, and the workspace state for CRM, campaign, meeting, content and other
interactive modules is stored in the tenant-scoped `workspace_state` table. Business profile,
product, service and ideal-customer-profile data use their dedicated tables and API routes.

Gemini business analysis, ICP suggestions, content generation and workspace assistance require an
authenticated Supabase workspace; the API key stays server-side. When requested, business/profile
context or a limited workspace summary is sent to Google Gemini. Prospect discovery is not connected
and no records are preloaded. Outbound email, calendar invitations, social publishing, cloud
documents and billing are not live integrations. Treat AI suggestions as advisory and verify them
before acting.

## Workspace modules

The workspace navigation opens module-specific workflows. Interactive workspace data is stored in
tenant-scoped Supabase tables. Modules that depend on external providers remain unavailable until
those providers are configured.