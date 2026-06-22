# Security Checklist

Implemented in Phase 1:

- Shopify embedded app authentication is preserved.
- Shopify Prisma session storage is preserved.
- Tenant records are derived from authenticated sessions.
- Product configuration rows are unique within a shop.
- Webhooks are verified by Shopify's webhook authenticator.
- Webhook events are stored with stable payload hashes for idempotency.
- Actual secrets are excluded from source and represented only in
  `.env.example`.

Deferred:

- Storefront guest design tokens.
- Signed upload URLs.
- File MIME and magic-byte validation.
- Rate limiting.
- CSP hardening.
- Billing enforcement.
- Customer data/privacy webhooks beyond uninstall foundation.
