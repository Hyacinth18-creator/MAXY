# Frontend-to-backend mapping

This mapping covers the currently implemented vertical slice. Features without a backend contract
remain explicit prototypes/placeholders rather than claiming successful work.

| Frontend component | Endpoint / state | Data model | Loading state | Error state | Permission |
|---|---|---|---|---|---|
| `app/onboarding/page.tsx` business profile form | `POST /api/v1/businesses`; `GET /api/v1/businesses` is available for future prefill | `business_profiles` | Submit button changes to “Saving…” and is disabled | Inline API/network error with `role=alert`; success only after response | Supabase member session; write owner/admin/marketing manager |
| Product catalog on `/intelligence` | `GET`, `POST /api/v1/products` | `products` | Shared loading skeleton and disabled submit | Shared inline API/network error | Member read; owner/admin/marketing manager write |
| Service catalog on `/intelligence` | `GET`, `POST /api/v1/services` | `services` | Shared loading skeleton and disabled submit | Shared inline API/network error | Member read; owner/admin/marketing manager write |
| ICP workspace on `/intelligence` | `GET`, `POST /api/v1/icps`, `PATCH /api/v1/icps/{id}`, `POST /api/v1/icps/{id}/approve` | `ideal_customer_profiles` | Shared loading skeleton; request-pending state for reads | Shared inline API/network error | Member read; owner/admin/marketing manager write and approve |
| Account sign-up/sign-in | Supabase Auth; `POST /api/v1/workspace` provisions a personal organisation | `auth.users`, `organisations`, `organisation_members` | Submit button is disabled while authenticating | Inline provider or workspace setup error | Authenticated account; tenant membership created by a security-definer RPC |
| Workspace modules | `GET`, `PUT /api/v1/workspace/state` | Tenant-scoped `workspace_state` JSON document | Loading state before workspace hydration; debounced writes | Inline module error when data fails to load or save | Supabase session plus organisation membership; RLS enforced |
| Gemini business analysis | `POST /api/ai` with `business-analysis` action | Business profile, products, services and customer profiles | Analysis button pending state | Inline Gemini or data-loading error | Supabase session plus organisation membership; key remains server-side |
| Gemini assistant | `POST /api/ai` with `assistant` action | Bounded summary from tenant-scoped `workspace_state` | Assistant pending state | Inline Gemini or workspace-loading error | Supabase session plus organisation membership; key remains server-side |
| Gemini content generation | `POST /api/ai` with `content-generation` action | User-provided topic, channel and audience | Generate button pending state | Inline Gemini error | Supabase session plus organisation membership; key remains server-side |
| Gemini ICP recommendations | `POST /api/ai` with `icp-recommendations` action | Business profile, offers and existing customer profiles | Suggestion button pending state | Inline Gemini or data-loading error | Supabase session plus organisation membership; suggestions require manual review and saving |
| Overview dashboard | Derived from tenant-scoped workspace data | `workspace_state` | Loading state before data hydration | Inline workspace load/save error | Supabase session plus organisation membership; RLS enforced |
| Password recovery | Supabase `resetPasswordForEmail`, auth callback and `updateUser` | Supabase Auth | Submit state and confirmation message | Inline provider/configuration error | Valid email recovery link required |

## Vertical workflow status

Business profile persistence and product/service/ICP workflows use tenant-scoped tables and write
system events through PostgreSQL triggers. ICP approval is stored explicitly. The other interactive
workspace records persist as one tenant-scoped JSON document and are not yet normalized into
reporting tables. Gemini provides advisory business analysis, workspace assistance, content
generation and ICP recommendations for authenticated workspaces. Website crawling, live prospect
providers and outbound actions remain unimplemented.
