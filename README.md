# Product Personalizer

Embedded Shopify app for merchant-managed product personalization.

This repository is currently implemented through **Phase 1: Foundation** only.
It preserves the Shopify React Router template authentication and CLI
configuration while adding PostgreSQL, Prisma domain models, merchant navigation,
a dashboard shell, product selection, product-fetching GraphQL service, tenant
boundaries, webhook configuration, tests, and documentation.

## Architecture

- Shopify React Router app template
- React 18 and React Router 7
- Shopify App Bridge React and Polaris web components
- Shopify Admin GraphQL API
- Prisma ORM
- PostgreSQL
- App-specific webhooks in `shopify.app.toml`

See `docs/architecture.md` for the Phase 1 architecture.

## Prerequisites

- Node matching `package.json` engines
- Shopify CLI
- PostgreSQL
- A Shopify Partner account and development store

## Environment

Create `.env` from `.env.example` and fill in local values:

```shell
cp .env.example .env
```

Required Phase 1 variables:

- `SHOPIFY_API_KEY`
- `SHOPIFY_API_SECRET`
- `SHOPIFY_APP_URL`
- `SCOPES`
- `DATABASE_URL`

The Shopify CLI also injects development values while running `shopify app dev`.

## Database

Generate Prisma client:

```shell
npm run prisma -- generate
```

Apply migrations:

```shell
npm run prisma -- migrate deploy
```

Validate schema:

```shell
npm run prisma:validate
```

## Local Development

```shell
npm run dev
```

This uses the existing Shopify CLI configuration in `shopify.app.toml`.

## Merchant App

- `/app`: dashboard shell
- `/app/products`: product selection shell backed by live Shopify products

Product enablement is stored in `ProductConfiguration` rows scoped to the
authenticated `Shop` tenant.

## Webhooks

Configured Phase 1 webhook subscriptions:

- `app/uninstalled`
- `app/scopes_update`
- `products/update`
- `products/delete`
- `orders/create`

Webhook handlers verify Shopify signatures through `authenticate.webhook`.

## Testing

```shell
npm run typecheck
npm run lint
npm run test
npm run prisma:validate
npm run build
```

## Access Scopes

- `read_products`: fetch products for merchant selection.
- `write_products`: preserved from the generated Shopify template.
- `read_orders`: receive and correlate order creation webhooks in later phases.
- `write_metaobjects`: preserved from the generated Shopify template.
- `write_metaobject_definitions`: preserved from the generated Shopify template.

Scopes should be reduced before production submission if later phases do not use
the preserved template write scopes.

## Phase Limitations

Not implemented yet:

- Storefront product editor
- Theme App Extension
- Mockup upload and print-area editor
- Image uploader and storage
- Cart integration
- Billing
- Production renderer
- Rendering workers
- Customer/account extensions

See `docs/phase-checklist.md` for the planned sequence.
