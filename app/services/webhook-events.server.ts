import { createHash } from "node:crypto";
import type { PrismaClient } from "@prisma/client";
import db from "../db.server";

export type RecordWebhookEventInput = {
  shopDomain: string;
  topic: string;
  payload: unknown;
  webhookId?: string | null;
  processed?: boolean;
};

export async function recordWebhookEvent(
  input: RecordWebhookEventInput,
  prisma: PrismaClient = db,
) {
  const shop = await prisma.shop.findUnique({
    where: { shopDomain: input.shopDomain },
    select: { id: true },
  });
  const payloadHash = hashPayload(input.payload);
  const status = input.processed ? "PROCESSED" : "PENDING";

  return prisma.webhookEvent.upsert({
    where: {
      shopDomain_topic_payloadHash: {
        shopDomain: input.shopDomain,
        topic: input.topic,
        payloadHash,
      },
    },
    create: {
      shopId: shop?.id,
      shopDomain: input.shopDomain,
      topic: input.topic,
      webhookId: input.webhookId,
      payloadHash,
      status,
      attempts: 1,
      processedAt: input.processed ? new Date() : null,
    },
    update: {
      webhookId: input.webhookId,
      attempts: { increment: 1 },
    },
  });
}

export function hashPayload(payload: unknown): string {
  return createHash("sha256").update(stableStringify(payload)).digest("hex");
}

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(",")}]`;
  }

  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, child]) => `${JSON.stringify(key)}:${stableStringify(child)}`)
      .join(",")}}`;
  }

  return JSON.stringify(value);
}
