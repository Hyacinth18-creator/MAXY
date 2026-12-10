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

The sign-in pane uses Supabase Auth. A valid Supabase session and organisation membership are
required for persisted workspace operations and AI endpoints.

## Errors

Errors use JSON `{ "error": "...", "code": "..." }`. Common statuses are 400 for invalid input,
401 for missing authentication, 403 for missing workspace or permission, 404 for an absent
tenant-owned record, 500 for database errors, and 503 when Supabase configuration is missing.

Gemini business analysis, ICP recommendations, content generation and workspace assistance are
available to authenticated members. Website crawling, external prospect discovery, OAuth, messaging
and campaign publishing are not implemented; they are not reported as successful by this API.
