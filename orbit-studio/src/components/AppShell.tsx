"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "CRM Partners" },
  { href: "/propuestas", label: "Estudio de propuestas" },
  { href: "/roi", label: "Simulador ROI" },
  { href: "/agenda", label: "Agenda enero 2027" },
  { href: "/recursos", label: "Centro de recursos" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="app-shell">
      <aside className="sidebar no-print">
        <div>
          <div className="brand-kicker">Orbit</div>
          <h1 className="brand-title">Studio</h1>
        </div>
        <nav>
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={"nav-link" + (pathname === link.href ? " active" : "")}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
