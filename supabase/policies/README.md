# Row-level security

Phase 1 isolation is organisation-based:

- Users can read organisations through membership.
- Organisation records are scoped to `organisation_members`.
- Application writes must set and validate `organisation_id`.
- Privileged role changes are restricted to owners and administrators.
- Server-side privileged operations must use a separate service-role client.
- Never apply service-role credentials in browser code.
