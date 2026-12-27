export const STAGES = [
  "Reunión agendada",
  "Propuesta enviada",
  "En conversación",
  "Mail 2 programado (5-6 ene)",
  "WhatsApp enero",
  "Pausado / Seguimiento futuro",
] as const;

export type Stage = (typeof STAGES)[number];

export type Partner = {
  id: string;
  name: string;
  contact: string;
  email: string;
  phone: string;
  location: string;
  tier: string;
  stage: Stage;
  notes: string;
  nextStep: string;
  meetUrl: string;
};

export type CatalogProject = {
  id: string;
  nombre: string;
  descripcion: string;
  beneficio: string;
  horasBase: number;
  alertaIa?: boolean;
};

export type ProposalItem = {
  id: string;
  nombre: string;
  descripcion: string;
  horas: number;
};

export type ProposalDraft = {
  partnerId: string;
  partnerName: string;
  contactName: string;
  title: string;
  listRate: number;
  customRate: number;
  showPrices: boolean;
  showListRate: boolean;
  validezDias: number;
  items: ProposalItem[];
};

export type SavedProposal = {
  id: string;
  partnerId: string | null;
  partnerName: string;
  title: string;
  payload: ProposalDraft;
  createdAt: string;
};

export type AgendaItem = {
  id: string;
  title: string;
  whenLabel: string;
  detail: string;
  done: boolean;
  sortOrder: number;
};

export type WorkspaceSnapshot = {
  partners: Partner[];
  proposals: SavedProposal[];
  agenda: AgendaItem[];
};
