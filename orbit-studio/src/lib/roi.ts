import { fmtUsd, sinDosPuntos } from "./copy";

export type RoiInputs = {
  clientName: string;
  horasMes: number;
  personas: number;
  costoHora: number;
  horasDesarrollo: number;
  tarifaOrbit: number;
};

export type RoiResult = {
  ahorroMensual: number;
  ahorroAnual: number;
  inversion: number;
  recuperoMeses: number | null;
  retornoVeces: number | null;
  gananciaNeta: number;
};

export function calcRoi(input: RoiInputs): RoiResult {
  const horasMes = Math.max(0, input.horasMes);
  const personas = Math.max(0, input.personas);
  const costoHora = Math.max(0, input.costoHora);
  const horasDesarrollo = Math.max(0, input.horasDesarrollo);
  const tarifaOrbit = Math.max(0, input.tarifaOrbit);
  const ahorroMensual = horasMes * personas * costoHora;
  const ahorroAnual = ahorroMensual * 12;
  const inversion = horasDesarrollo * tarifaOrbit;
  const recuperoMeses = ahorroMensual > 0 ? inversion / ahorroMensual : null;
  const retornoVeces = inversion > 0 ? ahorroAnual / inversion : null;
  return {
    ahorroMensual,
    ahorroAnual,
    inversion,
    recuperoMeses,
    retornoVeces,
    gananciaNeta: ahorroAnual - inversion,
  };
}

export function fmtMeses(value: number | null): string {
  if (value == null || !Number.isFinite(value)) return "Sin recupero";
  return value.toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " meses";
}

export function fmtVeces(value: number | null): string {
  if (value == null || !Number.isFinite(value)) return "Sin retorno";
  return value.toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " veces";
}

export function roiWhatsappSummary(input: RoiInputs, result: RoiResult): string {
  const cliente = sinDosPuntos(input.clientName || "el cliente");
  const line1 =
    "Para " +
    cliente +
    ", con " +
    input.horasMes +
    " horas por mes y " +
    input.personas +
    " personas, el ahorro estimado es " +
    fmtUsd(result.ahorroMensual) +
    " por mes y " +
    fmtUsd(result.ahorroAnual) +
    " al año.";
  const line2 =
    "El desarrollo Orbit sale " +
    fmtUsd(result.inversion) +
    " y se recupera en " +
    fmtMeses(result.recuperoMeses) +
    ".";
  const line3 =
    "A 12 meses el retorno es " +
    fmtVeces(result.retornoVeces) +
    ", con una ganancia neta de " +
    fmtUsd(result.gananciaNeta) +
    ".";
  return [line1, line2, line3].join("\n").replace(/:/g, " —");
}

export const ROI_PREFILL_KEY = "orbit-roi-prefill";

export type RoiPrefill = {
  partnerId: string;
  clientName: string;
  title: string;
  hours: number;
  rate: number;
};
