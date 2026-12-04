# Phase 1 architecture

## Tenant boundary

Every organisation is a tenant. Users belong through `organisation_members`, and application data is owned by an organisation UUID.

PostgreSQL Row Level Security enforces tenant reads and writes. Browser requests use the Supabase anonymous key plus the authenticated session. Background and administrative jobs use a service-role client only on the server.

## Authentication

Supabase Auth is the identity provider. The application must never store provider passwords or OAuth tokens in frontend code.

## Initial entities

- `organisations`
- `organisation_members`
- `business_profiles`
- `website_analyses`
- `prospects`
- `audit_logs`

## Onboarding

The onboarding form creates or updates the organisation's business profile. Website analysis is stored as an asynchronous job with a pending/running/completed/failed state and a separate assumptions payload.

## Next phase

Phase 2 adds the discovery job, ideal customer profile, prospect scoring and provider abstraction.
