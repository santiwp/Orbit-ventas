import { sql } from "./db";
import { SEED_AGENDA, SEED_PARTNERS, isStage } from "./seed-data";
import type { AgendaItem, Partner, ProposalDraft, SavedProposal, Stage, WorkspaceSnapshot } from "./types";
import { STAGES } from "./types";

type PartnerRow = {
  id: string;
  name: string;
  contact: string;
  email: string;
  phone: string;
  location: string;
  tier: string;
  stage: string;
  notes: string;
  next_step: string;
  meet_url: string;
};

type ProposalRow = {
  id: string;
  partner_id: string | null;
  partner_name: string;
  title: string;
  payload: ProposalDraft;
  created_at: string | Date;
};

type AgendaRow = {
  id: string;
  title: string;
  when_label: string;
  detail: string;
  done: boolean;
  sort_order: number;
};

function asPartner(row: PartnerRow): Partner {
  return {
    id: row.id,
    name: row.name,
    contact: row.contact,
    email: row.email,
    phone: row.phone,
    location: row.location,
    tier: row.tier,
    stage: isStage(row.stage) ? row.stage : "En conversación",
    notes: row.notes,
    nextStep: row.next_step,
    meetUrl: row.meet_url,
  };
}

function asProposal(row: ProposalRow): SavedProposal {
  return {
    id: row.id,
    partnerId: row.partner_id,
    partnerName: row.partner_name,
    title: row.title,
    payload: typeof row.payload === "string" ? (JSON.parse(row.payload) as ProposalDraft) : row.payload,
    createdAt: typeof row.created_at === "string" ? row.created_at : row.created_at.toISOString(),
  };
}

function asAgenda(row: AgendaRow): AgendaItem {
  return {
    id: row.id,
    title: row.title,
    whenLabel: row.when_label,
    detail: row.detail,
    done: Boolean(row.done),
    sortOrder: row.sort_order,
  };
}

export async function ensureSeed(workspace: string): Promise<void> {
  const existing = await sql<{ n: number }>("select count(*)::int as n from partners where workspace = $1", [workspace]);
  if ((existing[0]?.n ?? 0) === 0) {
    for (const p of SEED_PARTNERS) {
      await sql(
        `insert into partners (id, workspace, name, contact, email, phone, location, tier, stage, notes, next_step, meet_url)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
         on conflict (id) do nothing`,
        [workspace + ":" + p.id, workspace, p.name, p.contact, p.email, p.phone, p.location, p.tier, p.stage, p.notes, p.nextStep, p.meetUrl],
      );
    }
  }
  const agendaCount = await sql<{ n: number }>("select count(*)::int as n from agenda_items where workspace = $1", [workspace]);
  if ((agendaCount[0]?.n ?? 0) === 0) {
    for (const item of SEED_AGENDA) {
      await sql(
        `insert into agenda_items (id, workspace, title, when_label, detail, done, sort_order)
         values ($1,$2,$3,$4,$5,false,$6)
         on conflict (id) do nothing`,
        [workspace + ":" + item.id, workspace, item.title, item.whenLabel, item.detail, item.sortOrder],
      );
    }
  }
}

export async function loadWorkspace(workspace: string): Promise<WorkspaceSnapshot> {
  await ensureSeed(workspace);
  const partners = await sql<PartnerRow>(
    "select id, name, contact, email, phone, location, tier, stage, notes, next_step, meet_url from partners where workspace = $1 order by name",
    [workspace],
  );
  const proposals = await sql<ProposalRow>(
    "select id, partner_id, partner_name, title, payload, created_at from proposals where workspace = $1 order by created_at desc",
    [workspace],
  );
  const agenda = await sql<AgendaRow>(
    "select id, title, when_label, detail, done, sort_order from agenda_items where workspace = $1 order by sort_order",
    [workspace],
  );
  return {
    partners: partners.map(asPartner),
    proposals: proposals.map(asProposal),
    agenda: agenda.map(asAgenda),
  };
}

