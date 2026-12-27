"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client";
import { fmtUsd } from "@/lib/copy";
import {
  ROI_PREFILL_KEY,
  calcRoi,
  fmtMeses,
  fmtVeces,
  roiWhatsappSummary,
  type RoiPrefill,
} from "@/lib/roi";
import type { Partner, WorkspaceSnapshot } from "@/lib/types";

export default function RoiPage() {
  const router = useRouter();
  const [partners, setPartners] = useState<Partner[]>([]);
  const [partnerId, setPartnerId] = useState("");
  const [clientName, setClientName] = useState("Carga manual de remitos y cuentas corrientes");
  const [horasMes, setHorasMes] = useState(40);
  const [personas, setPersonas] = useState(2);
  const [costoHora, setCostoHora] = useState(18);
  const [horasDesarrollo, setHorasDesarrollo] = useState(30);
  const [tarifaOrbit, setTarifaOrbit] = useState(34);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api<WorkspaceSnapshot>("/api/workspace")
      .then((data) => setPartners(data.partners))
      .catch(() => setError("No se pudieron cargar los partners"));
  }, []);

  const partner = partners.find((p) => p.id === partnerId);
  const displayName = partner?.name || clientName || "el cliente";
  const inputs = {
    clientName: displayName,
    horasMes,
    personas,
    costoHora,
    horasDesarrollo,
    tarifaOrbit,
  };
  const result = useMemo(() => calcRoi(inputs), [displayName, horasMes, personas, costoHora, horasDesarrollo, tarifaOrbit]);
  const maxBar = Math.max(result.inversion, result.ahorroAnual, 1);

  function goToProposal() {
    const prefill: RoiPrefill = {
      partnerId,
      clientName: displayName,
      title: clientName && clientName !== partner?.name ? clientName : "Desarrollos a medida sobre Finnegans",
      hours: horasDesarrollo,
      rate: tarifaOrbit,
    };
    sessionStorage.setItem(ROI_PREFILL_KEY, JSON.stringify(prefill));
    router.push("/propuestas");
  }

  async function copySummary() {
    const text = roiWhatsappSummary(inputs, result);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("No se pudo copiar el resumen");
    }
  }

  return (
    <div>
      <h2 className="page-title">Simulador ROI</h2>
      <p className="page-sub">Calculá en vivo cuánto tiempo y plata recupera el cliente, y pasá directo a la propuesta.</p>
      {error ? <p>{error}</p> : null}

      <div className="roi-layout">
        <div className="card">
          <div className="toolbar">
            <label className="field">
              <span>Partner del CRM</span>
              <select
                value={partnerId}
                onChange={(e) => setPartnerId(e.target.value)}
              >
                <option value="">Sin partner del CRM</option>
                {partners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Cliente o tarea</span>
              <input
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Carga manual de remitos y cuentas corrientes"
              />
            </label>
          </div>

          <label className="field" style={{ marginTop: 14 }}>
            <span>Horas manuales perdidas por mes</span>
            <div className="slider-row">
              <input
                type="range"
                min={0}
                max={200}
                value={horasMes}
                onChange={(e) => setHorasMes(Number(e.target.value) || 0)}
              />
              <input
                type="number"
                min={0}
                value={horasMes}
                onChange={(e) => setHorasMes(Number(e.target.value) || 0)}
              />
            </div>
          </label>

          <div className="toolbar" style={{ marginTop: 14 }}>
            <label className="field">
              <span>Cantidad de personas en la tarea</span>
              <input type="number" min={0} value={personas} onChange={(e) => setPersonas(Number(e.target.value) || 0)} />
            </label>
            <label className="field">
              <span>Costo hora estimado del equipo en USD</span>
              <input type="number" min={0} value={costoHora} onChange={(e) => setCostoHora(Number(e.target.value) || 0)} />
            </label>
          </div>

          <div className="toolbar" style={{ marginTop: 14 }}>
            <label className="field">
              <span>Horas estimadas del desarrollo Orbit</span>
              <input
                type="number"
                min={0}
                value={horasDesarrollo}
                onChange={(e) => setHorasDesarrollo(Number(e.target.value) || 0)}
              />
            </label>
            <label className="field">
              <span>Tarifa Orbit en USD por hora</span>
              <input type="number" min={0} value={tarifaOrbit} onChange={(e) => setTarifaOrbit(Number(e.target.value) || 0)} />
            </label>
          </div>

          <div className="toolbar" style={{ marginTop: 16 }}>
            <button className="btn mint" onClick={goToProposal}>
              Pasar al Estudio de Propuestas
            </button>
            <button className="btn" onClick={() => copySummary()}>
              {copied ? "Resumen copiado" : "Copiar resumen para WhatsApp"}
            </button>
          </div>
        </div>

        <div>
          <div className="metrics roi-metrics">
            <div className="card metric">
              <span>Ahorro mensual estimado</span>
              <strong>{fmtUsd(result.ahorroMensual)}</strong>
            </div>
            <div className="card metric">
              <span>Ahorro anual estimado</span>
              <strong>{fmtUsd(result.ahorroAnual)}</strong>
            </div>
            <div className="card metric">
              <span>Inversión estimada del desarrollo</span>
              <strong>{fmtUsd(result.inversion)}</strong>
            </div>
            <div className="card metric">
              <span>Tiempo de recupero</span>
              <strong>{fmtMeses(result.recuperoMeses)}</strong>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 12 }}>
            <span>Retorno a 12 meses</span>
            <strong className="roi-return">{fmtVeces(result.retornoVeces)}</strong>
            <p>Ganancia neta {fmtUsd(result.gananciaNeta)}</p>
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>Inversión frente al ahorro a 12 meses</h3>
            <div className="bar-row">
              <span>Inversión</span>
              <div className="bar-track">
                <div className="bar-fill navy" style={{ width: (result.inversion / maxBar) * 100 + "%" }} />
              </div>
              <strong>{fmtUsd(result.inversion)}</strong>
            </div>
            <div className="bar-row">
              <span>Ahorro a 12 meses</span>
              <div className="bar-track">
                <div className="bar-fill mint" style={{ width: (result.ahorroAnual / maxBar) * 100 + "%" }} />
              </div>
              <strong>{fmtUsd(result.ahorroAnual)}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
