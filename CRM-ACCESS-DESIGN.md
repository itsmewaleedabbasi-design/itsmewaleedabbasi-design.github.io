# Realtor CRM security and access model

## CRM experience

The previous browser-only demo page and fictional records have been removed. The replacement portal contains an owner-only account directory and a Realtor workspace for leads, appointments, and follow-up tasks.

## Account separation

- Waleed's owner account has the `admin` role in the backend profile table. The admin username alias is public client configuration; the password is never shipped in site files. Admin access is enforced by the server-side role check.
- Only the server-side `admin-crm` function may create invited Realtors or their account records. It verifies the signed-in caller's backend profile role before using the service key.
- Each Realtor owns one CRM account. Every lead, calendar event, and task is attached to that account.
- Postgres Row Level Security permits each Realtor to read and change rows only inside their own active account. The admin directory exposes account identity and access status only; it does not expose a Realtor's private leads.
- Realtime subscriptions filter to the signed-in Realtor's account, and database policies remain the actual security boundary.

## Current setup blocker

The website is currently hosted as static GitHub Pages. The CRM frontend and backend code are prepared, but there is no Supabase project connected yet. The login stays disabled until project URL/key, database migration, Edge Function, email invitations, and the initial admin role are configured. Follow `CRM-SETUP.md`.

The password previously sent in chat must be changed before it is used anywhere. Set the admin account's password directly through the provider's secure account setup or password reset flow. Never put a password or service-role key in `crm-config.js` or the public repository.

## Billing

The prior $200/month idea is not wired into checkout. Payoneer was explicitly removed from the CRM flow. Only manually invited free Realtor accounts can be enabled by the current backend design. Paid self-serve access must remain disabled until a recurring payment provider and server-verified webhook are implemented.
