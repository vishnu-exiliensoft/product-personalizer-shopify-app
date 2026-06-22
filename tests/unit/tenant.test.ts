import { describe, expect, it } from "vitest";
import { assertShopOwnership } from "../../app/services/tenant.server";

describe("tenant ownership guard", () => {
  it("allows matching shop resources", () => {
    expect(() => assertShopOwnership("shop_1", "shop_1")).not.toThrow();
  });

  it("hides cross-shop resources", () => {
    expect(() => assertShopOwnership("shop_1", "shop_2")).toThrow(Response);
  });
});
