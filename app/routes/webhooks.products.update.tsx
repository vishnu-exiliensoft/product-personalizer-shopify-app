import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { ensureInstalledShop } from "../services/tenant.server";
import { recordWebhookEvent } from "../services/webhook-events.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const webhookId = request.headers.get("X-Shopify-Webhook-Id");
  const { shop, topic, payload } = await authenticate.webhook(request);

  await ensureInstalledShop(shop);
  await recordWebhookEvent({
    shopDomain: shop,
    topic,
    payload,
    webhookId,
    processed: true,
  });

  return new Response();
};
