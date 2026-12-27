import { requireViewer, workspaceFor } from "@/lib/auth";
import { slug, upsertPartner } from "@/lib/store";
import type { Partner } from "@/lib/types";
import { isStage } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const workspace = workspaceFor(identity);
  const body = (await request.json()) as Partial<Partner>;
  const name = (body.name ?? "").trim();
  if (!name) {
    return Response.json({ error: "Falta el nombre del partner" }, { status: 400 });
  }
  const partner: Partner = {
    id: workspace + ":" + (body.id?.replace(/^prod:|^preview:/, "") || slug(name) + "-" + Date.now().toString(36)),
    name,
    contact: body.contact?.trim() ?? "",
    email: body.email?.trim() ?? "",
    phone: body.phone?.trim() ?? "",
    location: body.location?.trim() ?? "",
    tier: body.tier?.trim() ?? "",
    stage: body.stage && isStage(body.stage) ? body.stage : "En conversación",
    notes: body.notes?.trim() ?? "",
    nextStep: body.nextStep?.trim() ?? "",
    meetUrl: body.meetUrl?.trim() ?? "",
  };
  const saved = await upsertPartner(workspace, partner);
  return Response.json(saved, { headers: { "cache-control": "private, no-store" } });
}
