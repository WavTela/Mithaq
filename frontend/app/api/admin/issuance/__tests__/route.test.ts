// @vitest-environment node
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/issuance-queue", () => ({
  listIssuanceQueue: vi.fn(() => [{ eventId: "evt_1" }]),
}));

import { GET } from "../route";

const ORIGINAL_KEY = process.env.ADMIN_API_KEY;

function request(path: string, headers: Record<string, string> = {}) {
  return new NextRequest(`http://localhost/api/admin/issuance${path}`, { headers });
}

describe("GET /api/admin/issuance", () => {
  beforeEach(() => {
    process.env.ADMIN_API_KEY = "admin-secret";
  });

  afterEach(() => {
    if (ORIGINAL_KEY === undefined) delete process.env.ADMIN_API_KEY;
    else process.env.ADMIN_API_KEY = ORIGINAL_KEY;
  });

  it("marks successful responses as no-store", async () => {
    const res = await GET(request("", { authorization: "Bearer admin-secret" }));

    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ records: [{ eventId: "evt_1" }] });
  });

  it("marks invalid status responses as no-store", async () => {
    const res = await GET(
      request("?status=bogus", { authorization: "Bearer admin-secret" }),
    );

    expect(res.status).toBe(400);
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("marks unauthorized responses as no-store", async () => {
    const res = await GET(request(""));

    expect(res.status).toBe(401);
    expect(res.headers.get("cache-control")).toBe("no-store");
  });
});
