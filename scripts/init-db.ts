import { ensureDatabaseReady, getDatabaseEngineName, queryOne } from "../src/lib/db";

async function main() {
  console.log(`Inicializando base de datos (${getDatabaseEngineName()})...`);
  await ensureDatabaseReady();
  const stats = await queryOne<{
    productos: number;
    variantes: number;
    usuarios: number;
  }>(`
    SELECT
      (SELECT COUNT(*)::int FROM productos) AS productos,
      (SELECT COUNT(*)::int FROM variantes_sku) AS variantes,
      (SELECT COUNT(*)::int FROM usuarios) AS usuarios
  `);
  console.log("Base de datos lista:", stats);
  process.exit(0);
}

main().catch((err) => {
  console.error("Error inicializando base de datos:", err);
  process.exit(1);
});
