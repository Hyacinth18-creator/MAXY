# Versioned API

The application API is implemented as Next.js route handlers under `/api/v1`. Requests require a
valid Supabase Auth cookie and organisation membership. The server derives the tenant from that
membership; clients must not supply `organisation_id`.

## Implemented endpoints

| Method | Path | Purpose | Minimum role |
|---|---|---|---|
| `GET` | `/api/v1/businesses` | Read current workspace business profile | Member |
| `POST` | `/api/v1/businesses` | Create or update business profile | Owner, administrator, marketing manager |
| `GET` | `/api/v1/products` | List products | Member |
| `POST` | `/api/v1/products` | Add product | Owner, administrator, marketing manager |
| `GET` | `/api/v1/services` | List services | Member |
| `POST` | `/api/v1/services` | Add service | Owner, administrator, marketing manager |
| `GET` | `/api/v1/icps` | List customer profiles | Member |
| `POST` | `/api/v1/icps` | Create customer profile draft | Owner, administrator, marketing manager |
| `PATCH` | `/api/v1/icps/{id}` | Edit customer profile draft | Owner, administrator, marketing manager |
| `POST` | `/api/v1/icps/{id}/approve` | Approve a draft customer profile | Owner, administrator, marketing manager |

OpenAPI contract: [openapi.yaml](./openapi.yaml).

## Authentication and tenant isolation

The API uses the Supabase server client with the user's auth cookies. It validates the session,
derives an organisation membership, and queries with the user's RLS-bound client. RLS is the
database enforcement boundary; role checks in routes are additional authorization.

The current demo sign-in pane is client-side only. It is for UI preview and does not create a
Supabase session, so it cannot access these APIs. Configure Supabase Auth and use a real session
before enabling persisted workspace operations.

## Errors

Errors use JSON `{ "error": "...", "code": "..." }`. Common statuses are 400 for invalid input,
401 for missing authentication, 403 for missing workspace or permission, 404 for an absent
tenant-owned record, 500 for database errors, and 503 when Supabase configuration is missing.

Website analysis, AI-generated ICP recommendations, external discovery, OAuth, messaging and
campaign publishing are not implemented yet; they are not reported as successful by this API.
