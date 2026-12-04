"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  GitBranch,
  Database,
  Layers,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  ListChecks,
  GraduationCap,
  Wrench,
  ExternalLink,
  CreditCard,
  FileText,
  Download,
  RefreshCw,
} from "lucide-react";
import {
  DATA_DICTIONARY_TABLES,
  FUNCTIONAL_REQUIREMENTS,
  HOW_IT_WAS_BUILT_STEPS,
  METHODOLOGY_DEEP_DIVE,
  NON_FUNCTIONAL_REQUIREMENTS,
  OFFICIAL_PROMPT,
  SCRUM_SPRINT_BACKLOG,
  STRUCTURED_PROPOSAL,
  TEACHER_EVALUATION_GUIDE,
  VIABILITIES,
  type TableDef,
} from "@/lib/engineering-data";
import { useStore } from "@/components/StoreContext";

type EngineeringTab =
  | "metodologia"
  | "pm"
  | "requerimientos"
  | "scrum"
  | "datos"
  | "guia"
  | "pdf";

export default function IngenieriaPage() {
  const { notify } = useStore();
  const [tab, setTab] = useState<EngineeringTab>("metodologia");
  const [pdfVersion, setPdfVersion] = useState(1);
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
    { id: "pm", label: "Prompt, Propuesta & Viabilidad", icon: <ClipboardCheck className="w-4 h-4" /> },
    { id: "requerimientos", label: "Requerimientos (RF & RNF)", icon: <ListChecks className="w-4 h-4" /> },
    { id: "scrum", label: "Cómo se Hizo & Sprints", icon: <Wrench className="w-4 h-4" /> },
    { id: "datos", label: "DER 3FN & Diccionario", icon: <Database className="w-4 h-4" /> },
    { id: "guia", label: "Guía Docente & Arquitectura", icon: <GraduationCap className="w-4 h-4" /> },
    { id: "pdf", label: "Informe PDF (Ver / Descargar)", icon: <FileText className="w-4 h-4" /> },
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
            IUPSM Extensión Valencia · Sistemas de Información (2026-2 C) · II Corte (20%)
          </p>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Ingeniería del Proyecto — Kinetix Activewear
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-3xl">
            Autor: <strong>Roger García</strong> (C.I. V-31.312.400 ·{" "}
            <code className="text-[#C3F53C]">@rgamercm</code>) · Docente:{" "}
            <strong>Ing. Noris Yoraima Mora Colmenares, MSc</strong>. Documentación viva
            integrada sobre metodología <strong>Scrum (Ágil)</strong> vs.{" "}
            <strong>Waterfall</strong>, Especificación <strong>RF/RNF</strong>,{" "}
            <strong>DER 3FN (13 tablas PostgreSQL)</strong>, proceso de construcción y
            guía de evaluación.
          </p>
        </div>

        <div className="flex flex-col gap-3 shrink-0">
          {health && (
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-700 text-xs space-y-1">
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
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTab("pdf")}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 border border-slate-700 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-[#C3F53C]" />
              Ver Informe PDF
            </button>
            <a
              href="/api/ingenieria/pdf?download=1"
              download="Entrega_Oficial_Scrum_Vs_Waterfall_Kinetix_Activewear_Roger_Garcia.pdf"
              className="px-3.5 py-2 rounded-xl bg-[#C3F53C] hover:bg-[#b5e62f] text-[#0B0F19] text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Descargar PDF
            </a>
          </div>
        </div>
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
          {/* Deduction Banner */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-6 space-y-2">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-700 text-white text-[11px] font-bold">
              Análisis Metodológico de la Evaluación
            </span>
            <h2 className="text-base sm:text-lg font-black text-slate-950">
              {METHODOLOGY_DEEP_DIVE.deductionTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {METHODOLOGY_DEEP_DIVE.deductionBody}
            </p>
          </div>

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
                <strong>4 Sprints</strong> con entregas funcionales verificadas en
                cada ciclo: <em>Plan → Design → Develop → Test → Deploy → Review</em>.
              </p>
              <div className="p-4 rounded-2xl bg-slate-950 text-white text-xs space-y-2">
                <p className="font-bold text-[#C3F53C]">
                  Ciclo Iterativo Aplicado (Sprints 1–4)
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
              <div className="space-y-1.5 pt-1">
                <p className="text-xs font-black text-slate-950">
                  ¿Por qué elegimos Scrum para Kinetix Activewear?
                </p>
                <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4">
                  {METHODOLOGY_DEEP_DIVE.whyScrumForKinetix.map((reason, idx) => (
                    <li key={idx}>{reason}</li>
                  ))}
                </ul>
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
                . No genera versión funcional usable hasta el cierre completo.
              </p>
              <div className="p-4 rounded-2xl bg-slate-100 text-slate-800 text-xs space-y-1.5">
                <p className="font-bold">¿Cuándo conviene usar Waterfall? (PGA Semana 9)</p>
                <p className="text-slate-600">
                  Cuando los requisitos son 100% estables desde el día 1, existe
                  regulación contractual rígida (software aeronáutico, médico o
                  bancario clásico) o el costo de cambiar en etapas finales es
                  prohibitivo (entre 10x y 100x mayor según Berzal, pág. 27).
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs space-y-1.5">
                <p className="font-bold text-amber-950">
                  ¿Por qué NO Waterfall en este E-Commerce?
                </p>
                <p className="text-amber-900">
                  Congelar el diseño sin probar el carrito ni la pasarela multi-método
                  habría retrasado el hallazgo de errores reales (p. ej. concurrencia en
                  PostgreSQL Cloud, validación Luhn o flujo móvil) hasta el último día.
                </p>
              </div>
            </div>
          </div>

          {/* Roles & Ceremonies */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
              <h3 className="font-black text-slate-950 text-base">
                Roles Scrum Aplicados al Proyecto
              </h3>
              <div className="space-y-3">
                {METHODOLOGY_DEEP_DIVE.scrumRoles.map((r) => (
                  <div
                    key={r.role}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-xs text-slate-950">{r.role}</span>
                      <span className="px-2 py-0.5 rounded bg-[#0B0F19] text-[#C3F53C] text-[10px] font-bold">
                        {r.owner}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{r.responsibility}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
              <h3 className="font-black text-slate-950 text-base">
                Artefactos y Eventos Scrum Ejecutados
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {METHODOLOGY_DEEP_DIVE.scrumCeremonies.map((c) => (
                  <div
                    key={c.name}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1"
                  >
                    <p className="font-black text-xs text-slate-950">{c.name}</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{c.detail}</p>
                  </div>
                ))}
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

      {/* TAB 2: PROMPT PM, PROPUESTA & VIABILITY */}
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

          {/* Structured Modules & Payment Gateway Proposal */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
            <div>
              <h2 className="text-lg font-black text-slate-950">
                Propuesta Detallada: Módulos del Sistema y Pasarela de Pagos
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Carta Estructurada (<code className="font-mono">KA-100</code> a{" "}
                <code className="font-mono">KA-600</code>) implementada y verificada en
                producción.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {STRUCTURED_PROPOSAL.modules.map((m) => (
                <div
                  key={m.code}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#0B0F19] text-[#C3F53C] font-mono text-[10px] font-bold">
                      {m.code}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">
                      {m.route}
                    </span>
                  </div>
                  <h3 className="font-black text-sm text-slate-950">{m.name}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{m.detail}</p>
                </div>
              ))}
            </div>

            <div className="pt-2 space-y-3">
              <h3 className="font-black text-sm text-slate-950 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-700" />
                Pasarela de Pagos Multi-método (Validación Server-Side y Trazabilidad)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {STRUCTURED_PROPOSAL.paymentMethods.map((pm) => (
                  <div
                    key={pm.method}
                    className="p-4 rounded-2xl border border-slate-200 bg-white space-y-1"
                  >
                    <p className="font-black text-xs text-slate-950">{pm.method}</p>
                    <p className="text-[11px] font-semibold text-emerald-700">
                      Validación: {pm.validation}
                    </p>
                    <p className="text-xs text-slate-600">{pm.behavior}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-black text-slate-950">
              Estudio de Viabilidad (6 Dimensiones — Clase #2)
            </h2>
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
        </div>
      )}

      {/* TAB 3: REQUERIMIENTOS FUNCIONALES Y NO FUNCIONALES */}
      {tab === "requerimientos" && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="text-lg font-black text-slate-950">
                Requerimientos Funcionales (RF-01 a RF-12)
              </h2>
              <p className="text-xs text-slate-500">
                Especificación formal de capacidades del e-commerce implementadas y
                verificadas en la aplicación.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-700 text-left">
                  <tr>
                    <th className="p-3.5 font-bold w-24">Código</th>
                    <th className="p-3.5 font-bold w-56">Requerimiento</th>
                    <th className="p-3.5 font-bold">Descripción Funcional Verificada</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {FUNCTIONAL_REQUIREMENTS.map((rf) => (
                    <tr key={rf.id}>
                      <td className="p-3.5 font-mono font-black text-slate-950">
                        {rf.id}
                      </td>
                      <td className="p-3.5 font-bold text-slate-900">{rf.title}</td>
                      <td className="p-3.5 text-slate-600">{rf.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="text-lg font-black text-slate-950">
                Requerimientos No Funcionales (RNF-01 a RNF-05)
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
              {NON_FUNCTIONAL_REQUIREMENTS.map((rnf) => (
                <div
                  key={rnf.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5"
                >
                  <span className="px-2 py-0.5 rounded bg-emerald-700 text-white font-mono text-[10px] font-bold">
                    {rnf.id}
                  </span>
                  <h3 className="font-black text-sm text-slate-950">{rnf.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{rnf.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: HOW IT WAS BUILT & SCRUM BACKLOG */}
      {tab === "scrum" && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <div>
              <h2 className="text-lg font-black text-slate-950">
                ¿Cómo se Hizo Todo el Proyecto? (Fases Reales de Ingeniería)
              </h2>
              <p className="text-xs text-slate-500">
                Trazabilidad completa desde el Prompt de Product Manager hasta el
                despliegue público gratuito en Vercel + Neon PostgreSQL.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {HOW_IT_WAS_BUILT_STEPS.map((step, idx) => (
                <div
                  key={step.phase}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5"
                >
                  <span className="px-2 py-0.5 rounded bg-[#0B0F19] text-[#C3F53C] font-mono text-[10px] font-bold">
                    Paso {idx + 1}
                  </span>
                  <h3 className="font-black text-sm text-slate-950">{step.phase}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{step.summary}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
        </div>
      )}

      {/* TAB 5: DER & DATA DICTIONARY */}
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
                  Haz clic en cualquier entidad para inspeccionar todas sus columnas
                  PostgreSQL en el Diccionario de Datos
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
                        {t.columns.length} columnas PostgreSQL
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
                Diccionario de Datos Completo (PostgreSQL 3FN)
              </span>
              <h3 className="text-xl font-black font-mono text-slate-950 mt-0.5">
                {selectedTable.label}
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                {selectedTable.description}
              </p>
            </div>

            <div className="border border-slate-200 rounded-2xl overflow-hidden max-h-[520px] overflow-y-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-left text-slate-600 sticky top-0">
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

      {/* TAB 6: GUÍA DOCENTE & ARQUITECTURA */}
      {tab === "guia" && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-black text-slate-950">
                  Lo que la Docente Quiere Evaluar (Resumen de Revisión Rápida)
                </h2>
                <p className="text-xs text-slate-600">
                  Mapa directo entre la rúbrica de la evaluación, el PGA (Semanas 9 y
                  11) y las vistas funcionales del sistema en la nube.
                </p>
              </div>
              <a
                href="https://github.com/rgamercm/kinetix-activewear"
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl bg-[#0B0F19] text-[#C3F53C] text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Repositorio GitHub
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-left text-slate-700">
                  <tr>
                    <th className="p-3.5 font-bold">Parámetro Evaluado</th>
                    <th className="p-3.5 font-bold">Ubicación</th>
                    <th className="p-3.5 font-bold">Evidencia Verificable</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {TEACHER_EVALUATION_GUIDE.map((row) => (
                    <tr key={row.criterion}>
                      <td className="p-3.5 font-bold text-slate-950">{row.criterion}</td>
                      <td className="p-3.5 font-mono text-[11px] text-emerald-700">
                        {row.where}
                      </td>
                      <td className="p-3.5 text-slate-600">{row.verification}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <p className="font-black text-slate-950">
                  Credenciales Demo (o Acceso 1-Clic en /auth)
                </p>
                <p className="text-slate-700">
                  • <strong>Cliente VIP:</strong>{" "}
                  <code className="font-mono">cliente@kinetix.fit</code> /{" "}
                  <code className="font-mono">Kinetix2026!</code>
                </p>
                <p className="text-slate-700">
                  • <strong>Administrador:</strong>{" "}
                  <code className="font-mono">admin@kinetix.fit</code> /{" "}
                  <code className="font-mono">AdminKinetix2026!</code>
                </p>
                <p className="text-slate-700">
                  • <strong>Cupones:</strong>{" "}
                  <code className="font-mono">KINETIX10</code> (-10%),{" "}
                  <code className="font-mono">FIT20</code> (-20% mín. $80),{" "}
                  <code className="font-mono">BIENVENIDO5</code> (-$5)
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <p className="font-black text-slate-950">
                  Accesos Directos para Pruebas en Vivo
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { href: "/", label: "Catálogo Público" },
                    { href: "/vip", label: "Club VIP" },
                    { href: "/auth", label: "Login Demo (1 Clic)" },
                    { href: "/checkout", label: "Checkout Multi-método" },
                    { href: "/admin", label: "Panel Admin" },
                    { href: "/api/health", label: "API Health PostgreSQL" },
                  ].map((lnk) => (
                    <Link
                      key={lnk.href}
                      href={lnk.href}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 font-bold text-slate-800 hover:border-slate-950"
                    >
                      {lnk.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
              <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-[#C3F53C] text-xs font-extrabold inline-flex items-center gap-1">
                <Layers className="w-3.5 h-3.5" />
                Capa 1 · Presentación
              </span>
              <h3 className="font-black text-slate-950">
                Next.js 16 App Router + Tailwind CSS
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
                PostgreSQL Dual (PGlite / Neon Cloud)
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Transacciones ACID que validan y descuentan inventario sin
                sobreventa. Corre sin configuración en local vía PGlite WASM y en
                la nube gratuita (Vercel + Neon PostgreSQL) mediante{" "}
                <code className="font-mono">DATABASE_URL</code>.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: VISOR Y DESCARGA DE INFORME PDF SINCRONIZADO */}
      {tab === "pdf" && (
        <div className="space-y-5">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                Generación Dinámica en Tiempo Real (/api/ingenieria/pdf)
              </span>
              <h2 className="text-lg font-black text-slate-950">
                Informe Oficial en PDF — Siempre Actualizado
              </h2>
              <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
                Este documento se compila dinámicamente en el servidor a partir de la
                especificación vigente del sistema y los conteos reales en PostgreSQL
                (Neon / PGlite). Cada nueva mejora o cambio implementado queda
                automáticamente incluido al visualizar o descargar el PDF.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setPdfVersion((v) => v + 1)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white hover:border-slate-900 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Actualizar Vista
              </button>
              <a
                href={`/api/ingenieria/pdf?v=${pdfVersion}`}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#C3F53C]" />
                Abrir PDF en Nueva Pestaña
              </a>
              <a
                href={`/api/ingenieria/pdf?download=1&v=${pdfVersion}`}
                download="Entrega_Oficial_Scrum_Vs_Waterfall_Kinetix_Activewear_Roger_Garcia.pdf"
                className="px-4 py-2.5 rounded-xl bg-[#C3F53C] hover:bg-[#b5e62f] text-[#0B0F19] text-xs font-black inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Descargar PDF Oficial
              </a>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-4 space-y-3">
            <iframe
              key={pdfVersion}
              src={`/api/ingenieria/pdf?v=${pdfVersion}#toolbar=1&navpanes=0`}
              title="Informe Oficial Scrum vs Waterfall — Kinetix Activewear"
              className="w-full h-[760px] rounded-2xl border border-slate-200 bg-slate-100"
            />
            <p className="text-[11px] text-slate-500 text-center">
              ¿Navegas desde móvil o tu navegador no previsualiza PDFs incrustados? Usa{" "}
              <a
                href={`/api/ingenieria/pdf?v=${pdfVersion}`}
                target="_blank"
                rel="noreferrer"
                className="font-bold text-slate-900 underline"
              >
                Abrir PDF en pantalla completa
              </a>{" "}
              o{" "}
              <a
                href={`/api/ingenieria/pdf?download=1&v=${pdfVersion}`}
                download="Entrega_Oficial_Scrum_Vs_Waterfall_Kinetix_Activewear_Roger_Garcia.pdf"
                className="font-bold text-emerald-700 underline"
              >
                Descargar PDF Oficial
              </a>
              .
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
