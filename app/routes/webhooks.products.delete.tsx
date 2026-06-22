import type { ActionFunctionArgs } from "react-router";
import db from "../db.server";
import { authenticate } from "../shopify.server";
import { ensureInstalledShop } from "../services/tenant.server";
import { recordWebhookEvent } from "../services/webhook-events.server";

type ProductDeletePayload = {
  admin_graphql_api_id?: unknown;
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const webhookId = request.headers.get("X-Shopify-Webhook-Id");
  const { shop, topic, payload } = await authenticate.webhook(request);
  const tenant = await ensureInstalledShop(shop);

  await recordWebhookEvent({
    shopDomain: shop,
    topic,
    payload,
    webhookId,
    processed: true,
  });

  const productGid = readProductGid(payload);
  if (productGid) {
    await db.productConfiguration.updateMany({
      where: {
        shopId: tenant.id,
        shopifyProductGid: productGid,
      },
      data: {
        enabled: false,
        deletedAt: new Date(),
      },
    });
  }

  return new Response();
};

function readProductGid(payload: unknown): string | null {
  const productPayload = payload as ProductDeletePayload;
  return typeof productPayload.admin_graphql_api_id === "string"
    ? productPayload.admin_graphql_api_id
    : null;
}
