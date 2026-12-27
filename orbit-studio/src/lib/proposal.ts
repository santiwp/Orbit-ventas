import { sinDosPuntos, fmtUsd } from "./copy";
import type { ProposalDraft } from "./types";

export function proposalTotals(draft: ProposalDraft) {
  const horas = draft.items.reduce((acc, item) => acc + Math.max(0, item.horas), 0);
  const lista = horas * Math.max(0, draft.listRate);
  const aplicado = horas * Math.max(0, draft.customRate);
  return { horas, lista, aplicado, ahorro: Math.max(0, lista - aplicado) };
}

export function proposalPlainText(draft: ProposalDraft): string {
  const totals = proposalTotals(draft);
  const partner = sinDosPuntos(draft.partnerName || "Partner");
  const contacto = sinDosPuntos(draft.contactName || "el equipo");
  const titulo = sinDosPuntos(draft.title || "Desarrollos a medida sobre Finnegans");
  const items = draft.items
    .map((item) => "- " + sinDosPuntos(item.nombre) + " — " + sinDosPuntos(item.descripcion))
    .join("\n");
  const precio = draft.showPrices
    ? draft.showListRate && draft.listRate > draft.customRate
      ? "Inversión estimada " +
        fmtUsd(totals.aplicado) +
        ". Tarifa preferencial USD " +
        draft.customRate +
        " por hora, frente a tarifa de lista USD " +
        draft.listRate +
        " por hora."
      : "Inversión estimada " + fmtUsd(totals.aplicado) + ". Tarifa USD " + draft.customRate + " por hora."
    : "Los valores se confirman después del relevamiento inicial.";
  return [
    "Propuesta Orbit para " + partner + " — " + titulo,
    "",
    "Hola " + contacto + ", te paso el alcance de los desarrollos a medida sobre Finnegans para trabajar en marca blanca.",
    "",
    "Alcance incluido",
    items || "- Sin módulos seleccionados todavía.",
    "",
    precio,
    "Incluye implementación en el espacio de trabajo del cliente y documentación de uso.",
    "Las horas y el importe final se confirman luego del relevamiento inicial. Propuesta válida por " +
      draft.validezDias +
      " días.",
    "",
    "Santi, de Orbit",
  ]
    .join("\n")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/:/g, " —");
}
