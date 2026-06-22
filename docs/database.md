# Database Schema

The Prisma datasource is PostgreSQL and uses `DATABASE_URL`.

Core models:

- `Session`: required by Shopify Prisma session storage.
- `Shop`: tenant boundary for all app-owned data.
- `ProductConfiguration`, `ProductView`, `PrintArea`: merchant product setup.
- `Design`, `DesignVersion`, `DesignAsset`, `DesignOutput`: future design and
  rendering records.
- `CustomizedOrder`, `CustomizedOrderLine`: future order dashboard records.
- `WebhookEvent`: idempotent webhook audit trail.
- `UsageRecord`: future billing and plan enforcement counters.

The schema includes unique constraints for shop/product configuration,
shop/order records, design versions, public design IDs, and webhook hashes.
