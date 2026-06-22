# Product Personalizer Architecture

## Phase 1 scope

The app remains the Shopify React Router embedded template, using:

- React Router 7 file routes under `app/routes`
- Shopify App Bridge React through `@shopify/shopify-app-react-router`
- Polaris web components rendered as `s-*` elements
- Prisma session storage for Shopify authentication
- PostgreSQL as the app database

Phase 1 adds the foundation only. It does not include the storefront editor,
Theme App Extension, image upload, cart integration, billing, rendering worker,
or production file generation.

## Tenant model

Every durable app record belongs to a `Shop`. The authenticated Shopify session
is the only source used to create or load the current tenant. Browser-supplied
shop domains are not trusted for merchant app routes.

## Server modules

- `app/services/tenant.server.ts` creates and updates shop tenant rows.
- `app/services/shopify-products.server.ts` fetches product summaries through
  the authenticated Shopify Admin GraphQL client.
- `app/services/webhook-events.server.ts` stores idempotent webhook event hashes.

## Merchant app

- `/app` is the dashboard shell.
- `/app/products` lists live Shopify products and stores product enablement.

## Webhooks

Configured app-specific webhooks:

- `app/uninstalled`
- `app/scopes_update`
- `products/update`
- `products/delete`
- `orders/create`

Webhook handlers authenticate through Shopify before touching app data.
