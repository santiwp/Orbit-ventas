import { requireViewer, workspaceFor } from "@/lib/auth";
import { loadWorkspace } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const data = await loadWorkspace(workspaceFor(identity));
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": "attachment; filename=orbit-studio.json",
      "cache-control": "private, no-store",
    },
  });
}
