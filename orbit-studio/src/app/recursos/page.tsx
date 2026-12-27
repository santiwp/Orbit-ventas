const RECURSOS = [
  {
    title: "CRM Orbit",
    detail: "Pipeline interactivo de partners Finnegans.",
    href: "https://cursor.com/canvas/store-be9b20c7-d686-4079-a0e1-8e5faf83d6c8/44d56830-4804-4a14-a1e3-06b03ae4d04a",
  },
  {
    title: "Dossiers enero 2027",
    detail: "Fichas comerciales y plan de ataque de enero.",
    href: "https://cursor.com/canvas/store-be9b20c7-d686-4079-a0e1-8e5faf83d6c8/bdaf173f-acb4-453f-baec-26c8f2550304",
  },
  {
    title: "Calculadora de propuestas",
    detail: "Armado de packs, tarifas y resumen comercial.",
    href: "https://cursor.com/canvas/store-be9b20c7-d686-4079-a0e1-8e5faf83d6c8/dacbb525-163d-40e6-89dd-799690c680bf",
  },
  {
    title: "Laboratorio Finnegans",
    detail: "Mapa de desarrollos reales y ruta práctica en demo.",
    href: "https://cursor.com/canvas/store-be9b20c7-d686-4079-a0e1-8e5faf83d6c8/27969076-4414-4b07-ba83-38cca0094bc7",
  },
  {
    title: "Partners vs Paula",
    detail: "Comparación de partners que respondieron con el caso Quiroga.",
    href: "https://cursor.com/canvas/store-be9b20c7-d686-4079-a0e1-8e5faf83d6c8/9f4460d3-ed0a-4b38-aea5-ebefca0cbc13",
  },
  {
    title: "Repositorio técnico matesar/finnegans",
    detail: "Proyectos e integraciones sobre Finnegans GO.",
    href: "https://github.com/matesar/finnegans",
  },
];

export default function RecursosPage() {
  return (
    <div>
      <h2 className="page-title">Centro de recursos</h2>
      <p className="page-sub">Acceso rápido a las páginas interactivas de Orbit y al repositorio técnico.</p>
      <div className="resource-grid">
        {RECURSOS.map((item) => (
          <a className="card" key={item.href} href={item.href} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>
            <h3 style={{ marginTop: 0 }}>{item.title}</h3>
            <p>{item.detail}</p>
            <span className="badge">Abrir</span>
          </a>
        ))}
      </div>
    </div>
  );
}
