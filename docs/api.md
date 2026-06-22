# API Notes

Phase 1 does not expose public customization APIs yet.

Merchant app routes:

- `GET /app`: authenticated dashboard shell.
- `GET /app/products`: authenticated Shopify product search and status shell.
- `POST /app/products`: authenticated enable/disable product configuration.

Webhook routes:

- `POST /webhooks/app/uninstalled`
- `POST /webhooks/app/scopes_update`
- `POST /webhooks/products/update`
- `POST /webhooks/products/delete`
- `POST /webhooks/orders/create`

All merchant app routes call `authenticate.admin(request)`. All webhook routes
call `authenticate.webhook(request)`.
