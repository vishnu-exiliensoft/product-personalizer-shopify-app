import { describe, expect, it } from "vitest";
import { hashPayload } from "../../app/services/webhook-events.server";

describe("webhook event hashing", () => {
  it("is stable for equivalent object payloads", () => {
    const left = hashPayload({ b: 2, a: { d: 4, c: 3 } });
    const right = hashPayload({ a: { c: 3, d: 4 }, b: 2 });

    expect(left).toBe(right);
  });

  it("changes when payload content changes", () => {
    expect(hashPayload({ id: 1 })).not.toBe(hashPayload({ id: 2 }));
  });
});
