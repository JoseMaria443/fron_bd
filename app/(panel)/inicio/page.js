import Link from "next/link";
import { MODULOS } from "@/lib/modulos";
import { PageHead } from "@/components/ui";

export default function Inicio() {
  return (
    <>
      <PageHead title="Inicio" subtitle="Elige una sección. Verás solo lo que tu puesto permite." />
      <div className="grid">
        {MODULOS.map((m) => (
          <Link key={m.href} href={m.href} className="tile">
            <h2>{m.nombre}</h2>
            <p>{m.desc}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
