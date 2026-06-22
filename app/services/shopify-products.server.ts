type GraphqlResponse = {
  json(): Promise<unknown>;
};

export type AdminGraphqlClient = {
  graphql(
    query: string,
    options?: { variables?: Record<string, unknown> },
  ): Promise<GraphqlResponse>;
};

export type ShopifyProductSummary = {
  id: string;
  title: string;
  handle: string;
  status: string;
  totalVariants: number;
  featuredImageUrl: string | null;
  featuredImageAltText: string | null;
};

type ProductNode = {
  id?: unknown;
  title?: unknown;
  handle?: unknown;
  status?: unknown;
  totalVariants?: unknown;
  featuredImage?: {
    url?: unknown;
    altText?: unknown;
  } | null;
};

type ProductsPayload = {
  data?: {
    products?: {
      nodes?: ProductNode[];
    };
  };
  errors?: Array<{ message?: string }>;
};

const PRODUCTS_QUERY = `#graphql
  query ProductPersonalizerProducts($first: Int!, $query: String) {
    products(first: $first, query: $query, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        id
        title
        handle
        status
        totalVariants
        featuredImage {
          url
          altText
        }
      }
    }
  }
`;

export async function fetchShopifyProducts(
  admin: AdminGraphqlClient,
  options: { first?: number; query?: string | null } = {},
): Promise<ShopifyProductSummary[]> {
  const response = await admin.graphql(PRODUCTS_QUERY, {
    variables: {
      first: Math.min(Math.max(options.first ?? 25, 1), 50),
      query: options.query?.trim() || null,
    },
  });
  const payload = (await response.json()) as ProductsPayload;

  if (payload.errors?.length) {
    const message = payload.errors
      .map((error) => error.message)
      .filter(Boolean)
      .join("; ");
    throw new Error(message || "Shopify product query failed");
  }

  return (payload.data?.products?.nodes ?? []).map(mapProductNode);
}

export function mapProductNode(node: ProductNode): ShopifyProductSummary {
  return {
    id: readString(node.id),
    title: readString(node.title),
    handle: readString(node.handle),
    status: readString(node.status),
    totalVariants: readNumber(node.totalVariants),
    featuredImageUrl: readNullableString(node.featuredImage?.url),
    featuredImageAltText: readNullableString(node.featuredImage?.altText),
  };
}

function readString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function readNullableString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function readNumber(value: unknown): number {
  return typeof value === "number" ? value : 0;
}
