export interface TableColumnDef {
  name: string;
  type: string;
  constraints: string;
  description: string;
}

export interface TableDef {
  id: string;
  label: string;
  group: "identidad" | "catalogo" | "transacciones" | "fidelizacion";
  x: number;
  y: number;
  description: string;
  columns: TableColumnDef[];
}

export const OFFICIAL_PROMPT = `Actúa como un Product Manager experto en aplicaciones móviles y comercio electrónico. Quiero que diseñes la estructura y los requisitos para mi nueva aplicación de e-commerce. Aquí tienes los detalles de mi negocio: Nombre de mi negocio / Idea: Kinetix Activewear — ¿Qué vendemos?: Ropa deportiva técnica (camisetas dry-fit, leggings compresivos, shorts híbridos, hoodies térmicos, tops deportivos) y accesorios fitness (guantes, termos inteligentes, bandas de resistencia y bolsos deportivos) — Público objetivo: Jóvenes y adultos activos de 18 a 35 años (estudiantes universitarios, atletas amateur, entusiastas del gym, running y entrenamiento funcional) — Modelo de negocio: Híbrido Venta Directa (D2C / B2C) + Suscripción VIP ("Club Kinetix" con 15% OFF permanente y envío prioritario gratis). Con esta información, por favor genera una propuesta detallada que incluya el pago. Base de Datos / Funcionalidades clave: Catálogo filtrable, Variantes SKU por talla/color, Carrito persistente, Pasarela de Pagos multi-método (Tarjeta Luhn, Pago Móvil Bs., Transferencia, USDT), Suscripción VIP, Perfil de Usuario con direcciones e historial, Reseñas verificadas y Panel Admin CRUD. Aplicando la metodología Scrum.`;

export const METHODOLOGY_DEEP_DIVE = {
  deductionTitle:
    'Deducción de la Guía: ¿Por qué el título dice "Ágil vs. Waterfall" y la imagen "Scrum vs. Waterfall"?',
  deductionBody:
    "El paradigma Ágil agrupa varios marcos de trabajo iterativos (Scrum, Kanban, XP), mientras que Scrum es el framework concreto más utilizado en la industria para ejecutar proyectos Ágiles mediante Sprints cortos (1–4 semanas). En oposición, Waterfall (Cascada) representa el paradigma Tradicional/Estructurado secuencial. Seleccionar Scrum cumple directamente con el enfoque Ágil aplicado a la construcción incremental del e-commerce.",
  whyScrumForKinetix: [
    "Un comercio electrónico híbrido (D2C + Suscripción VIP) evoluciona rápidamente en UX móvil, promociones, variantes de tallas/colores y reglas de validación en pasarela.",
    "Scrum mitigó riesgos técnicos desde el Sprint 1 probando el catálogo y PostgreSQL temprano, en lugar de descubrir fallas de integración al final como ocurriría en Cascada.",
    "Permitió validar cada incremento en vivo (Storefront → Auth/Carrito/Checkout → Perfil/Admin/Ingeniería) asegurando calidad con Pruebas E2E en cada cierre de Sprint.",
  ],
  scrumRoles: [
    {
      role: "Product Owner (PO)",
      owner: "Roger García (@rgamercm)",
      responsibility:
        "Define la visión de Kinetix Activewear, prioriza el Product Backlog por valor de negocio (HU-01 a HU-11) y valida los Criterios de Aceptación.",
    },
    {
      role: "Scrum Master",
      owner: "Líder de Metodología",
      responsibility:
        "Asegura la aplicación correcta de los Sprints, la comparativa formal frente a Waterfall y la eliminación de bloqueos técnicos/arquitectónicos.",
    },
    {
      role: "Development Team",
      owner: "Ingeniería Full-Stack & QA",
      responsibility:
        "Equipo multidisciplinario encargado de Frontend (React/Next.js), Backend REST, Modelado PostgreSQL 3FN, Seguridad y Despliegue Cloud.",
    },
  ],
  scrumCeremonies: [
    {
      name: "Product Backlog",
      detail: "11 Historias de Usuario priorizadas (59 Story Points totales) trazadas a RF-01..RF-12.",
    },
    {
      name: "Sprint Planning",
      detail: "División en 4 Sprints incrementales con meta entregable y verificable.",
    },
    {
      name: "Sprint Review & DoD",
      detail: "Cada Sprint cierra solo tras superar typecheck, ESLint, pruebas unitarias/BD y pruebas E2E.",
    },
    {
      name: "Sprint Retrospective",
      detail: "Endurecimiento continuo (bloqueo `pg_advisory_xact_lock`, tasa BCV en vivo, conciliación Admin y reversión atómica de stock).",
    },
  ],
};

