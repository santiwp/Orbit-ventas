"use client";

import { useEffect, useMemo, useState } from "react";
import { CATALOGO } from "@/lib/catalog";
import { api } from "@/lib/client";
import { fmtUsd, isIaSensitivePartner, sinDosPuntos } from "@/lib/copy";
import { proposalPlainText, proposalTotals } from "@/lib/proposal";
import { ROI_PREFILL_KEY, type RoiPrefill } from "@/lib/roi";
import type { Partner, ProposalDraft, ProposalItem, SavedProposal, WorkspaceSnapshot } from "@/lib/types";

export default function PropuestasPage() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [history, setHistory] = useState<SavedProposal[]>([]);
  const [partnerId, setPartnerId] = useState("");
  const [clientName, setClientName] = useState("");
  const [title, setTitle] = useState("Desarrollos a medida sobre Finnegans");
  const [extraItem, setExtraItem] = useState<ProposalItem | null>(null);
  const [listRate, setListRate] = useState(37);
  const [customRate, setCustomRate] = useState(34);
  const [showPrices, setShowPrices] = useState(true);
  const [showListRate, setShowListRate] = useState(true);
  const [validezDias, setValidezDias] = useState(15);
  const [selected, setSelected] = useState<Record<string, boolean>>({
    "cuenta-corriente-mail": true,
    "tablero-embebido-finnegans": true,
  });
  const [hours, setHours] = useState<Record<string, number>>(
    Object.fromEntries(CATALOGO.map((p) => [p.id, p.horasBase])),
  );
  const [message, setMessage] = useState("");

  async function reload() {
    const data = await api<WorkspaceSnapshot>("/api/workspace");
    setPartners(data.partners);
    setHistory(data.proposals);
    if (!partnerId && data.partners[0]) setPartnerId(data.partners[0].id);
  }

  useEffect(() => {
    reload()
      .then(() => {
        const raw = sessionStorage.getItem(ROI_PREFILL_KEY);
        if (!raw) return;
        sessionStorage.removeItem(ROI_PREFILL_KEY);
        const prefill = JSON.parse(raw) as RoiPrefill;
        setPartnerId(prefill.partnerId || "");
        if (prefill.clientName) setClientName(prefill.clientName);
        if (prefill.title) setTitle(prefill.title);
        if (prefill.rate) setCustomRate(prefill.rate);
        if (prefill.hours) {
          setSelected({});
          setExtraItem({
            id: "roi-desarrollo",
            nombre: "Desarrollo a medida sobre Finnegans",
            descripcion: "Desarrollo armado a partir del simulador de ahorro para esta conversación.",
            horas: prefill.hours,
          });
        }
        setMessage("Datos del simulador cargados en la propuesta");
      })
      .catch(() => setMessage("No se pudo cargar el estudio"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const partner = partners.find((p) => p.id === partnerId);
  const items: ProposalItem[] = [
    ...CATALOGO.filter((p) => selected[p.id]).map((p) => ({
      id: p.id,
      nombre: p.nombre,
      descripcion: p.descripcion,
      horas: hours[p.id] ?? p.horasBase,
    })),
    ...(extraItem ? [extraItem] : []),
  ];

  const draft: ProposalDraft = useMemo(
    () => ({
      partnerId,
      partnerName: clientName || partner?.name || "Partner",
      contactName: partner?.contact ?? "",
      title,
      listRate,
      customRate,
      showPrices,
      showListRate,
      validezDias,
      items,
    }),
    [partnerId, partner, clientName, title, listRate, customRate, showPrices, showListRate, validezDias, items],
  );
  const totals = useMemo(() => proposalTotals(draft), [draft]);
  const iaWarning = Boolean(selected["bot-pedidos-whatsapp-ia"] && partner && isIaSensitivePartner(partner.name));

  async function save() {
    await api("/api/proposals", { method: "POST", body: JSON.stringify(draft) });
    await reload();
    setMessage("Propuesta guardada en el historial");
  }

  return (
    <div>
      <div className="no-print">
        <h2 className="page-title">Estudio de propuestas</h2>
        <p className="page-sub">Armá el alcance, mirá la hoja A4 y exportá el PDF con un clic.</p>
      </div>

      <div className="proposal-layout">
        <div className="no-print">
          <div className="card" style={{ marginBottom: 12 }}>
            <div className="toolbar">
              <label className="field">
                <span>Partner</span>
                <select
                  value={partnerId}
                  onChange={(e) => {
                    setPartnerId(e.target.value);
                    const found = partners.find((p) => p.id === e.target.value);
                    if (found) setClientName(found.name);
                  }}
                >
                  {partners.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Título</span>
                <input value={title} onChange={(e) => setTitle(e.target.value)} />
              </label>
            </div>
            <div className="toolbar" style={{ marginTop: 10 }}>
              <label className="field">
                <span>Tarifa de lista USD por hora</span>
                <input type="number" value={listRate} onChange={(e) => setListRate(Number(e.target.value) || 0)} />
              </label>
              <label className="field">
                <span>Tarifa aplicada USD por hora</span>
                <input type="number" value={customRate} onChange={(e) => setCustomRate(Number(e.target.value) || 0)} />
              </label>
              <label className="field">
                <span>Validez en días</span>
                <input type="number" value={validezDias} onChange={(e) => setValidezDias(Number(e.target.value) || 15)} />
              </label>
            </div>
            <div className="toolbar" style={{ marginTop: 10 }}>
              <label>
                <input type="checkbox" checked={showPrices} onChange={(e) => setShowPrices(e.target.checked)} /> Mostrar precios
              </label>
              <label>
                <input type="checkbox" checked={showListRate} onChange={(e) => setShowListRate(e.target.checked)} /> Mostrar tarifa de lista tachada
              </label>
            </div>
          </div>

          {iaWarning ? (
            <div className="card" style={{ marginBottom: 12 }}>
              <span className="badge warn">Cuidado comercial</span>
              <p>Este partner tiene solución propia. No ofrezcas el bot de pedidos por WhatsApp con IA.</p>
            </div>
          ) : null}

          <div className="card">
            {CATALOGO.map((project) => (
              <div key={project.id} className="kanban-card">
                <label>
                  <input
                    type="checkbox"
                    checked={Boolean(selected[project.id])}
                    onChange={(e) => setSelected((prev) => ({ ...prev, [project.id]: e.target.checked }))}
                  />{" "}
                  <strong>{project.nombre}</strong>
                </label>
                <p>{project.descripcion}</p>
                {project.alertaIa ? <span className="badge warn">Revisar si el partner es Morgana o Valtx</span> : null}
                <label className="field" style={{ maxWidth: 160, marginTop: 8 }}>
                  <span>Horas estimadas</span>
                  <input
                    type="number"
                    value={hours[project.id] ?? project.horasBase}
                    onChange={(e) => setHours((prev) => ({ ...prev, [project.id]: Number(e.target.value) || 0 }))}
                  />
                </label>
              </div>
            ))}
            {extraItem ? (
              <div className="kanban-card">
                <strong>{extraItem.nombre}</strong>
                <p>{extraItem.descripcion}</p>
                <label className="field" style={{ maxWidth: 160, marginTop: 8 }}>
                  <span>Horas estimadas</span>
                  <input
                    type="number"
                    value={extraItem.horas}
                    onChange={(e) => setExtraItem({ ...extraItem, horas: Number(e.target.value) || 0 })}
                  />
                </label>
              </div>
            ) : null}
            <div className="toolbar" style={{ marginTop: 12 }}>
              <button className="btn mint" onClick={() => window.print()}>
                Exportar PDF A4
              </button>
              <button className="btn" onClick={() => save().catch(() => setMessage("No se pudo guardar"))}>
                Guardar en historial
              </button>
            </div>
            {message ? <p>{message}</p> : null}
          </div>

          <div className="card" style={{ marginTop: 12 }}>
            <h3>Historial</h3>
            {history.length === 0 ? <p>Todavía no hay propuestas guardadas.</p> : null}
            {history.map((item) => (
              <div key={item.id} className="kanban-card">
                <strong>{item.partnerName}</strong>
                <div>{item.title}</div>
                <div>
                  {item.payload.showPrices
                    ? "USD " + item.payload.customRate + " por hora"
                    : "Sin precios visibles"}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="preview-pane">
          <ProposalSheet draft={draft} totals={totals} />
        </div>
      </div>
    </div>
  );
}

function ProposalSheet({
  draft,
  totals,
}: {
  draft: ProposalDraft;
  totals: { horas: number; lista: number; aplicado: number; ahorro: number };
}) {
  const partner = sinDosPuntos(draft.partnerName);
  const contacto = sinDosPuntos(draft.contactName || "el equipo");
  const titulo = sinDosPuntos(draft.title);
  return (
    <article className="a4">
      <p style={{ color: "#34d399", letterSpacing: "0.14em", textTransform: "uppercase", fontSize: 12 }}>Orbit</p>
      <h1 style={{ marginTop: 0 }}>Propuesta para {partner}</h1>
      <p>{titulo}</p>
      <p>
        Hola {contacto}, te compartimos el alcance de los desarrollos a medida sobre Finnegans para trabajar en marca
        blanca.
      </p>
      <h2>Alcance incluido</h2>
      <ul>
        {draft.items.map((item) => (
          <li key={item.id} style={{ marginBottom: 10 }}>
            <strong>{sinDosPuntos(item.nombre)}</strong>
            <div>{sinDosPuntos(item.descripcion)}</div>
          </li>
        ))}
      </ul>
      <h2>Inversión</h2>
      {draft.showPrices ? (
        <p>
          {draft.showListRate && draft.listRate > draft.customRate ? (
            <span className="strike">USD {draft.listRate} por hora</span>
          ) : null}
          <strong>USD {draft.customRate} por hora</strong>
          <br />
          Total estimado {fmtUsd(totals.aplicado)}
        </p>
      ) : (
        <p>Los valores se confirman después del relevamiento inicial.</p>
      )}
      <h2>Incluye</h2>
      <ul>
        <li>Implementación en el espacio de trabajo del cliente</li>
        <li>Documentación de uso</li>
      </ul>
      <p>Las horas y el importe final se confirman luego del relevamiento inicial. Propuesta válida por {draft.validezDias} días.</p>
      <p>Santi, de Orbit</p>
      <pre className="print-only" style={{ display: "none" }}>
        {proposalPlainText(draft)}
      </pre>
    </article>
  );
}
