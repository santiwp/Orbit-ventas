"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import type { AgendaItem, WorkspaceSnapshot } from "@/lib/types";

export default function AgendaPage() {
  const [items, setItems] = useState<AgendaItem[]>([]);
  const [error, setError] = useState("");

  async function reload() {
    const data = await api<WorkspaceSnapshot>("/api/workspace");
    setItems(data.agenda);
  }

  useEffect(() => {
    reload().catch(() => setError("No se pudo cargar la agenda"));
  }, []);

  async function toggle(item: AgendaItem) {
    await api("/api/agenda", { method: "PATCH", body: JSON.stringify({ id: item.id, done: !item.done }) });
    await reload();
  }

  return (
    <div>
      <h2 className="page-title">Agenda enero 2027</h2>
      <p className="page-sub">Acciones del 4 al 15 de enero, con tilde persistente.</p>
      {error ? <p>{error}</p> : null}
      <div className="card">
        {items.map((item) => (
          <label className="timeline-item" key={item.id}>
            <input type="checkbox" checked={item.done} onChange={() => toggle(item).catch(() => setError("No se pudo guardar el tilde"))} />
            <div>
              <strong>{item.title}</strong>
              <div>{item.whenLabel}</div>
              <div>{item.detail}</div>
            </div>
          </label>
        ))}
      </div>
    </div>
  );
}
