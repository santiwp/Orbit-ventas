import { requireViewer, workspaceFor } from "@/lib/auth";
import { upsertPartner } from "@/lib/store";
import type { Partner } from "@/lib/types";
import { isStage } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const workspace = workspaceFor(identity);
  const { id } = await context.params;
  const decoded = decodeURIComponent(id);
  if (!decoded.startsWith(workspace + ":")) {
    return Response.json({ error: "Partner no encontrado" }, { status: 404 });
  }
  const body = (await request.json()) as Partial<Partner>;
  const partner: Partner = {
    id: decoded,
    name: (body.name ?? "").trim() || "Partner",
    contact: body.contact?.trim() ?? "",
    email: body.email?.trim() ?? "",
    phone: body.phone?.trim() ?? "",
    location: body.location?.trim() ?? "",
    tier: body.tier?.trim() ?? "",
    stage: body.stage && isStage(body.stage) ? body.stage : "En conversación",
    notes: body.notes ?? "",
    nextStep: body.nextStep ?? "",
    meetUrl: body.meetUrl ?? "",
  };
  const saved = await upsertPartner(workspace, partner);
  return Response.json(saved, { headers: { "cache-control": "private, no-store" } });
}
