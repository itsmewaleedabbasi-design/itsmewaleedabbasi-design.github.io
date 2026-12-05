# Secure CRM setup

## Chosen architecture

The public website stays on GitHub Pages. Supabase Auth, Postgres Row Level Security, Realtime, and an Edge Function provide the private CRM backend. Current code does not contain live account credentials or a service-role key.

Supabase currently lists a Free plan at $0 with 500 MB database storage and projects pausing after one week of inactivity; Pro starts at $25/month and does not pause projects for inactivity. Review [current Supabase pricing](https://supabase.com/pricing) before choosing a production plan.

## Required setup

1. Connect a Supabase account and create a project in a US region near the Realtors who will use it. Do not enable open public sign-up.
2. Set the Supabase project URL and publishable/anon key in `crm-config.js`. Those values are public client configuration. Never paste a service-role key or password there.
3. In Supabase SQL Editor, run `supabase/migrations/202612060001_crm_isolation.sql`.
4. Configure Auth's site URL as `https://waleedsmarketing.site` and allow the redirect URL `https://waleedsmarketing.site/crm.html`. Configure a working SMTP sender so the server can email Realtor invitations and password resets.
5. Deploy `supabase/functions/admin-crm/index.ts` as the `admin-crm` Edge Function. Keep JWT verification enabled. Configure the server-side Supabase URL, anon key, and service-role key as function secrets only.
6. Create the owner's Auth account from the Supabase dashboard using the selected owner email, then complete sign-in once so the profile trigger creates a profile. In SQL Editor, promote exactly that Auth user by running the commented bootstrap query at the end of the migration with the owner's email. Do not set this role from the browser.
7. Sign in at `https://waleedsmarketing.site/crm.html`. The owner-only admin portal can then invite a Realtor by name and email. The server creates one account, sets free access, and sends an invite. Each Realtor signs in with their own email.
8. Before entering any real client records, confirm with two separate Realtor accounts that each sees only its own leads, events, and tasks. Confirm the owner directory cannot read private CRM records. Keep open signup off.

## Admin identity and password

The owner account uses `itsmewaleedabbasi@gmail.com`. The sign-in form accepts the owner username alias in `crm-config.js` and maps it to this Auth email; Realtors sign in with their invitation email. The username and email are public client configuration, not secrets. The password shared in chat should be changed before launch. Use the secure password setup/reset flow in Auth and do not send passwords in chat.

## What is ready vs. pending

- Prepared: branded sign-in page, owner-only admin screen, invite flow, Realtor CRM for leads/appointments/tasks, tenant RLS policies, Realtime listeners.
- Pending: Supabase project connection, owner profile promotion, mail delivery setup, deployment, and live isolation review.
- Not implemented: $200/month checkout, payment verification/webhook, paid self-serve signup, calendar provider sync, or account recovery beyond Auth email reset.

Do not describe the CRM as live until the pending setup is complete.
