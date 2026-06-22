import { describe, expect, it } from "vitest";
import {
  fetchShopifyProducts,
  mapProductNode,
  type AdminGraphqlClient,
} from "../../app/services/shopify-products.server";

describe("Shopify product service", () => {
  it("maps product nodes defensively", () => {
    expect(
      mapProductNode({
        id: "gid://shopify/Product/1",
        title: "Custom T-shirt",
        handle: "custom-t-shirt",
        status: "ACTIVE",
        totalVariants: 3,
        featuredImage: {
          url: "https://cdn.shopify.com/image.jpg",
          altText: "Front of shirt",
        },
      }),
    ).toEqual({
      id: "gid://shopify/Product/1",
      title: "Custom T-shirt",
      handle: "custom-t-shirt",
      status: "ACTIVE",
      totalVariants: 3,
      featuredImageUrl: "https://cdn.shopify.com/image.jpg",
      featuredImageAltText: "Front of shirt",
    });
  });

  it("caps product query size at 50", async () => {
    let variables: Record<string, unknown> | undefined;
    const admin: AdminGraphqlClient = {
      async graphql(_query, options) {
        variables = options?.variables;

        return {
          async json() {
            return { data: { products: { nodes: [] } } };
          },
        };
      },
    };

    await fetchShopifyProducts(admin, { first: 500, query: " mugs " });

    expect(variables).toEqual({ first: 50, query: "mugs" });
  });
});
