import fs from "node:fs";
import path from "node:path";
import { buildOfficialReportPdf } from "../src/lib/pdf-report";

async function main() {
  // On Vercel or CI builds, skip writing outside the repository root.
  if (process.env.VERCEL || process.env.CI) {
    return;
  }

  const parentDir = path.resolve(process.cwd(), "..");
  const targetPdf = path.join(
    parentDir,
    "Entrega_Oficial_Scrum_Vs_Waterfall_Kinetix_Activewear_Roger_Garcia.pdf"
  );

  // Only sync the parent deliverable PDF when running inside the assignment folder.
  if (!fs.existsSync(path.join(parentDir, "Evaluacion Metodología Scrum Vs Waterfall.docx"))) {
    return;
  }

  const pdfBytes = buildOfficialReportPdf({
    engineName: "PostgreSQL Cloud (pg / Neon-Supabase) + PGlite Local",
    productos: 8,
    variantes: 35,
    categorias: 4,
    pedidos: 1,
    usuarios: 2,
    vipsActivos: 1,
    generatedAtIso: new Date().toISOString(),
    commitSha: null,
  });

  fs.writeFileSync(targetPdf, Buffer.from(pdfBytes));
  console.log("PDF oficial sincronizado:", targetPdf);
}

main().catch((err) => {
  console.error("Error sincronizando PDF oficial:", err);
  process.exit(1);
});
