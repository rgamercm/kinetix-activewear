import Link from "next/link";
import { Zap, ShieldCheck, Layers, Database } from "lucide-react";

export function Footer() {
  return (
    <footer className="no-print bg-[#0B0F19] text-slate-400 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-white">
            <div className="w-8 h-8 rounded-lg bg-[#C3F53C] text-[#0B0F19] flex items-center justify-center">
              <Zap className="w-4 h-4 fill-current" />
            </div>
            <span className="font-extrabold tracking-tight text-lg">
              KINETIX ACTIVEWEAR
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            Ropa deportiva técnica de alto rendimiento, diseño anatómico y
            membresía Club Kinetix VIP. Venta directa D2C con persistencia
            PostgreSQL en tiempo real.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
            Tienda
          </h3>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/#catalogo" className="hover:text-[#C3F53C]">
                Catálogo completo
              </Link>
            </li>
            <li>
              <Link href="/vip" className="hover:text-[#C3F53C]">
                Club Kinetix VIP (15% OFF)
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="hover:text-[#C3F53C]">
                Pasarela de Pagos
              </Link>
            </li>
            <li>
              <Link href="/perfil" className="hover:text-[#C3F53C]">
                Seguimiento de Pedidos
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
            Cuentas Demo (Evaluación)
          </h3>
          <div className="space-y-2 text-xs font-mono bg-slate-900/70 p-3 rounded-xl border border-slate-800">
            <p className="text-slate-300">
              <span className="text-[#C3F53C]">VIP:</span> cliente@kinetix.fit
              <br />
              Clave: <span className="text-white">Kinetix2026!</span>
            </p>
            <p className="text-slate-300 pt-1 border-t border-slate-800">
              <span className="text-emerald-400">Admin:</span> admin@kinetix.fit
              <br />
              Clave: <span className="text-white">AdminKinetix2026!</span>
            </p>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
            Proyecto Académico SI
          </h3>
          <ul className="space-y-2 text-xs">
            <li className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#C3F53C]" />
              Metodología: Scrum (Ágil) vs. Waterfall
            </li>
            <li className="flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-[#C3F53C]" />
              Base de Datos PostgreSQL (13 Tablas 3FN)
            </li>
            <li className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C3F53C]" />
              Autor: Roger García (@rgamercm)
            </li>
            <li className="pt-1 flex flex-col gap-1.5">
              <Link
                href="/ingenieria"
                className="inline-flex items-center gap-1.5 text-[#C3F53C] font-semibold hover:underline"
              >
                Abrir Documentación e Ingeniería →
              </Link>
              <a
                href="/api/ingenieria/pdf"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-slate-300 font-semibold hover:text-[#C3F53C] hover:underline"
              >
                Ver / Descargar Informe PDF Oficial →
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800/80 py-4 px-4 text-center text-[11px] text-slate-500">
        © 2026 Kinetix Activewear · Sistemas de Información II Corte (20%) ·
        Desarrollado bajo marco Scrum por Roger García
      </div>
    </footer>
  );
}