export const VIABILITIES = [
  {
    title: "Viabilidad Técnica",
    status: "Aprobada",
    detail:
      "Stack Next.js App Router + React 19 + Tailwind CSS + PostgreSQL estándar (PGlite local / Neon PostgreSQL en nube). Cero licencias pagas y portabilidad total.",
  },
  {
    title: "Viabilidad Económica",
    status: "$0 USD Costo",
    detail:
      "Alojamiento gratuito en Vercel Hobby, repositorio en GitHub (@rgamercm) y PostgreSQL gratuito en Neon sin tarjeta de crédito ni comisiones por venta.",
  },
  {
    title: "Viabilidad de Mercado",
    status: "Alta Demanda",
    detail:
      "El segmento athleisure 18–35 años combina compras puntuales con fidelización Club VIP (-15% y envío gratis), elevando recurrencia y ticket promedio.",
  },
  {
    title: "Viabilidad Legal",
    status: "Cumplimiento",
    detail:
      "Contraseñas con scrypt + salt, JWT en cookies HttpOnly/Secure, SQL parametrizado y pasarela simulada educativa sin almacenar CVV ni datos bancarios reales.",
  },
  {
    title: "Viabilidad Operativa",
    status: "Óptima",
    detail:
      "UX mobile-first de adopción inmediata para clientes y Panel Admin CRUD para gestionar productos, variantes SKU, pedidos y KPIs sin tocar código SQL.",
  },
  {
    title: "Viabilidad Temporal",
    status: "En Plazo",
    detail:
      "Ejecución organizada en 4 Sprints incrementales dentro de la ventana oficial de la evaluación (19 nov – 04 dic 2026).",
  },
];

export const STRUCTURED_PROPOSAL = {
  modules: [
    {
      code: "KA-100",
      name: "Storefront y Catálogo Técnico",
      route: "/ · /producto/[slug]",
      detail:
        "Hero de alto impacto, filtros combinados (categoría, género, talla, búsqueda en vivo, ordenamiento), conmutador USD / Bs., matriz interactiva Color/Talla/SKU con stock real y reseñas verificadas.",
    },
    {
      code: "KA-200",
      name: "Suscripción Club Kinetix VIP",
      route: "/vip",
      detail:
        "Planes Mensual ($14.99) y Trimestral ($39.99) en PostgreSQL que aplican 15% OFF + envío gratis. Activación inmediata con Tarjeta (Luhn) y en revisión Admin para Pago Móvil, Transferencia o USDT.",
    },
    {
      code: "KA-300",
      name: "Carrito Persistente & Pasarela Multi-método",
      route: "/checkout · /pedidos/[id] · /api/tasa-bcv",
      detail:
        "Carrito sincronizado en BD (fusión invitado → usuario), tasa oficial BCV diaria en vivo, cupones, transacciones ACID con devolución atómica de stock al rechazar/cancelar y recibo imprimible.",
    },
    {
      code: "KA-400",
      name: "Identidad, Perfil y Seguimiento",
      route: "/auth · /perfil",
      detail:
        "Registro e inicio de sesión con scrypt + JWT HttpOnly, libreta de direcciones (1:N), estado de membresía VIP (activa/en revisión) y línea de tiempo en vivo del pedido.",
    },
    {
      code: "KA-500",
      name: "Panel Administrativo CRUD & Conciliación",
      route: "/admin · /api/admin/suscripciones",
      detail:
        "Acceso exclusivo rol admin: KPIs en vivo, bandeja de conciliación para aprobar o rechazar pagos (Pago Móvil/Transf./USDT) y membresías VIP pendientes con reversión automática de stock, más CRUD de productos/SKUs.",
    },
    {
      code: "KA-600",
      name: "Ingeniería del Proyecto (Académico + PDF en Vivo)",
      route: "/ingenieria · /api/ingenieria/pdf",
      detail:
        "Módulo discreto para evaluación docente: comparativa Scrum vs. Waterfall, viabilidades, RF/RNF, cómo se construyó, DER interactivo SVG y visor/descarga de Informe PDF sincronizado automáticamente con cada actualización.",
    },
  ],
  paymentMethods: [
    {
      method: "Tarjeta de Crédito / Débito (Simulada)",
      validation: "Algoritmo de Luhn + fecha MM/AA vigente + CVV 3–4 dígitos",
      behavior:
        "Único canal con aprobación instantánea (`aprobado` / `pagado` en órdenes y `activa` al instante en Club VIP), guarda últimos 4 dígitos y genera AUTH.",
    },
    {
      method: "Pago Móvil (Bolívares VES · BCV en Vivo)",
      validation: "Banco emisor, teléfono venezolano válido y referencia ≥ 6 dígitos",
      behavior:
        "Calcula el monto exacto en Bs. usando `/api/tasa-bcv` del día y crea la orden (`pendiente`) o VIP (`pendiente`) con pago `verificando` hasta que Administración lo apruebe o rechace.",
    },
    {
      method: "Transferencia Bancaria",
      validation: "Banco origen y número de comprobante",
      behavior:
        "Crea la orden o solicitud VIP en estado `pendiente` y pago `verificando` hasta conciliación del administrador en `/admin`.",
    },
    {
      method: "Cripto Billetera (USDT TRC20/BEP20)",
      validation: "Hash TxID / referencia de red",
      behavior:
        "Registra el pago en `USDT` como `verificando` (`pendiente`) hasta validación del TxID en `/admin`.",
    },
  ],
};

