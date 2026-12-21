import { NextResponse } from "next/server";
import { runWebsiteAuditForLead } from "@/lib/audits/run";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  let body: { leadId?: unknown };
  try {
    body = await request.json() as { leadId?: unknown };
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request. Refresh and try again." }, { status: 400 });
  }

  if (typeof body.leadId !== "string") {
    return NextResponse.json({ ok: false, message: "A valid prospect is required." }, { status: 400 });
  }

  const result = await runWebsiteAuditForLead(body.leadId);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
