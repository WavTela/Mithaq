import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/api/_middleware";
import { listIssuanceQueue, type QueueStatusFilter } from "@/lib/issuance-queue";

export const dynamic = "force-dynamic";

const STATUSES: QueueStatusFilter[] = ["all", "pending", "failed", "resolved"];
const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

function jsonNoStore(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: NO_STORE_HEADERS });
}

export async function GET(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) {
    denied.headers.set("Cache-Control", "no-store");
    return denied;
  }

  const p = new URL(req.url).searchParams;
  const status = (p.get("status") ?? "all") as QueueStatusFilter;
  if (!STATUSES.includes(status)) {
    return jsonNoStore({ error: "invalid status filter" }, 400);
  }
  const records = listIssuanceQueue({
    status,
    provider: p.get("provider") ?? undefined,
    search: p.get("search") ?? undefined,
  });
  return jsonNoStore({ records });
}
