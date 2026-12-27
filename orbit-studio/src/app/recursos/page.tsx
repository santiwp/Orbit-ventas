const PAGINAS = [
  {
    title: "Orbit Studio publicado",
    detail: "App comercial en vivo para CRM, propuestas, agenda y recursos.",
    href: "https://orbit-studio.apps.grok.bot",
  },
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

const DRIVE = [
  {
    title: "Carpeta principal Orbit-Ventas",
    detail: "27 archivos, incluye README. Privada de santiwp@gmail.com.",
    href: "https://drive.google.com/drive/folders/1WuUKJ8KatKTeDPnbjWExDn1hXKx71fNI",
  },
  {
    title: "Videos",
    detail: "Institucional y 4 verticales de WhatsApp.",
    href: "https://drive.google.com/drive/folders/1JhpxbmqFojuPoVecGboj4aI56umXFM5s",
  },
  {
    title: "Presentaciones",
    detail: "Partners 2027 v3 y Payroll Grexus v3, en PPTX y PDF.",
    href: "https://drive.google.com/drive/folders/1RxeCEcFcTtDUsAFz7BaWlDXkLBhi9H2I",
  },
  {
    title: "Propuestas",
    detail: "PDF y video de EA Consultoría, más la carpeta del generador.",
    href: "https://drive.google.com/drive/folders/1pabGiJSx9yPAVD64_fdBAacPEoe_34zT",
  },
  {
    title: "Generador de Propuestas",
    detail: "Script Python, catálogo y ejemplo.",
    href: "https://drive.google.com/drive/folders/1DkSQKdGOliAWVeELx75A2ZyACymtt4DA",
  },
  {
    title: "CRM",
    detail: "Archivos JSON master y de campañas.",
    href: "https://drive.google.com/drive/folders/1nc8GXIPqtFTdUQCfgNI9hDgCKX1nsruT",
  },
  {
    title: "Dossiers Enero 2027",
    detail: "Archivos MD y JSON de los dossiers.",
    href: "https://drive.google.com/drive/folders/1wt_oyP05Uli8Xw9Sq9t8zuS7aiZD-hVt",
  },
  {
    title: "Laboratorio Finnegans en Drive",
    detail: "Guías y mapa del repositorio.",
    href: "https://drive.google.com/drive/folders/1A7k_Oj1G_-0ec2bC4ykMNDcliXcLTLDe",
  },
  {
    title: "Marca",
    detail: "Logos de Orbit.",
    href: "https://drive.google.com/drive/folders/1TELbq5SNWAj6wuL1NNc-vR0m1Jx6Mhtj",
  },
];

function ResourceCards({
  items,
}: {
  items: { title: string; detail: string; href: string }[];
}) {
  return (
    <div className="resource-grid">
      {items.map((item) => (
        <a className="card" key={item.href} href={item.href} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>
          <h3 style={{ marginTop: 0 }}>{item.title}</h3>
          <p>{item.detail}</p>
          <span className="badge">Abrir</span>
        </a>
      ))}
    </div>
  );
}

export default function RecursosPage() {
  return (
    <div>
      <h2 className="page-title">Centro de recursos</h2>
      <p className="page-sub">Acceso rápido a Orbit Studio, las páginas interactivas, el Drive privado y el repositorio técnico.</p>

      <h3>App y páginas</h3>
      <ResourceCards items={PAGINAS} />

      <h3 style={{ marginTop: 28 }}>Google Drive privado</h3>
      <p className="page-sub">Carpetas privadas de santiwp@gmail.com. Solo abren con esa cuenta.</p>
      <ResourceCards items={DRIVE} />
    </div>
  );
}
