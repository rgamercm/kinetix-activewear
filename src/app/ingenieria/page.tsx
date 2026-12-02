"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpen,
  GitBranch,
  Database,
  Layers,
  CheckCircle2,
  ClipboardCheck,
  Copy,
} from "lucide-react";
import {
  DATA_DICTIONARY_TABLES,
  OFFICIAL_PROMPT,
  SCRUM_SPRINT_BACKLOG,
  VIABILITIES,
  type TableDef,
} from "@/lib/engineering-data";
import { useStore } from "@/components/StoreContext";

type EngineeringTab =
  | "pm"
  | "metodologia"
  | "scrum"
  | "datos"
  | "arquitectura";

export default function IngenieriaPage() {
  const { notify } = useStore();
  const [tab, setTab] = useState<EngineeringTab>("metodologia");
  const [selectedTable, setSelectedTable] = useState<TableDef>(
    DATA_DICTIONARY_TABLES[0]
  );
  const [health, setHealth] = useState<{
    engine: string;
    stats: {
      productos: number;
      variantes: number;
      categorias: number;
      pedidos: number;
    };
  } | null>(null);

  useEffect(() => {
    fetch("/api/health", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setHealth(d))
      .catch(() => {});
  }, []);

  const copyPrompt = async () => {
    await navigator.clipboard.writeText(OFFICIAL_PROMPT);
    notify("Prompt oficial copiado al portapapeles.");
  };

  const tabs: Array<{
    id: EngineeringTab;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: "metodologia", label: "Scrum vs. Waterfall", icon: <GitBranch className="w-4 h-4" /> },
    { id: "pm", label: "Prompt PM & Viabilidad", icon: <ClipboardCheck className="w-4 h-4" /> },
    { id: "scrum", label: "Backlog & Sprints", icon: <BookOpen className="w-4 h-4" /> },
    { id: "datos", label: "DER 3FN & Diccionario", icon: <Database className="w-4 h-4" /> },
    { id: "arquitectura", label: "Arquitectura 3 Capas", icon: <Layers className="w-4 h-4" /> },
  ];

  const groupColors: Record<TableDef["group"], string> = {
    identidad: "#0F172A",
    catalogo: "#15803D",
    transacciones: "#1D4ED8",
    fidelizacion: "#B45309",
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Academic Header */}
      <div className="rounded-3xl bg-[#0B0F19] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-[#C3F53C]">
            Sistemas de Información (2026-2 C) · II Corte (20%) · Roger García (@rgamercm)
          </p>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Ingeniería del Proyecto — Kinetix Activewear
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-3xl">
            Documentación viva integrada de la metodología{" "}
            <strong>Scrum (Ágil)</strong> frente a <strong>Waterfall</strong>,
            Especificación de Requerimientos, Modelo de Base de Datos en 3FN
            (13 tablas PostgreSQL) y Arquitectura Multicapa.
          </p>
        </div>

        {health && (
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-700 text-xs space-y-1 shrink-0">
            <p className="text-[#C3F53C] font-extrabold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#C3F53C]" />
              Motor Activo: {health.engine}
            </p>
            <p className="text-slate-300">
              {health.stats?.productos} productos · {health.stats?.variantes}{" "}
              variantes SKU · {health.stats?.pedidos} órdenes
            </p>
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-2 transition-all cursor-pointer ${
                active
                  ? "bg-[#0B0F19] text-[#C3F53C] shadow-md"
                  : "bg-white border border-slate-200 text-slate-700 hover:border-slate-400"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: SCRUM VS WATERFALL */}
      {tab === "metodologia" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Scrum Card */}
            <div className="bg-white rounded-3xl border-2 border-[#0B0F19] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-slate-950">
                  Metodología Seleccionada: SCRUM (Ágil)
                </h2>
                <span className="px-3 py-1 rounded-full bg-[#C3F53C] text-[#0B0F19] text-xs font-black">
                  ELEGIDA
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Marco de trabajo iterativo e incremental dentro del paradigma
                Ágil. Divide el desarrollo de Kinetix Activewear en{" "}
                <strong>3 Sprints</strong> con entregas funcionales verificadas en
                cada ciclo: <em>Plan → Design → Develop → Test → Deploy → Review</em>.
              </p>
              <div className="p-4 rounded-2xl bg-slate-950 text-white text-xs space-y-2">
                <p className="font-bold text-[#C3F53C]">
                  Ciclo Iterativo Aplicado (Sprints 1–3)
                </p>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  {[
                    "Product Backlog",
                    "→",
                    "Sprint Planning",
                    "→",
                    "Design/Dev/Test",
                    "→",
                    "Sprint Review",
                    "→",
                    "Incremento en Producción",
                  ].map((step, i) => (
                    <span
                      key={i}
                      className={
                        step === "→"
                          ? "text-[#C3F53C]"
                          : "px-2 py-1 rounded bg-slate-800"
                      }
                    >
                      {step}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Waterfall Card */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-slate-950">
                  Modelo Tradicional: WATERFALL (Cascada)
                </h2>
                <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold">
                  CONTRASTADA
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Enfoque estructurado y lineal donde cada etapa debe cerrarse por
                completo antes de pasar a la siguiente:{" "}
                <em>
                  Requirement Analysis → Design → Develop → Testing → Maintenance
                </em>
                . No genera versión funcional usable hasta las últimas semanas.
              </p>
              <div className="p-4 rounded-2xl bg-slate-100 text-slate-800 text-xs space-y-1.5">
                <p className="font-bold">¿Cuándo conviene usar Waterfall?</p>
                <p className="text-slate-600">
                  Cuando los requisitos son 100% estables desde el día 1, existe
                  regulación contractual rígida (software aeronáutico, médico o
                  bancario clásico) o el costo de cambiar en etapas finales es
                  prohibitivo (Berzal, pág. 27).
                </p>
              </div>
            </div>
          </div>

          {/* Comparison Matrix */}
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h3 className="font-black text-slate-950 text-base">
                Matriz Comparativa Técnica (Scrum vs. Waterfall en E-Commerce)
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-700 text-left">
                  <tr>
                    <th className="p-3.5 font-bold">Criterio</th>
                    <th className="p-3.5 font-bold">Scrum (Ágil) — Aplicado</th>
                    <th className="p-3.5 font-bold">Waterfall (Cascada)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="p-3.5 font-bold">Entrega de valor</td>
                    <td className="p-3.5 text-emerald-700 font-semibold">
                      Incremental por Sprint (Catálogo → Pagos → Admin)
                    </td>
                    <td className="p-3.5 text-slate-600">
                      Única entrega al finalizar todas las fases
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold">Flexibilidad al cambio</td>
                    <td className="p-3.5 text-emerald-700 font-semibold">
                      Alta: admite ajustar UX, pasarela de pago o variantes SKU
                    </td>
                    <td className="p-3.5 text-slate-600">
                      Baja: requiere reabrir análisis y diseño completo
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold">Mitigación de riesgos</td>
                    <td className="p-3.5 text-emerald-700 font-semibold">
                      Validación continua de BD PostgreSQL y transacciones desde el Sprint 1
                    </td>
                    <td className="p-3.5 text-slate-600">
                      Riesgos de integración aparecen tarde en Testing
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold">Feedback del usuario</td>
                    <td className="p-3.5 text-emerald-700 font-semibold">
                      En cada Sprint Review con prototipo real navegable
                    </td>
                    <td className="p-3.5 text-slate-600">
                      Solo al inicio (ERS) y al final (Aceptación)
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PROMPT PM & VIABILITY */}
      {tab === "pm" && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-black text-slate-950">
                Prompt Oficial Completado (Product Manager)
              </h2>
              <button
                type="button"
                onClick={copyPrompt}
                className="px-3.5 py-2 rounded-xl bg-[#0B0F19] text-[#C3F53C] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Copiar Prompt
              </button>
            </div>
            <p className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 leading-relaxed font-mono">
              {OFFICIAL_PROMPT}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {VIABILITIES.map((v) => (
              <div
                key={v.title}
                className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-slate-950 text-sm">
                    {v.title}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                    {v.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {v.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SCRUM BACKLOG */}
      {tab === "scrum" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {SCRUM_SPRINT_BACKLOG.map((sp) => (
            <div
              key={sp.sprint}
              className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4"
            >
              <div className="border-b border-slate-100 pb-3">
                <span className="px-2.5 py-1 rounded-full bg-[#0B0F19] text-[#C3F53C] text-xs font-extrabold">
                  {sp.sprint}
                </span>
                <h2 className="font-black text-slate-950 text-base mt-2">
                  {sp.goal}
                </h2>
              </div>
              <div className="space-y-3">
                {sp.items.map((hu) => (
                  <div
                    key={hu.id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono font-bold text-slate-950">
                        {hu.id} · {hu.pts} pts
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {hu.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 font-medium">
                      {hu.title}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: DER & DATA DICTIONARY */}
      {tab === "datos" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive SVG Diagram */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-black text-slate-950">
                  Diagrama Entidad-Relación (3FN — 13 Tablas)
                </h2>
                <p className="text-xs text-slate-500">
                  Haz clic en cualquier entidad para inspeccionar su Diccionario
                  de Datos
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-[10px] font-bold">
                <span className="px-2 py-0.5 rounded bg-slate-900 text-white">
                  Identidad
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-700 text-white">
                  Catálogo
                </span>
                <span className="px-2 py-0.5 rounded bg-blue-700 text-white">
                  Transacciones
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-700 text-white">
                  Fidelización
                </span>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-100 rounded-2xl bg-slate-50 p-2">
              <svg viewBox="0 0 1000 500" className="w-full min-w-[660px] h-auto">
                {/* Relationship Connectors */}
                <g stroke="#94A3B8" strokeWidth="2" fill="none">
                  <line x1="125" y1="95" x2="125" y2="170" />
                  <line x1="125" y1="225" x2="125" y2="300" />
                  <line x1="210" y1="68" x2="560" y2="68" />
                  <path d="M210 80 L510 80 L510 128 L800 128" />
                  <line x1="375" y1="95" x2="375" y2="165" />
                  <line x1="375" y1="220" x2="375" y2="300" />
                  <line x1="375" y1="355" x2="375" y2="420" />
                  <line x1="645" y1="95" x2="645" y2="165" />
                  <path d="M460 328 L520 328 L520 192 L560 192" />
                  <path d="M460 338 L760 338 L760 278 L800 278" />
                  <line x1="885" y1="155" x2="885" y2="250" />
                  <line x1="885" y1="305" x2="885" y2="390" />
                  <path d="M730 448 L770 448 L770 142 L800 142" />
                </g>

                {DATA_DICTIONARY_TABLES.map((t) => {
                  const active = selectedTable.id === t.id;
                  const fill = groupColors[t.group];
                  return (
                    <g
                      key={t.id}
                      onClick={() => setSelectedTable(t)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={t.x}
                        y={t.y}
                        width={170}
                        height={55}
                        rx={12}
                        fill={active ? "#0B0F19" : "#FFFFFF"}
                        stroke={active ? "#C3F53C" : fill}
                        strokeWidth={active ? 3 : 2}
                      />
                      <rect
                        x={t.x}
                        y={t.y}
                        width={170}
                        height={20}
                        rx={8}
                        fill={fill}
                      />
                      <text
                        x={t.x + 85}
                        y={t.y + 14}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="11"
                        fontWeight="800"
                        fontFamily="monospace"
                      >
                        {t.label}
                      </text>
                      <text
                        x={t.x + 85}
                        y={t.y + 41}
                        textAnchor="middle"
                        fill={active ? "#C3F53C" : "#475569"}
                        fontSize="10"
                        fontWeight="600"
                      >
                        {t.columns.length} atributos clave
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Selected Table Inspector */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Diccionario de Datos (PostgreSQL)
              </span>
              <h3 className="text-xl font-black font-mono text-slate-950 mt-0.5">
                {selectedTable.label}
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                {selectedTable.description}
              </p>
            </div>

            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-left text-slate-600">
                  <tr>
                    <th className="p-2.5 font-bold">Campo</th>
                    <th className="p-2.5 font-bold">Tipo</th>
                    <th className="p-2.5 font-bold">Restricción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedTable.columns.map((c) => (
                    <tr key={c.name}>
                      <td className="p-2.5">
                        <p className="font-mono font-bold text-slate-950">
                          {c.name}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {c.description}
                        </p>
                      </td>
                      <td className="p-2.5 font-mono text-[11px] text-blue-700">
                        {c.type}
                      </td>
                      <td className="p-2.5 font-mono text-[10px] text-emerald-700">
                        {c.constraints}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: ARQUITECTURA */}
      {tab === "arquitectura" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
            <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-[#C3F53C] text-xs font-extrabold">
              Capa 1 · Presentación
            </span>
            <h3 className="font-black text-slate-950">
              Next.js App Router + Tailwind CSS
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Interfaz responsiva mobile-first con Server Components dinámicos,
              StoreContext sincronizado, carrito deslizable, selector de tallas y
              colores por SKU y comprobantes imprimibles.
            </p>
          </div>
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
            <span className="px-2.5 py-1 rounded-lg bg-blue-700 text-white text-xs font-extrabold">
              Capa 2 · Lógica de Negocio
            </span>
            <h3 className="font-black text-slate-950">
              API REST (Route Handlers) + Auth JWT
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Endpoints desacoplados (`/api/productos`, `/api/carrito`,
              `/api/checkout`, `/api/suscripcion`, `/api/pedidos`, `/api/admin`)
              con cálculo server-side de descuentos VIP (-15%), cupones y
              validación Luhn.
            </p>
          </div>
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-xs font-extrabold">
              Capa 3 · Acceso a Datos
            </span>
            <h3 className="font-black text-slate-950">
              PostgreSQL Dual (PGlite / Neon-Supabase)
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Transacciones ACID que validan y descuentan inventario sin
              sobreventa. Corre sin configuración en local vía PGlite WASM y en
              la nube gratuita (Vercel + Neon/Supabase) mediante{" "}
              <code className="font-mono">DATABASE_URL</code>.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
