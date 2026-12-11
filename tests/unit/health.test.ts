import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/health/route";

describe("health endpoint", () => {
  it("reports ok", async () => {
    const res = GET();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.status).toBe("ok");
    expect(typeof body.version).toBe("string");
  });
});

describe("tls-check endpoint", () => {
  it("allows Caddy to issue a certificate", async () => {
    const { GET: tlsCheck } = await import("@/app/api/tls-check/route");
    expect(tlsCheck().status).toBe(200);
  });
});
