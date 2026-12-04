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

Apply Supabase migrations in order from `supabase/migrations`. Set Supabase URL and anon key in
`apps/web/.env.local`. The demo login is still browser-only and cannot authenticate API requests;
real persistence requires a configured Supabase Auth session. Website analysis, AI-generated
recommendations and prospect discovery are not yet implemented and are not represented as complete.

## Functional demo modules

The workspace navigation now opens module-specific workflows rather than a generic placeholder.
Demo data and edits are stored in the browser, isolated by demo-account email. Discovery and CRM,
meeting records, email drafts, creative previews, campaign/content drafts, documents, settings and
analytics are interactive. These demo records do not sync across browsers or count as production
customer data. Sending email, calendar invitations, live prospect search, AI generation, publishing,
cloud documents and billing require their corresponding authenticated providers.