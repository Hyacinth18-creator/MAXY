# Deployment

## Supabase and local setup

1. Create a Supabase project and keep its project URL and database credentials private. The
   publishable key is intended for client-side use; never expose a service-role key.
2. Apply every SQL migration in `supabase/migrations` in filename order using the Supabase SQL
   editor or your migration workflow. Do not skip earlier migrations.
3. In Supabase Auth, enable email/password sign-in and set the **Site URL** to the public app URL
   for that environment. Do not leave it set to `localhost` in production.
4. Set `NEXT_PUBLIC_APP_URL` to the exact public URL of the app in each environment (for example,
   `https://maxy.example.com` in production). Add both callback URLs to the Supabase Auth redirect
   allowlist:
   - `http://localhost:3000/auth/callback`
   - `https://<your-production-domain>/auth/callback`
5. Copy `.env.example` to `apps/web/.env.local` and set:
   - `NEXT_PUBLIC_APP_URL`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`NEXT_PUBLIC_SUPABASE_ANON_KEY` also works)
   - `GOOGLE_GEMINI_API_KEY` (server-side only; never use a `NEXT_PUBLIC_` prefix)
6. In Supabase Dashboard, open **Authentication → Email Templates** and configure:
   - **Confirm signup**: subject `Your MAXY verification code`; use
     [`supabase/templates/confirmation.html`](../../supabase/templates/confirmation.html) as the
     message body.
   - **Reset password**: subject `Reset your MAXY password`; use
     [`supabase/templates/recovery.html`](../../supabase/templates/recovery.html) as the message
     body.

   Keep the `{{ .Token }}` placeholder so Supabase includes the one-time code. The confirmation
   template is code-only; paste it into the Supabase Dashboard to replace any default confirmation
   link template. Set the sender name and sender address under your Supabase Auth SMTP/email provider
   settings to complete the branding. The application code-entry screen expects Supabase's default
   6-digit email OTP.
7. Run `npm install` and `npm run dev`. Register a test account, verify it with the emailed code,
   save a business
   profile, and verify that the tenant records appear in the Supabase tables.

The `SUPABASE_SERVICE_ROLE_KEY` and `DATABASE_URL` are not needed by the web workflows currently
implemented. If later server jobs require the service-role key, keep it server-only and never use a
`NEXT_PUBLIC_` prefix.

## Vercel deployment

1. Import the repository into Vercel and set the project root to `apps/web`. Keep the npm workspace
   root files available to the build (enable inclusion of files outside the project root if prompted).
   The frontend build command is `npm run build`.
2. Add the three application/Supabase variables above to Vercel for each environment.
3. Set the production site URL and redirect allowlist in Supabase Auth to the deployed domain.
4. Deploy a preview and verify sign-up, email confirmation, sign-in, password recovery, workspace
   persistence, and tenant isolation with two separate accounts before production traffic.

## External integrations

Each external capability needs a real provider account, credentials, required OAuth scopes, and
provider-side redirect configuration. Store credentials in local environment files or the hosting
provider's secret settings, never in source control or chat.

| Capability | Configuration in `.env.example` | Current status |
|---|---|---|
| AI assistance | `GOOGLE_GEMINI_API_KEY` | Gemini analysis, ICP suggestions, assistant and content generation; configure the key in each hosting environment. Requests require a signed-in workspace. |
| Google account/calendar | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_OAUTH_REDIRECT_URI` | OAuth and calendar actions not implemented |
| Design/publishing | `CANVA_*`, `META_*`, `GOOGLE_ADS_DEVELOPER_TOKEN` | Provider adapters/actions not implemented |
| Prospect discovery | Provider not selected/configured | Not connected; no prospect records are preloaded |
| Email sending | Provider not selected/configured | Drafts only; no sending |
| Billing | Provider not selected/configured | Non-billable preview only |

Do not present any integration as connected until its provider confirms the operation. Website
analysis, job queues, Redis workers and production error monitoring also need separate implementation
and configuration before they can be enabled.