export const FUNCTIONAL_REQUIREMENTS = [
  { id: "RF-01", title: "Gestión de Catálogo", detail: "Listar productos activos con búsqueda textual, filtro por categoría, género, talla, ordenamiento y selector de moneda USD / USD+Bs / Bs." },
  { id: "RF-02", title: "Variantes SKU y Stock Real", detail: "Cada producto gestiona variantes (talla, color, SKU, stock) impidiendo agregar o comprar más unidades que las disponibles." },
  { id: "RF-03", title: "Registro y Autenticación Segura", detail: "Registro y login con contraseña hasheada (scrypt + salt), cookie JWT HttpOnly y cierre de sesión." },
  { id: "RF-04", title: "Carrito Persistente + Fusión", detail: "CRUD de ítems sincronizado en PostgreSQL con fusión automática de carrito invitado al iniciar sesión o registrarse." },
  { id: "RF-05", title: "Cupones y Descuento VIP", detail: "Validación server-side de cupones (porcentaje/fijo, mínimo de compra) más 15% OFF y envío gratis automático para Club VIP activo." },
  { id: "RF-06", title: "Checkout ACID y Reversión de Stock", detail: "Reserva y descuento atómico en `variantes_sku` al crear pedido, y devolución automática e idempotente del stock (`stock_devuelto`) si Administración rechaza o cancela." },
  { id: "RF-07", title: "Pasarela Multi-método & Tasa BCV", detail: "Procesamiento validado en servidor para Tarjeta Luhn (inmediata) vs Pago Móvil con tasa BCV oficial diaria (`/api/tasa-bcv`), Transferencia y USDT (en revisión Admin)." },
  { id: "RF-08", title: "Gestión de Suscripción VIP", detail: "Activación inmediata con Tarjeta y diferida (`pendiente`) para Pago Móvil/Transf./USDT hasta aprobación Admin en `/vip` y `/admin`." },
  { id: "RF-09", title: "Perfil, Direcciones y Tracking", detail: "Gestión de direcciones de envío (1:N), historial privado de compras y comprobante imprimible `/pedidos/[id]` con detalle de tasa BCV." },
  { id: "RF-10", title: "Reseñas Verificadas", detail: "Publicación de calificaciones (1–5 estrellas) y comentarios por producto con actualización de promedio." },
  { id: "RF-11", title: "Panel Administrativo CRUD & Conciliación", detail: "Ruta protegida por rol admin con KPIs, bandeja de conciliación de pagos/VIP pendientes, devolución de stock al rechazar y CRUD productos/SKU." },
  { id: "RF-12", title: "Apartado Ingeniería y PDF en Vivo", detail: "Documentación viva integrada en /ingenieria con Scrum vs. Waterfall, RF/RNF, DER 3FN y generación dinámica del Informe PDF (/api/ingenieria/pdf) visualizable y descargable." },
];

export const NON_FUNCTIONAL_REQUIREMENTS = [
  { id: "RNF-01", title: "Usabilidad y Diseño Responsivo", detail: "Interfaz mobile-first adaptable desde 360px/390px hasta escritorio sin desbordamiento horizontal." },
  { id: "RNF-02", title: "Seguridad de Datos y Sesiones", detail: "Hashing scrypt con salt, cookies HttpOnly + Secure en HTTPS, consultas SQL 100% parametrizadas y control RBAC (401/403)." },
  { id: "RNF-03", title: "Integridad Transaccional", detail: "Uso de transacciones BEGIN/COMMIT/ROLLBACK y bloqueo de inicialización `pg_advisory_xact_lock`." },
  { id: "RNF-04", title: "Portabilidad y Costo Cero", detail: "Adaptador dual SQL estándar: PGlite WASM en local sin configuración y PostgreSQL Cloud (`pg`) en Neon + Vercel Free." },
  { id: "RNF-05", title: "Arquitectura en 3 Capas", detail: "Separación desacoplada entre Presentación (React/Next), Lógica de Negocio (API Routes) y Acceso a Datos (`db.ts`/`domain.ts`)." },
];

