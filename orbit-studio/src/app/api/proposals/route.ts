import { requireViewer, workspaceFor } from "@/lib/auth";
import { saveProposal } from "@/lib/store";
import type { ProposalDraft } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const body = (await request.json()) as ProposalDraft;
  if (!body?.partnerName || !Array.isArray(body.items)) {
    return Response.json({ error: "La propuesta está incompleta" }, { status: 400 });
  }
  const saved = await saveProposal(workspaceFor(identity), body);
  return Response.json(saved, { headers: { "cache-control": "private, no-store" } });
}
