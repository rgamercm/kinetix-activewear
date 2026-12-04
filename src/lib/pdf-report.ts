import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {
  PSM_LOGO_DATA_URI,
  PSM_LOGO_HEIGHT,
  PSM_LOGO_WIDTH,
} from "./psm-logo";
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
} from "./engineering-data";

export interface PdfLiveMetadata {
  engineName: string;
  productos: number;
  variantes: number;
  categorias: number;
  pedidos: number;
  usuarios?: number;
  vipsActivos?: number;
  generatedAtIso: string;
  commitSha?: string | null;
}

const C_PRIMARY: [number, number, number] = [11, 15, 25];
const C_ACCENT: [number, number, number] = [15, 52, 96];
const C_GREEN: [number, number, number] = [21, 128, 61];
const C_LIME: [number, number, number] = [195, 245, 60];
const C_TEXT: [number, number, number] = [30, 41, 59];
const C_MUTED: [number, number, number] = [71, 85, 105];
const C_BG_ALT: [number, number, number] = [248, 250, 252];

export function cleanPdfText(input: string): string {
  return input
    .replace(/`/g, "")
    .replace(/→/g, "->")
    .replace(/←/g, "<-")
    .replace(/≤/g, "<=")
    .replace(/≥/g, ">=")
    .replace(/⚡/g, "*")
    .replace(/[✅✓]/g, "OK")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'");
}

function formatOrderCount(count: number): string {
  return count === 1 ? "1 orden" : `${count} órdenes`;
}

const COMMON_TABLE_OPTS = {
  margin: { left: 15, right: 15, top: 20, bottom: 20 },
  rowPageBreak: "avoid" as const,
};

function getLastTableFinalY(doc: jsPDF, fallbackY: number): number {
  const internal = doc as unknown as { lastAutoTable?: { finalY: number } };
  return internal.lastAutoTable?.finalY ?? fallbackY;
}

function ensureSpace(doc: jsPDF, currentY: number, neededHeight: number): number {
  if (currentY + neededHeight > 258) {
    doc.addPage();
    return 24;
  }
  return currentY;
}

function addSectionHeader(doc: jsPDF, y: number, title: string): number {
  const startY = ensureSpace(doc, y, 22);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...C_PRIMARY);
  doc.text(cleanPdfText(title), 15, startY);
  doc.setDrawColor(...C_PRIMARY);
  doc.setLineWidth(0.5);
  doc.line(15, startY + 2, 195, startY + 2);
  return startY + 7;
}

function addSubHeader(doc: jsPDF, y: number, title: string): number {
  const startY = ensureSpace(doc, y, 16);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...C_ACCENT);
  doc.text(cleanPdfText(title), 15, startY);
  return startY + 5;
}

function addParagraph(
  doc: jsPDF,
  y: number,
  text: string,
  fontSize = 8.7,
  gapAfter = 3.5
): number {
  const lines = doc.splitTextToSize(cleanPdfText(text), 180) as string[];
  const lineH = fontSize * 0.43;
  const startY = ensureSpace(doc, y, Math.min(40, lines.length * lineH + 4));
  doc.setFont("helvetica", "normal");
  doc.setFontSize(fontSize);
  doc.setTextColor(...C_TEXT);
  doc.text(lines, 15, startY, { lineHeightFactor: 1.28 });
  return startY + lines.length * lineH + gapAfter;
}

function drawScrumVsWaterfallDiagram(doc: jsPDF, startY: number): number {
  const y = ensureSpace(doc, startY, 74);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...C_PRIMARY);
  doc.text(
    "COMPARATIVA VISUAL: SCRUM (4 SPRINTS INCREMENTALES) VS. WATERFALL (CASCADA)",
    105,
    y + 3,
    { align: "center" }
  );

  const boxY = y + 6;
  const boxH = 59;

  // Scrum box
  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(...C_GREEN);
  doc.setLineWidth(0.6);
  doc.roundedRect(15, boxY, 87, boxH, 3, 3, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.2);
  doc.setTextColor(...C_GREEN);
  doc.text("SCRUM (ÁGIL) — METODOLOGÍA ELEGIDA", 58.5, boxY + 5.5, { align: "center" });

  const sprints = [
    { t: "Sprint 1 (HU-01..02)", d: "Catálogo + Filtros + SKU", y: boxY + 8.5, bg: C_PRIMARY },
    { t: "Sprint 2 (HU-03..06)", d: "Auth JWT + VIP + Pagos ACID", y: boxY + 19.5, bg: C_ACCENT },
    { t: "Sprint 3 (HU-07..09)", d: "Perfil + Admin + /ingenieria + PDF", y: boxY + 30.5, bg: C_GREEN },
    { t: "Sprint 4 (HU-10..11)", d: "BCV Diario + Conciliación + Stock", y: boxY + 41.5, bg: [180, 83, 9] as [number, number, number] },
  ];
  for (const sp of sprints) {
    doc.setFillColor(...sp.bg);
    doc.roundedRect(20, sp.y, 77, 9.2, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.4);
    doc.setTextColor(...C_LIME);
    doc.text(sp.t, 58.5, sp.y + 3.7, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.8);
    doc.setTextColor(255, 255, 255);
    doc.text(sp.d, 58.5, sp.y + 7.4, { align: "center" });
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.8);
  doc.setTextColor(20, 83, 45);
  doc.text("Incremento probado en cada Sprint -> Vercel + Neon", 58.5, boxY + 54.5, {
    align: "center",
  });

  // Waterfall box
  doc.setFillColor(...C_BG_ALT);
  doc.setDrawColor(100, 116, 139);
  doc.roundedRect(108, boxY, 87, boxH, 3, 3, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.2);
  doc.setTextColor(51, 65, 85);
  doc.text("WATERFALL (CASCADA) — CONTRASTE LINEAL", 151.5, boxY + 6, {
    align: "center",
  });

  const wfStages = [
    "1. Análisis de Requisitos",
    "2. Diseño del Sistema",
    "3. Implementación / Código",
    "4. Pruebas Tardías",
    "5. Mantenimiento (Entrega única)",
  ];
  wfStages.forEach((stage, i) => {
    const sx = 113 + i * 7.5;
    const sy = boxY + 10 + i * 9;
    doc.setFillColor(51, 65, 85);
    doc.roundedRect(sx, sy, 48, 7.2, 1.5, 1.5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.0);
    doc.setTextColor(255, 255, 255);
    doc.text(stage, sx + 24, sy + 4.8, { align: "center" });
  });

  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.4);
  doc.setTextColor(...C_MUTED);
  doc.text(
    "Figura 1. Ejecución iterativa Scrum en 4 Sprints frente al modelo tradicional secuencial Cascada.",
    105,
    boxY + boxH + 5,
    { align: "center" }
  );
  return boxY + boxH + 10;
}

function drawArchitectureDiagram(doc: jsPDF, startY: number): number {
  const y = ensureSpace(doc, startY, 72);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...C_PRIMARY);
  doc.text(
    "ARQUITECTURA MULTICAPA Y MODELO DE DATOS 3FN (13 TABLAS POSTGRESQL)",
    105,
    y + 3,
    { align: "center" }
  );

  const boxY = y + 6;
  const boxH = 54;
  const cols = [
    {
      x: 15,
      color: C_PRIMARY,
      titleColor: C_LIME,
      title: "CAPA 1 · PRESENTACIÓN",
      sub: "Next.js 16 + React 19 + Tailwind",
      lines: [
        "• Storefront / y Catálogo",
        "• Ficha SKU /producto/[slug]",
        "• Carrito y /checkout 4 métodos",
        "• Club /vip, /perfil, /pedidos",
        "• Admin /admin e /ingenieria",
      ],
    },
    {
      x: 77,
      color: C_ACCENT,
      titleColor: [255, 255, 255] as [number, number, number],
      title: "CAPA 2 · LÓGICA / API",
      sub: "Next.js Route Handlers /api/*",
      lines: [
        "• Auth scrypt + JWT HttpOnly",
        "• Fusión carrito + BCV Diario",
        "• Precios (-15% VIP + Cupones)",
        "• Tarjeta Luhn vs Revisión Admin",
        "• Reversión Stock y PDF Dinámico",
      ],
    },
    {
      x: 139,
      color: C_GREEN,
      titleColor: [255, 255, 255] as [number, number, number],
      title: "CAPA 3 · POSTGRESQL",
      sub: "Neon Cloud (pg) / PGlite Local",
      lines: [
        "13 Tablas en 3FN:",
        "• usuarios, direcciones",
        "• categorias, productos, skus",
        "• carritos, pedidos, pagos",
        "• vip, cupones, resenas",
      ],
    },
  ];

  cols.forEach((col, idx) => {
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(...col.color);
    doc.setLineWidth(0.6);
    doc.roundedRect(col.x, boxY, 56, boxH, 2.5, 2.5, "FD");
    doc.setFillColor(...col.color);
    doc.roundedRect(col.x, boxY, 56, 13, 2, 2, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.6);
    doc.setTextColor(...col.titleColor);
    doc.text(col.title, col.x + 28, boxY + 5.2, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.7);
    doc.setTextColor(226, 232, 240);
    doc.text(col.sub, col.x + 28, boxY + 10.2, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.2);
    doc.setTextColor(...C_TEXT);
    col.lines.forEach((ln, li) => {
      doc.text(cleanPdfText(ln), col.x + 3.5, boxY + 20 + li * 6.4);
    });

    if (idx < 2) {
      const ax = col.x + 56.5;
      const ay = boxY + 27;
      doc.setDrawColor(...C_MUTED);
      doc.setLineWidth(0.7);
      doc.line(ax, ay, ax + 5, ay);
    }
  });

  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.4);
  doc.setTextColor(...C_MUTED);
  doc.text(
    "Figura 2. Separación en 3 capas y persistencia PostgreSQL dual (PGlite local / Neon Cloud).",
    105,
    boxY + boxH + 5,
    { align: "center" }
  );
  return boxY + boxH + 10;
}

export function buildOfficialReportPdf(meta: PdfLiveMetadata): Uint8Array {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "letter",
  });

  const formattedDate = meta.generatedAtIso.replace("T", " ").slice(0, 19) + " UTC";
  const logoAspect = PSM_LOGO_HEIGHT / PSM_LOGO_WIDTH;
  const coverLogoW = 28;
  const coverLogoH = coverLogoW * logoAspect;

  // ===================== PÁGINA 1: PORTADA FORMAL IUPSM =====================
  doc.addImage(
    PSM_LOGO_DATA_URI,
    "JPEG",
    16,
    14,
    coverLogoW,
    coverLogoH,
    "psm-logo",
    "FAST"
  );

  const hdrCenterX = 119.5;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.2);
  doc.setTextColor(...C_PRIMARY);
  doc.text("REPÚBLICA BOLIVARIANA DE VENEZUELA", hdrCenterX, 17, { align: "center" });
  doc.setFontSize(7.9);
  doc.text("MINISTERIO DEL PODER POPULAR PARA LA EDUCACIÓN UNIVERSITARIA,", hdrCenterX, 21.2, { align: "center" });
  doc.text("CIENCIA Y TECNOLOGÍA", hdrCenterX, 24.9, { align: "center" });
  doc.setFontSize(9.6);
  doc.text('INSTITUTO UNIVERSITARIO POLITÉCNICO "SANTIAGO MARIÑO"', hdrCenterX, 29.5, { align: "center" });
  doc.setFontSize(8.5);
  doc.setTextColor(...C_ACCENT);
  doc.text("EXTENSIÓN VALENCIA — ESCUELA DE INGENIERÍA DE SISTEMAS (47)", hdrCenterX, 34, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.0);
  doc.setTextColor(...C_MUTED);
  doc.text("CÁTEDRA: SISTEMAS DE INFORMACIÓN (SECCIÓN 2026-2 C)", hdrCenterX, 38.2, { align: "center" });

  doc.setDrawColor(...C_ACCENT);
  doc.setLineWidth(0.8);
  doc.line(15, 42.5, 195, 42.5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14.5);
  doc.setTextColor(...C_PRIMARY);
  const titleLines = doc.splitTextToSize(
    "METODOLOGÍA SCRUM VS. WATERFALL APLICADA AL DESARROLLO DE UN SISTEMA E-COMMERCE FULL-STACK",
    178
  ) as string[];
  doc.text(titleLines, 105, 51, { align: "center", lineHeightFactor: 1.2 });

  doc.setFontSize(9.6);
  doc.setTextColor(...C_ACCENT);
  const subLines = doc.splitTextToSize(
    'Caso Práctico en Producción: Plataforma "Kinetix Activewear" (Venta Directa D2C + Suscripción VIP Club Kinetix)',
    176
  ) as string[];
  doc.text(subLines, 105, 65, { align: "center", lineHeightFactor: 1.2 });

  // Bloque Hero Llamativo de Acceso Directo a Producción
  const heroX = 15;
  const heroY = 74;
  const heroW = 180;
  const heroH = 38;
  doc.setFillColor(...C_PRIMARY);
  doc.setDrawColor(...C_LIME);
  doc.setLineWidth(1.0);
  doc.roundedRect(heroX, heroY, heroW, heroH, 3, 3, "FD");

  doc.setFillColor(...C_LIME);
  doc.roundedRect(36, heroY + 3.2, 138, 6.0, 2, 2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...C_PRIMARY);
  doc.text(
    "ACCESO DIRECTO A LA APP EN PRODUCCIÓN — CLIC AQUÍ PARA ABRIR",
    105,
    heroY + 7.2,
    { align: "center" }
  );

  doc.setFillColor(...C_ACCENT);
  doc.setDrawColor(...C_LIME);
  doc.setLineWidth(0.45);
  doc.roundedRect(22, heroY + 11.2, 166, 11.5, 2, 2, "FD");

  const mainAppUrl = "https://kinetix-activewear.vercel.app";
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13.5);
  doc.setTextColor(...C_LIME);
  doc.text(mainAppUrl, 105, heroY + 18.8, { align: "center" });
  const mainUrlW = doc.getTextWidth(mainAppUrl);
  doc.setDrawColor(...C_LIME);
  doc.setLineWidth(0.4);
  doc.line(105 - mainUrlW / 2, heroY + 19.9, 105 + mainUrlW / 2, heroY + 19.9);
  doc.link(heroX, heroY, heroW, 24, { url: mainAppUrl });

  // Sub-enlaces clicables dentro del Hero (Ingeniería + GitHub)
  const leftBtnUrl = "https://kinetix-activewear.vercel.app/ingenieria";
  const rightBtnUrl = "https://github.com/rgamercm/kinetix-activewear";

  doc.setFillColor(20, 32, 56);
  doc.setDrawColor(100, 116, 139);
  doc.setLineWidth(0.35);
  doc.roundedRect(22, heroY + 25.0, 81, 9.5, 1.8, 1.8, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.9);
  doc.setTextColor(226, 232, 240);
  doc.text("Apartado Ingeniería & PDF en Vivo:", 62.5, heroY + 28.6, { align: "center" });
  doc.setTextColor(...C_LIME);
  doc.text("kinetix-activewear.vercel.app/ingenieria", 62.5, heroY + 32.5, { align: "center" });
  doc.link(22, heroY + 25.0, 81, 9.5, { url: leftBtnUrl });

  doc.setFillColor(20, 32, 56);
  doc.roundedRect(107, heroY + 25.0, 81, 9.5, 1.8, 1.8, "FD");
  doc.setTextColor(226, 232, 240);
  doc.text("Repositorio Código Fuente (GitHub):", 147.5, heroY + 28.6, { align: "center" });
  doc.setTextColor(...C_LIME);
  doc.text("github.com/rgamercm/kinetix-activewear", 147.5, heroY + 32.5, { align: "center" });
  doc.link(107, heroY + 25.0, 81, 9.5, { url: rightBtnUrl });

  const linkCells: Record<number, string> = {
    4: "https://kinetix-activewear.vercel.app",
    5: "https://kinetix-activewear.vercel.app/ingenieria",
    6: "https://kinetix-activewear.vercel.app/api/ingenieria/pdf",
    7: "https://github.com/rgamercm/kinetix-activewear",
  };

  autoTable(doc, {
    ...COMMON_TABLE_OPTS,
    startY: 117,
    theme: "grid",
    styles: {
      fontSize: 7.9,
      cellPadding: 2.2,
      textColor: C_TEXT,
      lineColor: [203, 213, 225],
      lineWidth: 0.25,
    },
    columnStyles: {
      0: { cellWidth: 48, fontStyle: "bold", textColor: C_PRIMARY, fillColor: C_BG_ALT },
    },
    didParseCell(data) {
      if (data.section === "body" && data.column.index === 1 && linkCells[data.row.index]) {
        data.cell.styles.textColor = [15, 52, 96];
        data.cell.styles.fontStyle = "bold";
      }
    },
    didDrawCell(data) {
      if (data.section === "body" && data.column.index === 1) {
        const url = linkCells[data.row.index];
        if (url) {
          doc.link(data.cell.x, data.cell.y, data.cell.width, data.cell.height, { url });
        }
      }
    },
    body: [
      ["Evaluación", "Segunda Actividad del Segundo Corte II — Ponderación 20% (20 Puntos)"],
      ["Docente Facilitadora", "Ing. Noris Yoraima Mora Colmenares, MSc."],
      ["Estudiante / Product Owner", "Roger García (C.I. V-31.312.400 · @rgamercm)"],
      ["Metodología Seleccionada", "Scrum (Enfoque Ágil — 4 Sprints Incrementales) vs. Waterfall (Cascada)"],
      ["App Web en Producción", "https://kinetix-activewear.vercel.app  [CLIC AQUÍ]"],
      ["Apartado Ingeniería", "https://kinetix-activewear.vercel.app/ingenieria  [CLIC AQUÍ]"],
      ["Informe PDF en Vivo", "https://kinetix-activewear.vercel.app/api/ingenieria/pdf  [CLIC AQUÍ]"],
      ["Repositorio GitHub", "https://github.com/rgamercm/kinetix-activewear  [CLIC AQUÍ]"],
      [
        "Estado BD en Vivo al Generar",
        cleanPdfText(
          `${meta.engineName} · ${meta.productos} productos · ${meta.variantes} SKUs · ${formatOrderCount(meta.pedidos)}`
        ),
      ],
      [
        "Generación Sincronizada",
        cleanPdfText(
          `${formattedDate}${meta.commitSha ? ` (Commit ${meta.commitSha.slice(0, 7)})` : ""}`
        ),
      ],
    ],
  });

  const postMetaY = getLastTableFinalY(doc, 188) + 4;
  autoTable(doc, {
    ...COMMON_TABLE_OPTS,
    startY: postMetaY,
    theme: "grid",
    styles: {
      fontSize: 7.8,
      cellPadding: 3.0,
      fillColor: [236, 253, 245],
      textColor: [6, 95, 70],
      lineColor: C_GREEN,
      lineWidth: 0.4,
    },
    body: [
      [
        cleanPdfText(
          "CREDENCIALES DEMO PARA EVALUACIÓN DOCENTE (TAMBIÉN CON 1 CLIC EN /auth):\n" +
            "• Cliente VIP: cliente@kinetix.fit | Clave: Kinetix2026! (15% OFF permanente + Envío Gratis)\n" +
            "• Administrador: admin@kinetix.fit | Clave: AdminKinetix2026! (Acceso total a /admin KPIs, Conciliación y CRUD)\n" +
            "• Cupones: KINETIX10 (-10%) · FIT20 (-20% mín. $80) · BIENVENIDO5 (-$5) | Tarjeta prueba: Botón en /checkout"
        ),
      ],
    ],
  });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.8);
  doc.setTextColor(...C_PRIMARY);
  doc.text("Valencia, Diciembre de 2026", 105, 260, { align: "center" });

  // ===================== PÁGINA 2: PROMPT Y PROPUESTA =====================
  doc.addPage();
  let y = addSectionHeader(doc, 24, "1. PROMPT OFICIAL COMPLETADO Y PROPUESTA DEL SISTEMA");
  y = addParagraph(
    doc,
    y,
    "En cumplimiento de la guía oficial de la evaluación, se completaron los campos entre corchetes del Prompt de Product Manager para diseñar, modelar y desplegar en red la plataforma real:"
  );

  autoTable(doc, {
    ...COMMON_TABLE_OPTS,
    startY: y,
    theme: "grid",
    styles: {
      fontSize: 8,
      fontStyle: "italic",
      cellPadding: 3.5,
      fillColor: [241, 245, 249],
      textColor: C_TEXT,
      lineColor: C_ACCENT,
      lineWidth: 0.35,
    },
    body: [[cleanPdfText(OFFICIAL_PROMPT)]],
  });
  y = getLastTableFinalY(doc, y + 30) + 6;

  y = addSubHeader(doc, y, "1.1 Carta Estructurada de Módulos Implementados (KA-100 a KA-600)");
  autoTable(doc, {
    ...COMMON_TABLE_OPTS,
    startY: y,
    theme: "striped",
    headStyles: { fillColor: C_PRIMARY, textColor: 255, fontSize: 8, fontStyle: "bold" },
    styles: { fontSize: 7.8, cellPadding: 2.5, textColor: C_TEXT },
    columnStyles: {
      0: { cellWidth: 42, fontStyle: "bold", textColor: C_PRIMARY },
      1: { cellWidth: 36, fontStyle: "bold" },
    },
    head: [["Código / Ruta", "Módulo", "Alcance Funcional en Producción"]],
    body: STRUCTURED_PROPOSAL.modules.map((m) => [
      cleanPdfText(`${m.code} (${m.route})`),
      cleanPdfText(m.name),
      cleanPdfText(m.detail),
    ]),
  });
  y = getLastTableFinalY(doc, y + 40) + 6;

  y = addSubHeader(doc, y, "1.2 Pasarela de Pagos Multi-método (Validación en Servidor)");
  autoTable(doc, {
    ...COMMON_TABLE_OPTS,
    startY: y,
    theme: "striped",
    headStyles: { fillColor: C_ACCENT, textColor: 255, fontSize: 8, fontStyle: "bold" },
    styles: { fontSize: 7.8, cellPadding: 2.5, textColor: C_TEXT },
    columnStyles: {
      0: { cellWidth: 45, fontStyle: "bold", textColor: C_PRIMARY },
      1: { cellWidth: 55 },
    },
    head: [["Método de Pago", "Validación Server-Side", "Comportamiento Transaccional"]],
    body: STRUCTURED_PROPOSAL.paymentMethods.map((pm) => [
      cleanPdfText(pm.method),
      cleanPdfText(pm.validation),
      cleanPdfText(pm.behavior),
    ]),
  });

  // ===================== PÁGINA 3: METODOLOGÍAS SCRUM VS WATERFALL =====================
  doc.addPage();
  y = addSectionHeader(doc, 24, "2. DEDUCCIÓN METODOLÓGICA: SCRUM (ÁGIL) VS. WATERFALL (CASCADA)");
  y = addParagraph(
    doc,
    y,
    `${METHODOLOGY_DEEP_DIVE.deductionTitle} ${METHODOLOGY_DEEP_DIVE.deductionBody}`,
    8.3
  );
  y = drawScrumVsWaterfallDiagram(doc, y - 1);

  autoTable(doc, {
    ...COMMON_TABLE_OPTS,
    startY: y,
    theme: "striped",
    headStyles: { fillColor: C_ACCENT, textColor: 255, fontSize: 7.6, fontStyle: "bold" },
    styles: { fontSize: 7.4, cellPadding: 1.9, textColor: C_TEXT },
    columnStyles: {
      0: { cellWidth: 35, fontStyle: "bold", textColor: C_PRIMARY },
      1: { cellWidth: 75 },
    },
    head: [["Criterio", "Scrum (Ágil) — Seleccionada", "Waterfall (Cascada) — Contrastada"]],
    body: [
      ["Flujo y entregas", "Iterativo en 4 Sprints con incrementos funcionales verificados.", "Lineal por fases rígidas; software utilizable solo al cierre final."],
      ["Gestión de cambios", "Product Backlog flexible (ajustes UX, cupones, SKU y pasarela).", "Requisitos congelados; cambiar tarde cuesta 10x–100x más (Berzal)."],
      ["Mitigación de riesgo", "Temprana: valida PostgreSQL y pagos desde los primeros Sprints.", "Tardía: los riesgos de integración aparecen al final en Testing."],
      ["Cuándo usar cada una", "E-commerce, apps web/móviles, SaaS y UX evolutiva.", "Software embebido crítico, obra pública o sistemas con alcance 100% fijo."],
    ],
  });
  y = getLastTableFinalY(doc, y + 36) + 4;

  y = addSubHeader(doc, y, "2.1 Roles, Eventos Scrum y Justificación para Kinetix Activewear");
  for (const reason of METHODOLOGY_DEEP_DIVE.whyScrumForKinetix) {
    y = addParagraph(doc, y, `• ${reason}`, 7.8);
  }
  autoTable(doc, {
    ...COMMON_TABLE_OPTS,
    startY: y,
    theme: "grid",
    headStyles: { fillColor: C_PRIMARY, textColor: 255, fontSize: 7.6, fontStyle: "bold" },
    styles: { fontSize: 7.3, cellPadding: 1.8, textColor: C_TEXT },
    columnStyles: {
      0: { cellWidth: 36, fontStyle: "bold" },
      1: { cellWidth: 38, fontStyle: "bold", textColor: C_ACCENT },
    },
    head: [["Rol Scrum", "Responsable", "Función Desempeñada"]],
    body: METHODOLOGY_DEEP_DIVE.scrumRoles.map((r) => [
      cleanPdfText(r.role),
      cleanPdfText(r.owner),
      cleanPdfText(r.responsibility),
    ]),
  });

  // ===================== PÁGINA 4: VIABILIDAD + CÓMO SE HIZO + BACKLOG =====================
  doc.addPage();
  y = addSectionHeader(doc, 22, "3. ESTUDIO DE VIABILIDAD (6 DIMENSIONES) Y CÓMO SE HIZO TODO");
  autoTable(doc, {
    ...COMMON_TABLE_OPTS,
    startY: y,
    theme: "striped",
    headStyles: { fillColor: C_GREEN, textColor: 255, fontSize: 7.4, fontStyle: "bold" },
    styles: { fontSize: 7.1, cellPadding: 1.65, textColor: C_TEXT },
    columnStyles: {
      0: { cellWidth: 36, fontStyle: "bold", textColor: C_PRIMARY },
      1: { cellWidth: 23, fontStyle: "bold", textColor: C_GREEN },
    },
    head: [["Dimensión (Clase #2)", "Estado", "Sustento Técnico / Financiero"]],
    body: VIABILITIES.map((v) => [
      cleanPdfText(v.title),
      cleanPdfText(v.status),
      cleanPdfText(v.detail),
    ]),
  });
  y = getLastTableFinalY(doc, y + 36) + 3.5;

  y = addSubHeader(doc, y, "3.1 Bitácora Real de Construcción (Fases de Ingeniería)");
  for (const step of HOW_IT_WAS_BUILT_STEPS) {
    y = addParagraph(doc, y, `• ${step.phase}: ${step.summary}`, 7.3, 1.9);
  }

  y = addSubHeader(doc, y + 1, "3.2 Product Backlog y Sprints Ejecutados (HU-01 a HU-11)");
  const backlogRows = SCRUM_SPRINT_BACKLOG.flatMap((sp) =>
    sp.items.map((hu) => [
      cleanPdfText(sp.sprint),
      cleanPdfText(hu.id),
      cleanPdfText(hu.title),
      `${hu.pts} pts`,
      cleanPdfText(hu.status),
    ])
  );
  autoTable(doc, {
    ...COMMON_TABLE_OPTS,
    startY: y,
    theme: "striped",
    headStyles: { fillColor: C_PRIMARY, textColor: 255, fontSize: 7.2, fontStyle: "bold" },
    styles: { fontSize: 6.9, cellPadding: 1.25, textColor: C_TEXT },
    columnStyles: {
      0: { cellWidth: 19, fontStyle: "bold" },
      1: { cellWidth: 16, fontStyle: "bold" },
      2: { cellWidth: 112 },
      3: { cellWidth: 14, halign: "center" },
    },
    head: [["Sprint", "ID", "Historia de Usuario", "Pts", "Estado"]],
    body: backlogRows,
  });

  // ===================== PÁGINA 5: REQUERIMIENTOS RF & RNF =====================
  doc.addPage();
  y = addSectionHeader(doc, 24, "4. ESPECIFICACIÓN DE REQUERIMIENTOS (PGA SEMANA 11)");
  autoTable(doc, {
    ...COMMON_TABLE_OPTS,
    startY: y,
    theme: "striped",
    headStyles: { fillColor: C_PRIMARY, textColor: 255, fontSize: 7.8, fontStyle: "bold" },
    styles: { fontSize: 7.6, cellPadding: 2.3, textColor: C_TEXT },
    columnStyles: {
      0: { cellWidth: 20, fontStyle: "bold", textColor: C_PRIMARY },
      1: { cellWidth: 46, fontStyle: "bold" },
    },
    head: [["Código", "Requerimiento", "Especificación Verificada"]],
    body: [
      ...FUNCTIONAL_REQUIREMENTS.map((r) => [r.id, cleanPdfText(r.title), cleanPdfText(r.detail)]),
      ...NON_FUNCTIONAL_REQUIREMENTS.map((r) => [r.id, cleanPdfText(r.title), cleanPdfText(r.detail)]),
    ],
  });

  // ===================== PÁGINA 6: ARQUITECTURA, DICCIONARIO 3FN & GUÍA DOCENTE =====================
  doc.addPage();
  y = addSectionHeader(doc, 24, "5. ARQUITECTURA MULTICAPA Y DICCIONARIO DE DATOS (3FN — 13 TABLAS)");
  y = drawArchitectureDiagram(doc, y);

  autoTable(doc, {
    ...COMMON_TABLE_OPTS,
    startY: y,
    theme: "striped",
    headStyles: { fillColor: C_ACCENT, textColor: 255, fontSize: 7.8, fontStyle: "bold" },
    styles: { fontSize: 7.3, cellPadding: 2.2, textColor: C_TEXT },
    columnStyles: {
      0: { cellWidth: 38, fontStyle: "bold", textColor: C_PRIMARY },
    },
    head: [["Tabla PostgreSQL (3FN)", "Columnas, Tipos y Restricciones"]],
    body: DATA_DICTIONARY_TABLES.map((t, idx) => [
      `${idx + 1}. ${t.label}`,
      cleanPdfText(
        t.columns.map((c) => `${c.name} (${c.type}, ${c.constraints})`).join(", ")
      ),
    ]),
  });

  y = getLastTableFinalY(doc, 210) + 6;
  y = addSubHeader(doc, y, "5.1 Lo que la Docente Quiere Evaluar (Guía de Revisión en Red)");
  autoTable(doc, {
    ...COMMON_TABLE_OPTS,
    startY: y,
    theme: "grid",
    headStyles: { fillColor: C_PRIMARY, textColor: 255, fontSize: 7.6, fontStyle: "bold" },
    styles: { fontSize: 7.4, cellPadding: 2.2, textColor: C_TEXT },
    columnStyles: {
      0: { cellWidth: 48, fontStyle: "bold" },
      1: { cellWidth: 50, textColor: C_ACCENT },
    },
    head: [["Parámetro de Rúbrica / PGA", "Ruta en Vivo", "Evidencia"]],
    body: TEACHER_EVALUATION_GUIDE.map((g) => [
      cleanPdfText(g.criterion),
      cleanPdfText(g.where),
      cleanPdfText(g.verification),
    ]),
  });

  y = getLastTableFinalY(doc, 240) + 6;
  y = addSubHeader(doc, y, "5.2 Evidencia de Verificación y Referencias Bibliográficas");
  y = addParagraph(
    doc,
    y,
    cleanPdfText(
      `• Verificación Estática y QA: TypeScript (0 errores), ESLint (0 errores), npm test (7/7), build Next.js 16 y suite HTTP/BD de 12 bloques E2E aprobada.\n` +
        `• Verificación en Producción (${meta.engineName}): ${meta.productos} productos activos, ${meta.variantes} variantes SKU, ${meta.categorias} categorías y ${formatOrderCount(meta.pedidos)} registrados en la nube con 0 errores de consola y diseño responsivo (390px–1280px).\n` +
        `• Referencias: Berzal, F. El ciclo de vida de un sistema de información · Castellanos, L. (2012). Desarrollo de Sistemas de Información · Beck et al. Manifiesto Ágil · Documentación PostgreSQL 17 & Next.js 16.`
    ),
    8.0
  );

  // Two-pass header/footer across pages 2..N
  const totalPages = doc.getNumberOfPages();
  const miniLogoW = 10.5;
  const miniLogoH = miniLogoW * logoAspect;
  for (let p = 2; p <= totalPages; p++) {
    doc.setPage(p);
    doc.addImage(
      PSM_LOGO_DATA_URI,
      "JPEG",
      15,
      5.8,
      miniLogoW,
      miniLogoH,
      "psm-logo",
      "FAST"
    );
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.4);
    doc.setTextColor(...C_ACCENT);
    doc.text("IUPSM EXTENSIÓN VALENCIA — INGENIERÍA DE SISTEMAS (47)", 27.5, 11.2);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...C_MUTED);
    doc.text("Sistemas de Información (2026-2 C)", 195, 11.2, { align: "right" });
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.35);
    doc.line(15, 14.5, 195, 14.5);

    doc.line(15, 266.5, 195, 266.5);
    doc.setFontSize(7.2);
    doc.setTextColor(...C_MUTED);
    doc.text(
      "Evaluación II Corte — Scrum vs. Waterfall · App en vivo: ",
      15,
      271
    );
    const prefixW = doc.getTextWidth(
      "Evaluación II Corte — Scrum vs. Waterfall · App en vivo: "
    );
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...C_ACCENT);
    doc.text(mainAppUrl, 15 + prefixW, 271);
    doc.link(15 + prefixW, 267.5, doc.getTextWidth(mainAppUrl), 5, {
      url: mainAppUrl,
    });
    doc.setTextColor(...C_PRIMARY);
    doc.text(`Página ${p} de ${totalPages}`, 195, 271, { align: "right" });
  }

  return new Uint8Array(doc.output("arraybuffer"));
}
