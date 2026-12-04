# Frontend-to-backend mapping

This mapping covers the currently implemented vertical slice. Features without a backend contract
remain explicit prototypes/placeholders rather than claiming successful work.

| Frontend component | Endpoint / state | Data model | Loading state | Error state | Permission |
|---|---|---|---|---|---|
| `app/onboarding/page.tsx` business profile form | `POST /api/v1/businesses`; `GET /api/v1/businesses` is available for future prefill | `business_profiles` | Submit button changes to “Saving…” and is disabled | Inline API/network error with `role=alert`; success only after response | Supabase member session; write owner/admin/marketing manager |
| Product catalog on `/intelligence` | `GET`, `POST /api/v1/products` | `products` | Shared loading skeleton and disabled submit | Shared inline API/network error | Member read; owner/admin/marketing manager write |
| Service catalog on `/intelligence` | `GET`, `POST /api/v1/services` | `services` | Shared loading skeleton and disabled submit | Shared inline API/network error | Member read; owner/admin/marketing manager write |
| ICP workspace on `/intelligence` | `GET`, `POST /api/v1/icps`, `PATCH /api/v1/icps/{id}`, `POST /api/v1/icps/{id}/approve` | `ideal_customer_profiles` | Shared loading skeleton; request-pending state for reads | Shared inline API/network error | Member read; owner/admin/marketing manager write and approve |
| Demo auth pane | No backend endpoint; uses `localStorage` only | Browser-only demo session | Immediate | Client-side invalid demo credentials | Not an authenticated identity; must not authorize API/data access |
| Overview dashboard | Derived from browser demo records; no production metrics endpoint yet | `prospects`, `meetings`, `campaigns` in local demo workspace | Loading skeleton before local data is read | Local data is clearly marked as demo | Browser demo only; production analytics must be tenant-scoped server-side |

## Vertical workflow status

Business profile persistence and product/service/ICP workflows are tenant-scoped and write system
events through PostgreSQL triggers. ICP approval is stored explicitly. Website crawling, business
analysis, ICP AI recommendations, prospect providers and outbound actions remain out of scope for
this slice and require separately configured services.
