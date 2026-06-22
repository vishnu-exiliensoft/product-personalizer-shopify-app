import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import db from "../db.server";
import { authenticate } from "../shopify.server";
import { ensureInstalledShop } from "../services/tenant.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const shop = await ensureInstalledShop(session.shop);

  const [
    enabledProducts,
    draftDesigns,
    savedDesigns,
    customizedOrders,
    waitingProductionLines,
    recentOrders,
  ] = await Promise.all([
    db.productConfiguration.count({
      where: { shopId: shop.id, enabled: true, deletedAt: null },
    }),
    db.design.count({ where: { shopId: shop.id, status: "DRAFT" } }),
    db.design.count({ where: { shopId: shop.id, status: "SAVED" } }),
    db.customizedOrder.count({ where: { shopId: shop.id } }),
    db.customizedOrderLine.count({
      where: {
        customizedOrder: { shopId: shop.id },
        productionStatus: "WAITING",
      },
    }),
    db.customizedOrder.findMany({
      where: { shopId: shop.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        orderName: true,
        status: true,
        createdAt: true,
        lines: { select: { id: true } },
      },
    }),
  ]);

  return {
    shopDomain: shop.shopDomain,
    plan: shop.plan,
    stats: {
      enabledProducts,
      draftDesigns,
      savedDesigns,
      customizedOrders,
      waitingProductionLines,
    },
    recentOrders: recentOrders.map((order) => ({
      id: order.id,
      orderName: order.orderName || "Unnamed order",
      status: order.status,
      createdAt: order.createdAt.toISOString(),
      lineCount: order.lines.length,
    })),
  };
};

export default function Dashboard() {
  const { shopDomain, plan, stats, recentOrders } =
    useLoaderData<typeof loader>();

  return (
    <s-page heading="Product Personalizer">
      <s-button slot="primary-action" href="/app/products">
        Configure products
      </s-button>

      <s-section heading="Dashboard">
        <s-paragraph>
          Personalization is installed for {shopDomain}. Phase 1 sets up the
          tenant, database, product selection, and webhook foundation without
          enabling storefront customization yet.
        </s-paragraph>

        <s-grid gridTemplateColumns="repeat(auto-fit, minmax(180px, 1fr))" gap="base">
          <MetricCard label="Enabled products" value={stats.enabledProducts} />
          <MetricCard label="Saved designs" value={stats.savedDesigns} />
          <MetricCard label="Draft designs" value={stats.draftDesigns} />
          <MetricCard label="Customized orders" value={stats.customizedOrders} />
          <MetricCard
            label="Waiting production"
            value={stats.waitingProductionLines}
          />
        </s-grid>
      </s-section>

      <s-section heading="Recent customized orders">
        {recentOrders.length ? (
          <s-stack direction="block" gap="base">
            {recentOrders.map((order) => (
              <s-box key={order.id} padding="base" borderWidth="base">
                <s-stack direction="inline" justifyContent="space-between">
                  <s-text>{order.orderName}</s-text>
                  <s-badge tone="info">{order.status}</s-badge>
                </s-stack>
                <s-paragraph>
                  {order.lineCount} personalized line
                  {order.lineCount === 1 ? "" : "s"} recorded
                </s-paragraph>
              </s-box>
            ))}
          </s-stack>
        ) : (
          <s-box padding="base" borderWidth="base">
            <s-paragraph>
              Customized orders will appear here after the order webhook
              integration starts linking saved designs in a later phase.
            </s-paragraph>
          </s-box>
        )}
      </s-section>

      <s-section slot="aside" heading="Foundation status">
        <s-unordered-list>
          <s-list-item>Plan: {plan}</s-list-item>
          <s-list-item>PostgreSQL schema ready for product configuration</s-list-item>
          <s-list-item>Shop-scoped tenant records enforced server-side</s-list-item>
          <s-list-item>Product and order webhook subscriptions configured</s-list-item>
        </s-unordered-list>
      </s-section>

      <s-section slot="aside" heading="Next phase">
        <s-paragraph>
          Phase 2 should add the product configuration editor, mockup upload,
          and normalized print-area tooling.
        </s-paragraph>
      </s-section>
    </s-page>
  );
}

function MetricCard({ label, value }: { label: string; value: number }) {
  return (
    <s-box padding="base" borderWidth="base" borderRadius="base">
      <s-stack direction="block" gap="small">
        <s-text>{label}</s-text>
        <s-heading>{value.toLocaleString()}</s-heading>
      </s-stack>
    </s-box>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
