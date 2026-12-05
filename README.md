# Waleed's Marketing Solutions website

A static marketing website with a private Realtor CRM portal. GitHub Pages hosts the public site; Supabase provides CRM authentication, isolated tenant data, server-side Realtor invitations, and real-time updates.

## Main files

- `index.html` — marketing home page
- `crm.html` — private sign-in, owner account portal, and Realtor workspace
- `crm.js`, `crm.css` — CRM portal interactions and styling
- `crm-config.js` — public Supabase URL and publishable/anon key only
- `supabase/migrations/202612060001_crm_isolation.sql` — tables, tenant policies, profile trigger, and Realtime publication
- `supabase/functions/admin-crm/index.ts` — admin-checked Realtor invitations and account directory
- `CRM-SETUP.md` — backend setup and owner bootstrap steps
- `styles.css`, `theme.css`, `script.js` — shared website styling and navigation

## CRM status

The old browser-only sample CRM has been removed. The replacement is a real authenticated portal, but it cannot accept logins until a Supabase project is provisioned and configured. Do not publish this portal as ready for customer use until the setup steps and tenant-isolation checks are complete.

Public account registration is intentionally disabled. The owner creates Realtor accounts from the private admin area; invitees receive their own account and private data space. Self-serve payment/checkout is not connected.

## Local preview

Open `index.html` to view the website. To use CRM after backend setup, serve these static files over HTTP and configure `crm-config.js` as described in `CRM-SETUP.md`.

## GitHub Pages

The included GitHub Actions workflow deploys the static site when changes reach `main`. The CRM database and Edge Function must be deployed separately to Supabase.
