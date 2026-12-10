import { describe, expect, it } from "vitest";
import { GET } from "./route";

describe("the health check", () => {
  it("answers 200 with a small body", async () => {
    const response = GET();
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ status: "ok" });
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("never redirects by language", async () => {
    const response = GET();
    expect(response.headers.get("location")).toBeNull();
    expect(response.status).not.toBe(307);
  });
});
