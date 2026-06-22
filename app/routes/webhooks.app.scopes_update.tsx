import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import db from "../db.server";
import { recordWebhookEvent } from "../services/webhook-events.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const webhookId = request.headers.get("X-Shopify-Webhook-Id");
  const { payload, session, topic, shop } = await authenticate.webhook(request);
  console.log(`Received ${topic} webhook for ${shop}`);

  await recordWebhookEvent({
    shopDomain: shop,
    topic,
    payload,
    webhookId,
    processed: true,
  });

  const current = Array.isArray(payload.current) ? payload.current : [];
  if (session) {
    await db.session.update({
      where: {
        id: session.id,
      },
      data: {
        scope: current.join(","),
      },
    });
  }
  return new Response();
};