export const HOW_IT_WAS_BUILT_STEPS = [
  {
    phase: "Fase 1 · Ideación y Prompt PM",
    summary:
      "Se seleccionó el nicho Kinetix Activewear, se completaron todos los corchetes del Prompt Oficial de la guía y se dedujo el uso de Scrum (Ágil) frente a Waterfall.",
  },
  {
    phase: "Fase 2 · Viabilidad y BD 3FN",
    summary:
      "Se evaluaron las 6 viabilidades (técnica, económica $0, mercado, legal, operativa y temporal) y se diseñó el esquema SQL de 13 tablas normalizadas en 3FN.",
  },
  {
    phase: "Sprint 1 · Storefront y Ficha SKU",
    summary:
      "Construcción del catálogo público `/`, filtros combinados en `/api/productos`, generación de assets locales en `public/products/` y ficha técnica `/producto/[slug]`.",
  },
  {
    phase: "Sprint 2 · Auth, VIP y Pasarela",
    summary:
      "Autenticación JWT con fusión de carrito invitado, membresía Club Kinetix VIP (-15% + envío gratis), cupones y pasarela multi-método con transacciones ACID.",
  },
  {
    phase: "Sprint 3 · Admin, Perfil e Ingeniería",
    summary:
      "Historial y recibo imprimible `/pedidos/[id]`, Panel Admin CRUD `/admin` con KPIs en tiempo real y módulo académico `/ingenieria`.",
  },
  {
    phase: "Sprint 4 · Tasa BCV, Conciliación y UX",
    summary:
      "Rediseño superior con tasa BCV diaria oficial (`/api/tasa-bcv`), selector `USD / USD+Bs / Bs`, revisión Admin de pagos/VIP no-tarjeta y devolución atómica de stock al rechazar o cancelar.",
  },
  {
    phase: "Fase Final · QA Integral, PDF Dinámico y Nube",
    summary:
      "Verificación automatizada (`tsc`, ESLint, `npm test` 7/7, 12 bloques E2E en `qa-full-suite.mjs`), PDF dinámico (`/api/ingenieria/pdf`) en `/ingenieria`, GitHub `@rgamercm`, Neon y Vercel (`https://kinetix-activewear.vercel.app`).",
  },
];

export const TEACHER_EVALUATION_GUIDE = [
  {
    criterion: "Prompt Oficial Completado & Propuesta PM",
    where: "Pestaña Prompt, Propuesta & Viabilidad",
    verification: "Prompt copiable con todos los campos rellenados + módulos KA-100..600 y flujo de pagos.",
  },
  {
    criterion: "Comparativa Scrum vs. Waterfall (PGA Sem. 9)",
    where: "Pestaña Scrum vs. Waterfall",
    verification: "Deducción Ágil/Scrum vs. Cascada, ciclo iterativo de la guía, cuándo usar cada uno y roles.",
  },
  {
    criterion: "Estudio de Viabilidad (Clase #2)",
    where: "Pestaña Prompt, Propuesta & Viabilidad",
    verification: "Las 6 dimensiones aprobadas operando en stack gratuito ($0 USD).",
  },
  {
    criterion: "Requerimientos & Diccionario 3FN (PGA Sem. 11)",
    where: "Pestañas Requerimientos y DER 3FN & Diccionario",
    verification: "Lista completa RF-01..12, RNF-01..05 y diagrama SVG interactivo con las 13 tablas PostgreSQL.",
  },
  {
    criterion: "Informe PDF Oficial Actualizado en Vivo",
    where: "Pestaña Informe PDF y /api/ingenieria/pdf",
    verification: "Visualización embebida y descarga automática sincronizada con la última versión del código y BD.",
  },
  {
    criterion: "App Full-Stack Operativa en Internet",
    where: "Tienda / · /vip · /checkout · /admin · /api/health",
    verification: "Conectada a Neon PostgreSQL Cloud con acceso demo en 1 clic desde /auth.",
  },
];

