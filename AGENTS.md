<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Sincronización Automática del Informe PDF
- En producción web, `GET /api/ingenieria/pdf` (`src/app/api/ingenieria/pdf/route.ts`) genera el PDF dinámicamente en cada solicitud desde `src/lib/engineering-data.ts` y los conteos en vivo de PostgreSQL mediante `buildOfficialReportPdf()` (`src/lib/pdf-report.ts`).
- Siempre que se modifiquen funcionalidades, requerimientos o datos en `src/lib/engineering-data.ts`, ejecuta `npm run pdf:sync` (también conectado a `prebuild` en local) para mantener sincronizado el PDF local de entrega en la carpeta padre.
