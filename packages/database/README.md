# Database package

This package owns tenant database contracts. Supabase migrations live in `supabase/migrations`.

Phase 1 entities:

- Organisations
- Organisation members and roles
- Business profiles
- Website analyses
- Prospects
- Workspace state for interactive modules not yet backed by dedicated tables
- Audit logs

Apply every migration in filename order. Supabase-generated TypeScript types and normalized module
tables should be added as integrations and reporting workflows are implemented.