export const SCRUM_SPRINT_BACKLOG = [
  {
    sprint: "Sprint 1",
    goal: "Catálogo Técnico, Storefront y Ficha SKU",
    items: [
      {
        id: "HU-01",
        title: "Catálogo filtrable por categoría, género, talla y búsqueda",
        pts: 5,
        status: "Completado",
      },
      {
        id: "HU-02",
        title: "Ficha de producto con selector Color/Talla, stock real y reseñas",
        pts: 5,
        status: "Completado",
      },
    ],
  },
  {
    sprint: "Sprint 2",
    goal: "Identidad, Carrito Persistente, Club VIP y Pasarela de Pagos",
    items: [
      {
        id: "HU-03",
        title: "Registro, login JWT HttpOnly y fusión automática de carrito invitado",
        pts: 5,
        status: "Completado",
      },
      {
        id: "HU-04",
        title: "Carrito persistente en PostgreSQL y motor de cupones",
        pts: 5,
        status: "Completado",
      },
      {
        id: "HU-05",
        title: "Suscripción Club Kinetix VIP (-15% automático + envío gratis)",
        pts: 5,
        status: "Completado",
      },
      {
        id: "HU-06",
        title: "Checkout ACID multi-método (Tarjeta Luhn, Pago Móvil, Transf., USDT)",
        pts: 8,
        status: "Completado",
      },
    ],
  },
  {
    sprint: "Sprint 3",
    goal: "Trazabilidad, Panel Admin e Ingeniería del Proyecto",
    items: [
      {
        id: "HU-07",
        title: "Perfil de usuario, direcciones y comprobante imprimible de pedido",
        pts: 5,
        status: "Completado",
      },
      {
        id: "HU-08",
        title: "Panel Administrativo CRUD de inventario, órdenes y KPIs",
        pts: 8,
        status: "Completado",
      },
      {
        id: "HU-09",
        title: "Sección discreta Ingeniería del Proyecto (Scrum, DER 3FN, DD y PDF)",
        pts: 3,
        status: "Completado",
      },
    ],
  },
  {
    sprint: "Sprint 4",
    goal: "Tasa BCV en Vivo, Conciliación Admin y Reversión de Stock",
    items: [
      {
        id: "HU-10",
        title: "Top Bar rediseñada con tasa oficial BCV diaria (/api/tasa-bcv) y selector USD / USD+Bs / Bs.",
        pts: 5,
        status: "Completado",
      },
      {
        id: "HU-11",
        title: "Bandeja Admin de conciliación (Pago Móvil/Transf./USDT y VIP diferido) con reversión atómica de stock",
        pts: 8,
        status: "Completado",
      },
    ],
  },
];

