import type { ActionFunctionArgs } from "react-router";
import db from "../db.server";
import { authenticate } from "../shopify.server";
import { ensureInstalledShop } from "../services/tenant.server";
import { recordWebhookEvent } from "../services/webhook-events.server";

type OrderCreatePayload = {
  admin_graphql_api_id?: unknown;
  name?: unknown;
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

  const order = readOrder(payload);
  if (order.shopifyOrderGid) {
    await db.customizedOrder.upsert({
      where: {
        shopId_shopifyOrderGid: {
          shopId: tenant.id,
          shopifyOrderGid: order.shopifyOrderGid,
        },
      },
      create: {
        shopId: tenant.id,
        shopifyOrderGid: order.shopifyOrderGid,
        orderName: order.name,
      },
      update: {
        orderName: order.name,
      },
    });
  }

  return new Response();
};

function readOrder(payload: unknown) {
  const orderPayload = payload as OrderCreatePayload;

  return {
    shopifyOrderGid:
      typeof orderPayload.admin_graphql_api_id === "string"
        ? orderPayload.admin_graphql_api_id
        : null,
    name: typeof orderPayload.name === "string" ? orderPayload.name : null,
  };
}
