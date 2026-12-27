export function sinDosPuntos(value: string): string {
  return value.replace(/https?:\/\/[^\s)]+/g, (url) => url.replace(/:/g, "\u0000")).replace(/:/g, " —").replace(/\u0000/g, ":").replace(/\s+/g, " ").trim();
}

export function fmtUsd(n: number): string {
  return "USD " + Math.round(n).toLocaleString("es-AR");
}

export function isIaSensitivePartner(name: string): boolean {
  const n = name.toLowerCase();
  return n.includes("morgana") || n.includes("valtx");
}