export const DATA_DICTIONARY_TABLES: TableDef[] = [
  {
    id: "usuarios",
    label: "usuarios",
    group: "identidad",
    x: 40,
    y: 40,
    description: "Credenciales de clientes y administradores con hash scrypt y rol.",
    columns: [
      { name: "id", type: "SERIAL", constraints: "PK", description: "ID único autoincremental" },
      { name: "nombre", type: "VARCHAR(100)", constraints: "NOT NULL", description: "Nombre completo" },
      { name: "email", type: "VARCHAR(150)", constraints: "UNIQUE, NOT NULL", description: "Correo de acceso" },
      { name: "password_hash", type: "TEXT", constraints: "NOT NULL", description: "Salt + Hash scrypt" },
      { name: "telefono", type: "VARCHAR(30)", constraints: "NULLABLE", description: "Teléfono / Pago Móvil" },
      { name: "rol", type: "VARCHAR(20)", constraints: "CHECK ('cliente','admin')", description: "Rol de autorización" },
      { name: "creado_en", type: "TIMESTAMPTZ", constraints: "DEFAULT NOW()", description: "Fecha de registro" },
    ],
  },
  {
    id: "direcciones",
    label: "direcciones",
    group: "identidad",
    x: 40,
    y: 170,
    description: "Direcciones de envío guardadas por cada usuario (relación 1:N).",
    columns: [
      { name: "id", type: "SERIAL", constraints: "PK", description: "ID de dirección" },
      { name: "usuario_id", type: "INTEGER", constraints: "FK → usuarios.id", description: "Propietario" },
      { name: "alias", type: "VARCHAR(50)", constraints: "NOT NULL", description: "Casa / Gym / Oficina" },
      { name: "destinatario", type: "VARCHAR(100)", constraints: "NOT NULL", description: "Persona que recibe" },
      { name: "telefono", type: "VARCHAR(30)", constraints: "NOT NULL", description: "Contacto de entrega" },
      { name: "ciudad", type: "VARCHAR(80)", constraints: "NOT NULL", description: "Ciudad destino" },
      { name: "estado", type: "VARCHAR(80)", constraints: "NOT NULL", description: "Estado / Región" },
      { name: "linea_direccion", type: "TEXT", constraints: "NOT NULL", description: "Dirección detallada" },
      { name: "codigo_postal", type: "VARCHAR(20)", constraints: "DEFAULT ''", description: "Zona postal" },
      { name: "es_principal", type: "BOOLEAN", constraints: "DEFAULT FALSE", description: "Dirección predeterminada" },
    ],
  },
  {
    id: "suscripciones_vip",
    label: "suscripciones_vip",
    group: "fidelizacion",
    x: 40,
    y: 300,
    description: "Membresías Club Kinetix VIP con descuento 15% y envío gratuito.",
    columns: [
      { name: "id", type: "SERIAL", constraints: "PK", description: "ID suscripción" },
      { name: "usuario_id", type: "INTEGER", constraints: "FK → usuarios.id", description: "Miembro VIP" },
      { name: "plan", type: "VARCHAR(30)", constraints: "CHECK ('mensual','trimestral')", description: "Periodicidad" },
      { name: "precio_usd", type: "NUMERIC(10,2)", constraints: "NOT NULL", description: "Tarifa pagada" },
      { name: "descuento_pct", type: "INTEGER", constraints: "DEFAULT 15", description: "% descuento automático" },
      { name: "envio_gratis", type: "BOOLEAN", constraints: "DEFAULT TRUE", description: "Exoneración de flete" },
      { name: "estado", type: "VARCHAR(20)", constraints: "CHECK ('pendiente','activa','cancelada','rechazada')", description: "Vigencia o revisión Admin" },
      { name: "metodo_pago", type: "VARCHAR(40)", constraints: "NOT NULL", description: "Medio de afiliación" },
      { name: "referencia_pago", type: "VARCHAR(80)", constraints: "NOT NULL", description: "Comprobante VIP" },
      { name: "banco", type: "VARCHAR(80)", constraints: "NULLABLE", description: "Banco reporte pago" },
      { name: "moneda_local", type: "VARCHAR(10)", constraints: "DEFAULT 'USD'", description: "USD / VES / USDT" },
      { name: "monto_local", type: "NUMERIC(12,2)", constraints: "NULLABLE", description: "Monto convertido Bs." },
      { name: "tasa_bcv", type: "NUMERIC(12,4)", constraints: "NULLABLE", description: "Tasa BCV del día" },
      { name: "comprobante_json", type: "JSONB", constraints: "DEFAULT '{}'", description: "Metadatos verificación" },
      { name: "fecha_inicio", type: "TIMESTAMPTZ", constraints: "DEFAULT NOW()", description: "Inicio del ciclo" },
      { name: "fecha_fin", type: "TIMESTAMPTZ", constraints: "NOT NULL", description: "Expiración del ciclo" },
    ],
  },
  {
    id: "categorias",
    label: "categorias",
    group: "catalogo",
    x: 290,
    y: 40,
    description: "Taxonomía oficial de líneas deportivas Kinetix.",
    columns: [
      { name: "id", type: "SERIAL", constraints: "PK", description: "ID categoría" },
      { name: "nombre", type: "VARCHAR(80)", constraints: "NOT NULL", description: "Nombre visible" },
      { name: "slug", type: "VARCHAR(80)", constraints: "UNIQUE, NOT NULL", description: "Identificador URL" },
      { name: "descripcion", type: "TEXT", constraints: "NOT NULL", description: "Resumen de línea" },
    ],
  },
  {
    id: "productos",
    label: "productos",
    group: "catalogo",
    x: 290,
    y: 165,
    description: "Maestro de prendas y equipamiento deportivo.",
    columns: [
      { name: "id", type: "SERIAL", constraints: "PK", description: "ID producto" },
      { name: "categoria_id", type: "INTEGER", constraints: "FK → categorias.id", description: "Categoría padre" },
      { name: "nombre", type: "VARCHAR(140)", constraints: "NOT NULL", description: "Nombre comercial" },
      { name: "slug", type: "VARCHAR(140)", constraints: "UNIQUE, NOT NULL", description: "Slug URL amigable" },
      { name: "descripcion", type: "TEXT", constraints: "NOT NULL", description: "Detalle de la prenda" },
      { name: "especificaciones", type: "JSONB", constraints: "DEFAULT '{}'", description: "Ficha técnica textil" },
      { name: "precio_usd", type: "NUMERIC(10,2)", constraints: "CHECK >= 0", description: "Precio base USD" },
      { name: "genero", type: "VARCHAR(20)", constraints: "CHECK ('Mujer','Hombre','Unisex')", description: "Segmento" },
      { name: "imagen_url", type: "TEXT", constraints: "NOT NULL", description: "Asset de producto" },
      { name: "destacado", type: "BOOLEAN", constraints: "DEFAULT FALSE", description: "Prioridad en portada" },
      { name: "activo", type: "BOOLEAN", constraints: "DEFAULT TRUE", description: "Visible en catálogo" },
      { name: "creado_en", type: "TIMESTAMPTZ", constraints: "DEFAULT NOW()", description: "Fecha de alta" },
    ],
  },
  {
    id: "variantes_sku",
    label: "variantes_sku",
    group: "catalogo",
    x: 290,
    y: 300,
    description: "Unidades exactas por talla, color y stock físico en 3FN.",
    columns: [
      { name: "id", type: "SERIAL", constraints: "PK", description: "ID variante" },
      { name: "producto_id", type: "INTEGER", constraints: "FK → productos.id", description: "Producto padre" },
      { name: "sku", type: "VARCHAR(50)", constraints: "UNIQUE, NOT NULL", description: "Código único SKU" },
      { name: "talla", type: "VARCHAR(20)", constraints: "NOT NULL", description: "XS / S / M / L / XL / Única" },
      { name: "color", type: "VARCHAR(40)", constraints: "NOT NULL", description: "Nombre del color" },
      { name: "color_hex", type: "VARCHAR(10)", constraints: "DEFAULT '#18181B'", description: "Color visual HEX" },
      { name: "stock", type: "INTEGER", constraints: "CHECK >= 0", description: "Inventario disponible" },
    ],
  },
  {
    id: "resenas",
    label: "resenas",
    group: "fidelizacion",
    x: 290,
    y: 420,
    description: "Valoraciones de 1 a 5 estrellas por usuario y producto.",
    columns: [
      { name: "id", type: "SERIAL", constraints: "PK", description: "ID reseña" },
      { name: "producto_id", type: "INTEGER", constraints: "FK → productos.id", description: "Prenda evaluada" },
      { name: "usuario_id", type: "INTEGER", constraints: "FK → usuarios.id", description: "Autor" },
      { name: "calificacion", type: "INTEGER", constraints: "CHECK 1..5", description: "Puntuación" },
      { name: "comentario", type: "TEXT", constraints: "NOT NULL", description: "Opinión escrita" },
      { name: "creado_en", type: "TIMESTAMPTZ", constraints: "DEFAULT NOW()", description: "Fecha de reseña" },
    ],
  },
  {
    id: "carritos",
    label: "carritos",
    group: "transacciones",
    x: 560,
    y: 40,
    description: "Sesión de compra activa por usuario o token de invitado.",
    columns: [
      { name: "id", type: "SERIAL", constraints: "PK", description: "ID carrito" },
      { name: "usuario_id", type: "INTEGER", constraints: "UNIQUE FK → usuarios.id", description: "Usuario dueño" },
      { name: "session_token", type: "VARCHAR(80)", constraints: "UNIQUE", description: "Token invitado" },
      { name: "actualizado_en", type: "TIMESTAMPTZ", constraints: "DEFAULT NOW()", description: "Última actividad" },
    ],
  },
  {
    id: "carrito_items",
    label: "carrito_items",
    group: "transacciones",
    x: 560,
    y: 165,
    description: "Ítems temporales del carrito enlazados a variantes SKU.",
    columns: [
      { name: "id", type: "SERIAL", constraints: "PK", description: "ID línea" },
      { name: "carrito_id", type: "INTEGER", constraints: "FK → carritos.id", description: "Carrito padre" },
      { name: "variante_id", type: "INTEGER", constraints: "FK → variantes_sku.id", description: "SKU elegido" },
      { name: "cantidad", type: "INTEGER", constraints: "CHECK > 0", description: "Unidades" },
    ],
  },
  {
    id: "cupones",
    label: "cupones",
    group: "fidelizacion",
    x: 560,
    y: 420,
    description: "Códigos promocionales de descuento porcentual o monto fijo.",
    columns: [
      { name: "id", type: "SERIAL", constraints: "PK", description: "ID cupón" },
      { name: "codigo", type: "VARCHAR(40)", constraints: "UNIQUE, NOT NULL", description: "Ej. KINETIX10" },
      { name: "tipo", type: "VARCHAR(20)", constraints: "CHECK ('porcentaje','fijo')", description: "Modalidad" },
      { name: "valor", type: "NUMERIC(10,2)", constraints: "CHECK > 0", description: "Porcentaje o monto USD" },
      { name: "minimo_usd", type: "NUMERIC(10,2)", constraints: "DEFAULT 0", description: "Compra mínima" },
      { name: "activo", type: "BOOLEAN", constraints: "DEFAULT TRUE", description: "Habilitado" },
      { name: "expira_en", type: "TIMESTAMPTZ", constraints: "NULLABLE", description: "Fecha de vencimiento" },
    ],
  },
  {
    id: "pedidos",
    label: "pedidos",
    group: "transacciones",
    x: 800,
    y: 100,
    description: "Cabecera de orden confirmada con snapshot histórico de dirección y descuentos.",
    columns: [
      { name: "id", type: "SERIAL", constraints: "PK", description: "ID orden" },
      { name: "codigo_orden", type: "VARCHAR(30)", constraints: "UNIQUE, NOT NULL", description: "Ej. KX-2026-..." },
      { name: "usuario_id", type: "INTEGER", constraints: "FK → usuarios.id", description: "Comprador" },
      { name: "direccion_id", type: "INTEGER", constraints: "FK → direcciones.id", description: "Dirección referenciada" },
      { name: "direccion_snapshot", type: "JSONB", constraints: "NOT NULL", description: "Copia inmutable envío" },
      { name: "cupon_codigo", type: "VARCHAR(40)", constraints: "NULLABLE", description: "Cupón aplicado" },
      { name: "subtotal_usd", type: "NUMERIC(10,2)", constraints: "NOT NULL", description: "Subtotal bruto" },
      { name: "descuento_vip_usd", type: "NUMERIC(10,2)", constraints: "DEFAULT 0", description: "Ahorro Club VIP" },
      { name: "descuento_cupon_usd", type: "NUMERIC(10,2)", constraints: "DEFAULT 0", description: "Ahorro por cupón" },
      { name: "envio_usd", type: "NUMERIC(10,2)", constraints: "DEFAULT 0", description: "Costo de envío" },
      { name: "total_usd", type: "NUMERIC(10,2)", constraints: "NOT NULL", description: "Total liquidado" },
      { name: "estado", type: "VARCHAR(30)", constraints: "CHECK 6 estados", description: "Ciclo logístico" },
      { name: "stock_devuelto", type: "BOOLEAN", constraints: "DEFAULT FALSE", description: "Control idempotente reintegro SKU" },
      { name: "creado_en", type: "TIMESTAMPTZ", constraints: "DEFAULT NOW()", description: "Fecha de compra" },
    ],
  },
  {
    id: "pedido_items",
    label: "pedido_items",
    group: "transacciones",
    x: 800,
    y: 250,
    description: "Detalle histórico de productos y precios congelados al momento de compra.",
    columns: [
      { name: "id", type: "SERIAL", constraints: "PK", description: "ID detalle" },
      { name: "pedido_id", type: "INTEGER", constraints: "FK → pedidos.id", description: "Orden padre" },
      { name: "variante_id", type: "INTEGER", constraints: "FK → variantes_sku.id", description: "SKU descontado" },
      { name: "nombre_producto", type: "VARCHAR(140)", constraints: "NOT NULL", description: "Nombre histórico" },
      { name: "sku", type: "VARCHAR(50)", constraints: "NOT NULL", description: "SKU histórico" },
      { name: "talla", type: "VARCHAR(20)", constraints: "NOT NULL", description: "Talla comprada" },
      { name: "color", type: "VARCHAR(40)", constraints: "NOT NULL", description: "Color comprado" },
      { name: "cantidad", type: "INTEGER", constraints: "CHECK > 0", description: "Cantidad comprada" },
      { name: "precio_unitario_usd", type: "NUMERIC(10,2)", constraints: "NOT NULL", description: "Precio congelado" },
      { name: "subtotal_usd", type: "NUMERIC(10,2)", constraints: "NOT NULL", description: "Total de línea" },
    ],
  },
  {
    id: "pagos",
    label: "pagos",
    group: "transacciones",
    x: 800,
    y: 390,
    description: "Transacciones de la pasarela multi-método vinculadas 1:1 al pedido.",
    columns: [
      { name: "id", type: "SERIAL", constraints: "PK", description: "ID transacción" },
      { name: "pedido_id", type: "INTEGER", constraints: "UNIQUE FK → pedidos.id", description: "Orden pagada" },
      { name: "metodo", type: "VARCHAR(40)", constraints: "tarjeta|pago_movil|transferencia|cripto_usdt", description: "Canal de pago" },
      { name: "monto_usd", type: "NUMERIC(10,2)", constraints: "NOT NULL", description: "Equivalente USD" },
      { name: "moneda_local", type: "VARCHAR(10)", constraints: "DEFAULT 'USD'", description: "USD / VES / USDT" },
      { name: "monto_local", type: "NUMERIC(12,2)", constraints: "NOT NULL", description: "Monto en moneda pago" },
      { name: "referencia", type: "VARCHAR(100)", constraints: "NOT NULL", description: "Autorización / Ref." },
      { name: "ultimos_4", type: "VARCHAR(4)", constraints: "NULLABLE", description: "Últimos 4 tarjeta" },
      { name: "banco", type: "VARCHAR(80)", constraints: "NULLABLE", description: "Banco emisor" },
      { name: "estado", type: "VARCHAR(20)", constraints: "aprobado|verificando|rechazado", description: "Estado financiero" },
      { name: "comprobante_json", type: "JSONB", constraints: "DEFAULT '{}'", description: "Metadatos recibo" },
      { name: "pagado_en", type: "TIMESTAMPTZ", constraints: "DEFAULT NOW()", description: "Marca temporal pago" },
    ],
  },
];
