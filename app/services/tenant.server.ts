import type { PrismaClient, Shop } from "@prisma/client";
import db from "../db.server";

export type TenantShop = Pick<
  Shop,
  "id" | "shopDomain" | "installationStatus" | "plan"
>;

export async function ensureInstalledShop(
  shopDomain: string,
  prisma: PrismaClient = db,
): Promise<TenantShop> {
  return prisma.shop.upsert({
    where: { shopDomain },
    create: {
      shopDomain,
      installationStatus: "INSTALLED",
      settings: {
        onboarding: {
          phase: "foundation",
          completed: false,
        },
      },
    },
    update: {
      installationStatus: "INSTALLED",
      uninstalledAt: null,
    },
    select: {
      id: true,
      shopDomain: true,
      installationStatus: true,
      plan: true,
    },
  });
}

export async function markShopUninstalled(
  shopDomain: string,
  prisma: PrismaClient = db,
) {
  return prisma.shop.upsert({
    where: { shopDomain },
    create: {
      shopDomain,
      installationStatus: "UNINSTALLED",
      uninstalledAt: new Date(),
    },
    update: {
      installationStatus: "UNINSTALLED",
      uninstalledAt: new Date(),
    },
  });
}

export function assertShopOwnership(
  resourceShopId: string,
  currentShopId: string,
) {
  if (resourceShopId !== currentShopId) {
    throw new Response("Not found", { status: 404 });
  }
}
