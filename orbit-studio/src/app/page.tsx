"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/client";
import { STAGES, type Partner, type Stage, type WorkspaceSnapshot } from "@/lib/types";

const emptyPartner: Partner = {
  id: "",
  name: "",
  contact: "",
  email: "",
  phone: "",
  location: "",
  tier: "",
  stage: "En conversación",
  notes: "",
  nextStep: "",
  meetUrl: "",
};

export default function CrmPage() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState<string>("Todas");
  const [view, setView] = useState<"tabla" | "kanban">("tabla");
  const [editing, setEditing] = useState<Partner | null>(null);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function reload() {
    const data = await api<WorkspaceSnapshot>("/api/workspace");
    setPartners(data.partners);
    setLoading(false);
  }

  useEffect(() => {
    reload().catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "No se pudo cargar el CRM");
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setEditing(null);
        setCreating(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return partners.filter((p) => {
      if (stage !== "Todas" && p.stage !== stage) return false;
      if (!q) return true;
      return [p.name, p.contact, p.email, p.phone, p.location, p.tier, p.notes, p.nextStep]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [partners, query, stage]);

  async function savePartner(partner: Partner) {
    if (partner.id) {
      await api("/api/partners/" + encodeURIComponent(partner.id), {
        method: "PATCH",
        body: JSON.stringify(partner),
      });
    } else {
      await api("/api/partners", { method: "POST", body: JSON.stringify(partner) });
    }
    setEditing(null);
    setCreating(false);
    await reload();
    setMessage("Partner guardado");
  }

  async function onImport(file: File) {
    const text = await file.text();
    const json = JSON.parse(text) as unknown;
    const result = await api<{ imported: number }>("/api/import", {
      method: "POST",
      body: JSON.stringify(json),
    });
    await reload();
    setMessage("Se importaron " + result.imported + " partners");
  }

  return (
    <div>
      <h2 className="page-title">CRM Partners</h2>
      <p className="page-sub">Pipeline de partners Finnegans, con búsqueda, filtros y vista Kanban.</p>

      {loading ? <p>Cargando partners…</p> : null}

      <div className="metrics">
        <div className="card metric">
          <span>Partners</span>
          <strong>{loading ? "—" : partners.length}</strong>
        </div>
        <div className="card metric">
          <span>Reuniones agendadas</span>
          <strong>{loading ? "—" : partners.filter((p) => p.stage === "Reunión agendada").length}</strong>
        </div>
        <div className="card metric">
          <span>En conversación</span>
          <strong>{loading ? "—" : partners.filter((p) => p.stage === "En conversación").length}</strong>
        </div>
        <div className="card metric">
          <span>WhatsApp enero</span>
          <strong>{loading ? "—" : partners.filter((p) => p.stage === "WhatsApp enero").length}</strong>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="toolbar">
          <label className="field">
            <span>Buscar</span>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Partner, contacto, ciudad o nota" />
          </label>
          <label className="field">
            <span>Etapa</span>
            <select value={stage} onChange={(e) => setStage(e.target.value)}>
              <option>Todas</option>
              {STAGES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <button className="btn ghost" onClick={() => setView(view === "tabla" ? "kanban" : "tabla")}>
            {view === "tabla" ? "Ver Kanban" : "Ver tabla"}
          </button>
          <button className="btn mint" onClick={() => { setCreating(true); setEditing({ ...emptyPartner }); }}>
            Agregar partner
          </button>
          <label className="btn ghost" style={{ cursor: "pointer" }}>
            Importar JSON
            <input
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImport(file).catch((err: unknown) => setError(err instanceof Error ? err.message : "No se pudo importar"));
                e.target.value = "";
              }}
            />
          </label>
          <a className="btn ghost" href="/api/export">
            Exportar JSON
          </a>
        </div>
        {message ? <p>{message}</p> : null}
        {error ? <p>{error}</p> : null}
      </div>

      {view === "tabla" ? (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Partner</th>
                <th>Contacto</th>
                <th>Etapa</th>
                <th>Próximo paso</th>
                <th>Notas</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.name}</strong>
                    <div>{p.location}</div>
                    <div>{p.tier}</div>
                  </td>
                  <td>
                    <div>{p.contact}</div>
                    <div>{p.email}</div>
                    <div>{p.phone}</div>
                  </td>
                  <td>
                    <span className="badge">{p.stage}</span>
                  </td>
                  <td>{p.nextStep}</td>
                  <td>{p.notes}</td>
                  <td>
                    <button className="btn ghost" onClick={() => setEditing(p)}>
                      Editar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="kanban">
          {STAGES.map((s) => (
            <div className="card kanban-col" key={s}>
              <h3>
                {s} · {filtered.filter((p) => p.stage === s).length}
              </h3>
              {filtered
                .filter((p) => p.stage === s)
                .map((p) => (
                  <div className="kanban-card" key={p.id}>
                    <strong>{p.name}</strong>
                    <div>{p.contact}</div>
                    <div>{p.nextStep}</div>
                    <button className="btn ghost" style={{ marginTop: 8 }} onClick={() => setEditing(p)}>
                      Editar
                    </button>
                  </div>
                ))}
            </div>
          ))}
        </div>
      )}

      {editing ? (
        <div className="modal-backdrop" onClick={() => { setEditing(null); setCreating(false); }}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <PartnerEditor
              partner={editing}
              creating={creating}
              onClose={() => {
                setEditing(null);
                setCreating(false);
              }}
              onSave={savePartner}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function PartnerEditor({
  partner,
  creating,
  onClose,
  onSave,
}: {
  partner: Partner;
  creating: boolean;
  onClose: () => void;
  onSave: (partner: Partner) => Promise<void>;
}) {
  const [form, setForm] = useState(partner);
  const [saving, setSaving] = useState(false);

  function set<K extends keyof Partner>(key: K, value: Partner[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="card" style={{ marginTop: 16 }}>
      <h3>{creating ? "Nuevo partner" : "Editar partner"}</h3>
      <div className="toolbar">
        <label className="field">
          <span>Empresa</span>
          <input value={form.name} onChange={(e) => set("name", e.target.value)} />
        </label>
        <label className="field">
          <span>Contacto</span>
          <input value={form.contact} onChange={(e) => set("contact", e.target.value)} />
        </label>
        <label className="field">
          <span>Mail</span>
          <input value={form.email} onChange={(e) => set("email", e.target.value)} />
        </label>
        <label className="field">
          <span>Teléfono</span>
          <input value={form.phone} onChange={(e) => set("phone", e.target.value)} />
        </label>
      </div>
      <div className="toolbar" style={{ marginTop: 10 }}>
        <label className="field">
          <span>Ubicación</span>
          <input value={form.location} onChange={(e) => set("location", e.target.value)} />
        </label>
        <label className="field">
          <span>Nivel o dato clave</span>
          <input value={form.tier} onChange={(e) => set("tier", e.target.value)} />
        </label>
        <label className="field">
          <span>Etapa</span>
          <select value={form.stage} onChange={(e) => set("stage", e.target.value as Stage)}>
            {STAGES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Link de Meet</span>
          <input value={form.meetUrl} onChange={(e) => set("meetUrl", e.target.value)} />
        </label>
      </div>
      <div className="toolbar" style={{ marginTop: 10 }}>
        <label className="field">
          <span>Próximo paso</span>
          <input value={form.nextStep} onChange={(e) => set("nextStep", e.target.value)} />
        </label>
      </div>
      <label className="field" style={{ marginTop: 10 }}>
        <span>Notas</span>
        <textarea rows={3} value={form.notes} onChange={(e) => set("notes", e.target.value)} />
      </label>
      <div className="toolbar" style={{ marginTop: 12 }}>
        <button
          className="btn mint"
          disabled={saving}
          onClick={async () => {
            setSaving(true);
            try {
              await onSave(form);
            } finally {
              setSaving(false);
            }
          }}
        >
          Guardar
        </button>
        <button className="btn ghost" onClick={onClose}>
          Cerrar
        </button>
      </div>
    </div>
  );
}
