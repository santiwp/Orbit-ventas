import { requireViewer, workspaceFor } from "@/lib/auth";
import { importPartners, normalizeImportedPartner } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const workspace = workspaceFor(identity);
  const body = (await request.json()) as unknown;
  const rows = extractRows(body);
  const partners = rows
    .map((row, index) => normalizeImportedPartner(row, index))
    .filter((row): row is NonNullable<typeof row> => row !== null);
  if (partners.length === 0) {
    return Response.json({ error: "El archivo no trajo partners reconocibles" }, { status: 400 });
  }
  const imported = await importPartners(workspace, partners);
  return Response.json({ imported }, { headers: { "cache-control": "private, no-store" } });
}

function extractRows(body: unknown): Record<string, unknown>[] {
  if (Array.isArray(body)) return body.filter(isRecord);
  if (!isRecord(body)) return [];
  const candidates = [body.partners, body.oportunidades, body.data, body.crm, body.items];
  for (const candidate of candidates) {
    if (Array.isArray(candidate)) return candidate.filter(isRecord);
  }
  return [];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