export async function upsertPartner(workspace: string, partner: Partner): Promise<Partner> {
  const stage: Stage = isStage(partner.stage) ? partner.stage : "En conversación";
  await sql(
    `insert into partners (id, workspace, name, contact, email, phone, location, tier, stage, notes, next_step, meet_url, updated_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12, now())
     on conflict (id) do update set
       name = excluded.name,
       contact = excluded.contact,
       email = excluded.email,
       phone = excluded.phone,
       location = excluded.location,
       tier = excluded.tier,
       stage = excluded.stage,
       notes = excluded.notes,
       next_step = excluded.next_step,
       meet_url = excluded.meet_url,
       updated_at = now()`,
    [
      partner.id,
      workspace,
      partner.name,
      partner.contact,
      partner.email,
      partner.phone,
      partner.location,
      partner.tier,
      stage,
      partner.notes,
      partner.nextStep,
      partner.meetUrl,
    ],
  );
  return { ...partner, stage };
}

export async function importPartners(workspace: string, incoming: Partner[]): Promise<number> {
  let count = 0;
  for (const partner of incoming) {
    if (!partner.name.trim()) continue;
    const id = partner.id || slug(partner.name) + "-" + Math.random().toString(36).slice(2, 8);
    await upsertPartner(workspace, { ...partner, id: id.startsWith(workspace + ":") ? id : workspace + ":" + id.replace(/^prod:|^preview:/, "") });
    count += 1;
  }
  return count;
}

export async function saveProposal(workspace: string, draft: ProposalDraft): Promise<SavedProposal> {
  const id = workspace + ":prop-" + Date.now().toString(36);
  await sql(
    `insert into proposals (id, workspace, partner_id, partner_name, title, payload)
     values ($1,$2,$3,$4,$5,$6::jsonb)`,
    [id, workspace, draft.partnerId || null, draft.partnerName, draft.title, JSON.stringify(draft)],
  );
  return {
    id,
    partnerId: draft.partnerId || null,
    partnerName: draft.partnerName,
    title: draft.title,
    payload: draft,
    createdAt: new Date().toISOString(),
  };
}

export async function setAgendaDone(workspace: string, id: string, done: boolean): Promise<void> {
  await sql("update agenda_items set done = $1 where workspace = $2 and id = $3", [done, workspace, id]);
}

export function slug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

export function normalizeImportedPartner(raw: Record<string, unknown>, index: number): Partner | null {
  const name = str(raw.name ?? raw.nombre ?? raw.partner ?? raw.p ?? raw.empresa);
  if (!name) return null;
  const stageRaw = str(raw.stage ?? raw.etapa ?? raw.e ?? raw.estado);
  const stage = mapStage(stageRaw);
  return {
    id: str(raw.id) || slug(name) || "partner-" + index,
    name,
    contact: str(raw.contact ?? raw.contacto ?? raw.c),
    email: str(raw.email ?? raw.mail ?? raw.m),
    phone: str(raw.phone ?? raw.telefono ?? raw.whatsapp ?? raw.tel),
    location: str(raw.location ?? raw.ubicacion ?? raw.ciudad ?? raw.ci),
    tier: str(raw.tier ?? raw.nivel ?? raw.nv),
    stage,
    notes: str(raw.notes ?? raw.notas ?? raw.no ?? raw.nota),
    nextStep: str(raw.nextStep ?? raw.proximo ?? raw.pp ?? raw.proximo_paso),
    meetUrl: str(raw.meetUrl ?? raw.meet ?? raw.url),
  };
}

function mapStage(value: string): Stage {
  if (isStage(value)) return value;
  const v = value.toLowerCase();
  if (v.includes("reunion") || v.includes("reunión")) return "Reunión agendada";
  if (v.includes("propuesta")) return "Propuesta enviada";
  if (v.includes("mail 2") || v.includes("mail2")) return "Mail 2 programado (5-6 ene)";
  if (v.includes("whatsapp")) return "WhatsApp enero";
  if (v.includes("paus") || v.includes("futuro")) return "Pausado / Seguimiento futuro";
  return "En conversación";
}

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : value == null ? "" : String(value).trim();
}

export { STAGES };
