import { requireViewer, workspaceFor } from "@/lib/auth";
import { setAgendaDone } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const body = (await request.json()) as { id?: string; done?: boolean };
  if (!body.id || typeof body.done !== "boolean") {
    return Response.json({ error: "Falta el ítem de agenda" }, { status: 400 });
  }
  await setAgendaDone(workspaceFor(identity), body.id, body.done);
  return Response.json({ ok: true }, { headers: { "cache-control": "private, no-store" } });
}
