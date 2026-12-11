# Deployment

## Supabase and local setup

1. Create a Supabase project and keep its project URL and database credentials private. The
   publishable key is intended for client-side use; never expose a service-role key.
2. Apply every SQL migration in `supabase/migrations` in filename order using the Supabase SQL
   editor or your migration workflow. Do not skip earlier migrations.
3. In Supabase Auth, enable email/password sign-in and set the **Site URL** to the public app URL
   for that environment. Do not leave it set to `localhost` in production.
   To enable password-free Google sign-in, configure the Google provider under
   **Authentication → Providers** in Supabase with your Google OAuth client credentials. Add the
   Supabase callback URL shown in the provider settings to the authorized redirect URIs in Google
   Cloud Console.
4. Set `NEXT_PUBLIC_APP_URL` to the exact public URL of the app in each environment (for example,
   `https://maxy.example.com` in production). Add both callback URLs to the Supabase Auth redirect
   allowlist:
   - `http://localhost:3000/auth/callback`
   - `https://<your-production-domain>/auth/callback`
5. Copy `.env.example` to `apps/web/.env.local` and set:
   - `NEXT_PUBLIC_APP_URL`
   - `NEXT_PUBLIC_LOCAL_PREVIEW=true` only when you want a local, browser-only development preview
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`NEXT_PUBLIC_SUPABASE_ANON_KEY` also works)
   - `GOOGLE_GEMINI_API_KEY` (server-side only; never use a `NEXT_PUBLIC_` prefix)

   Local preview mode is active only with `next dev` and the flag above. It stores workspace drafts
   in that browser and does not authenticate, access Supabase data, or save to the server. Keep the
   flag `false` in every deployed environment; all workspace APIs continue to require authentication.
   Restart the web dev server after changing the flag.

6. The public Donate page supports PayPal and M-Pesa using the recipient details supplied for MAXY.
   Card, bank-transfer and other mobile-money options are shown as unavailable until their providers
   and receiving details are configured.
7. In Supabase Dashboard, open **Authentication → Email Templates** and configure:
   - **Confirm signup**: subject `Your MAXY verification code`; use
     [`supabase/templates/confirmation.html`](../../supabase/templates/confirmation.html) as the
     message body.
   - **Reset password**: subject `Reset your MAXY password`; use
     [`supabase/templates/recovery.html`](../../supabase/templates/recovery.html) as the message
     body.

   Keep both the `{{ .Token }}` and `{{ .ConfirmationURL }}` placeholders so the email includes a
   one-time code and a verification link. Paste the templates into the Supabase Dashboard; updating
   the files in this repository does not update the dashboard automatically. Configure a working
   SMTP provider under Supabase Auth settings for email delivery, then set the sender name and
   address.
8. Run `npm install` and `npm run dev`. Register a test account, verify it with the emailed code,
   save a business
   profile, and verify that the tenant records appear in the Supabase tables.

The `SUPABASE_SERVICE_ROLE_KEY` and `DATABASE_URL` are not needed by the web workflows currently
implemented. If later server jobs require the service-role key, keep it server-only and never use a
`NEXT_PUBLIC_` prefix.

## Vercel deployment

1. Import the repository into Vercel and set the project root to `apps/web`. Keep the npm workspace
   root files available to the build (enable inclusion of files outside the project root if prompted).
   The frontend build command is `npm run build`.
2. In **this Vercel project’s** Settings → Environment Variables, add the following values for
   every environment where MAXY is deployed (Production, Preview, and/or Development):
   - `NEXT_PUBLIC_APP_URL`: the app’s public URL for that environment
   - `NEXT_PUBLIC_SUPABASE_URL`: the Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: the project’s publishable key

   `NEXT_PUBLIC_SUPABASE_ANON_KEY` is also accepted for older Supabase projects. Connecting Supabase
   in another collaborator, workspace, or integration does not configure these Vercel variables.
   After adding or changing them, redeploy MAXY so Next.js includes the public settings in the build.
   Never set a service-role key as a `NEXT_PUBLIC_` variable.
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
