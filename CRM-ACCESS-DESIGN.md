# Realtor CRM access model

## Two ways to join

- **Direct onboarding — free:** Waleed, as Super Admin, approves and onboards the Realtor. The account receives the free entitlement without a checkout or subscription.
- **Self-serve — $200 USD/month:** A Realtor creates an account, completes the recurring checkout, and receives paid access only after a verified payment event.

## Access control required before launch

The current GitHub Pages website is static. The page in `crm.html` is an interactive preview that stores fictional sample data in the visitor's browser; the Access Control screen is a visual flow only. It does not send invitations, create accounts, collect payments, or enforce permissions.

Production must use server-controlled identity and entitlements. Each account needs an explicit access source (`admin_grant` or `self_serve_subscription`), subscription status, and audit record of the granting Super Admin. The server must reject access unless the user is either approved by the Super Admin or has an active paid subscription. Client-side UI checks alone are not an access-control boundary.

Before storing Realtor or lead data, add authenticated multi-tenant storage, row-level access policies, verified payment webhooks, account recovery, audit history, backups, and a privacy notice that covers customer data. Calendar integrations should use explicit OAuth scopes and account-level consent.

## Payment setup

The self-serve plan is set to **$200 USD per month** for the product preview. The current Get started button opens the CRM preview; no payment link or checkout is connected. The payment provider, seller account, recurring product, refund/cancellation terms, and verified payment webhook still need to be selected and configured before purchase can work.

The backend provider and production architecture still need to be selected and provisioned.
