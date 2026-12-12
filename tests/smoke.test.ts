import { describe, expect, it } from "vitest";

describe("setup", () => {
  it("Vitest berjalan dan alias @/ dikenali", async () => {
    const geo = await import("@/lib/geo");
    expect(geo).toBeDefined();
  });
});
