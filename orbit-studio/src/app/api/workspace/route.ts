import { requireViewer, workspaceFor } from "@/lib/auth";
import { loadWorkspace } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const data = await loadWorkspace(workspaceFor(identity));
  return Response.json(data, { headers: { "cache-control": "private, no-store" } });
}
