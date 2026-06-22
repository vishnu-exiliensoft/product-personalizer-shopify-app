import { useEffect } from "react";
import type {
  ActionFunctionArgs,
  HeadersFunction,
  LoaderFunctionArgs,
} from "react-router";
import { Form, useFetcher, useLoaderData } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import db from "../db.server";
import { authenticate } from "../shopify.server";
import {
  fetchShopifyProducts,
  type ShopifyProductSummary,
} from "../services/shopify-products.server";
import { ensureInstalledShop } from "../services/tenant.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin, session } = await authenticate.admin(request);
  const shop = await ensureInstalledShop(session.shop);
  const url = new URL(request.url);
  const query = url.searchParams.get("q") || "";
  const products = await fetchShopifyProducts(admin, { query, first: 25 });
  const configuredProducts = await db.productConfiguration.findMany({
    where: {
      shopId: shop.id,
      shopifyProductGid: { in: products.map((product) => product.id) },
      deletedAt: null,
    },
    select: {
      shopifyProductGid: true,
      enabled: true,
      requiredCustomization: true,
      views: { select: { id: true } },
    },
  });
  const configurationByProduct = new Map(
    configuredProducts.map((configuration) => [
      configuration.shopifyProductGid,
      configuration,
    ]),
  );

  return {
    query,
    products: products.map((product) => {
      const configuration = configurationByProduct.get(product.id);
      return {
        ...product,
        personalizationEnabled: configuration?.enabled ?? false,
        requiredCustomization: configuration?.requiredCustomization ?? false,
        configuredViewCount: configuration?.views.length ?? 0,
      };
    }),
  };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const shop = await ensureInstalledShop(session.shop);
  const formData = await request.formData();
  const productId = String(formData.get("productId") || "");
  const enabled = String(formData.get("enabled") || "") === "true";

  if (!productId.startsWith("gid://shopify/Product/")) {
    throw new Response("Invalid product id", { status: 400 });
  }

  await db.productConfiguration.upsert({
    where: {
      shopId_shopifyProductGid: {
        shopId: shop.id,
        shopifyProductGid: productId,
      },
    },
    create: {
      shopId: shop.id,
      shopifyProductGid: productId,
      enabled,
      featureFlags: {
        textLayers: true,
        imageLayers: true,
        multiView: false,
      },
      uploadRules: {
        maxFileSizeMb: 20,
        acceptedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
      },
    },
    update: { enabled },
  });

  return { ok: true, enabled };
};

export default function ProductsPage() {
  const { query, products } = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();
  const shopify = useAppBridge();
  const isSubmitting = fetcher.state !== "idle";

  useEffect(() => {
    if (fetcher.data?.ok) {
      shopify.toast.show(
        fetcher.data.enabled
          ? "Personalization enabled"
          : "Personalization disabled",
      );
    }
  }, [fetcher.data, shopify]);

  const toggleProduct = (product: ProductWithConfiguration) => {
    fetcher.submit(
      {
        productId: product.id,
        enabled: String(!product.personalizationEnabled),
      },
      { method: "POST" },
    );
  };

  return (
    <s-page heading="Products">
      <s-section heading="Shopify products">
        <Form method="GET">
          <s-stack direction="inline" gap="base" alignItems="end">
            <s-text-field
              label="Search products"
              name="q"
              value={query}
              placeholder="Title, SKU, tag, or product type"
            />
            <button type="submit">Search</button>
          </s-stack>
        </Form>
      </s-section>

      <s-section>
        {products.length ? (
          <s-stack direction="block" gap="base">
            {products.map((product) => (
              <s-box key={product.id} padding="base" borderWidth="base">
                <s-stack direction="inline" gap="base" alignItems="center">
                  <ProductThumbnail product={product} />
                  <s-box inlineSize="100%">
                    <s-stack direction="block" gap="small">
                      <s-stack direction="inline" justifyContent="space-between">
                        <s-heading>{product.title}</s-heading>
                        <s-badge
                          tone={
                            product.personalizationEnabled ? "success" : "info"
                          }
                        >
                          {product.personalizationEnabled
                            ? "Enabled"
                            : "Not enabled"}
                        </s-badge>
                      </s-stack>
                      <s-paragraph>
                        {product.status} · {product.totalVariants} variant
                        {product.totalVariants === 1 ? "" : "s"} ·{" "}
                        {product.configuredViewCount} configured view
                        {product.configuredViewCount === 1 ? "" : "s"}
                      </s-paragraph>
                    </s-stack>
                  </s-box>
                  <s-button
                    disabled={isSubmitting}
                    onClick={() => toggleProduct(product)}
                  >
                    {product.personalizationEnabled ? "Disable" : "Enable"}
                  </s-button>
                </s-stack>
              </s-box>
            ))}
          </s-stack>
        ) : (
          <s-box padding="base" borderWidth="base">
            <s-paragraph>
              No products matched this search. Product configuration starts here
              once Shopify returns products for this store.
            </s-paragraph>
          </s-box>
        )}
      </s-section>

      <s-section slot="aside" heading="Phase 1 scope">
        <s-paragraph>
          This page only enables product records and stores safe defaults. The
          mockup, print-area, editor, uploader, cart, and renderer are planned
          for later phases.
        </s-paragraph>
      </s-section>
    </s-page>
  );
}

type ProductWithConfiguration = ShopifyProductSummary & {
  personalizationEnabled: boolean;
  requiredCustomization: boolean;
  configuredViewCount: number;
};

function ProductThumbnail({ product }: { product: ProductWithConfiguration }) {
  if (!product.featuredImageUrl) {
    return (
      <s-box padding="base" borderWidth="base" borderRadius="base">
        <s-text>No image</s-text>
      </s-box>
    );
  }

  return (
    <img
      alt={product.featuredImageAltText || product.title}
      src={product.featuredImageUrl}
      width="64"
      height="64"
      style={{ objectFit: "cover", borderRadius: 8 }}
    />
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
