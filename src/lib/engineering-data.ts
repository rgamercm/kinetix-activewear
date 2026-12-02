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

export const OFFICIAL_PROMPT = `Actúa como un Product Manager experto en aplicaciones móviles y comercio electrónico. Quiero que diseñes la estructura y los requisitos para mi nueva aplicación de e-commerce. Aquí tienes los detalles de mi negocio: Nombre de mi negocio / Idea: Kinetix Activewear — ¿Qué vendemos?: Ropa deportiva técnica (camisetas dry-fit, leggings compresivos, shorts híbridos, hoodies térmicos, tops deportivos) y accesorios fitness — Público objetivo: Jóvenes y adultos activos de 18 a 35 años (estudiantes, entusiastas del gym, running y entrenamiento funcional) — Modelo de negocio: Híbrido Venta Directa (D2C) + Suscripción VIP ("Club Kinetix" con 15% OFF permanente y envío gratis). Con esta información, por favor genera una propuesta detallada que incluya el pago. Base de Datos / Funcionalidades clave: Catálogo filtrable, Variantes SKU por talla/color, Carrito persistente, Pasarela de Pagos multi-método (Tarjeta, Pago Móvil, Transferencia, USDT), Suscripción VIP, Perfil de Usuario, Seguimiento de Pedidos, Reseñas y Panel Admin. Aplicando la metodología Scrum.`;

export const VIABILITIES = [
  {
    title: "Viabilidad Técnica",
    status: "Aprobada",
    detail:
      "Stack Next.js App Router + React + Tailwind CSS + PostgreSQL estándar (PGlite local / Neon-Supabase nube). Cero licencias pagas y portabilidad total.",
  },
  {
    title: "Viabilidad Económica",
    status: "$0 USD Costo",
    detail:
      "Alojamiento gratuito en Vercel Hobby, repositorio en GitHub (@rgamercm) y base de datos PostgreSQL gratuita en Neon/Supabase sin tarjeta de crédito.",
  },
  {
    title: "Viabilidad de Mercado",
    status: "Alta Demanda",
    detail:
      "El segmento athleisure 18–35 años combina compras recurrentes con fidelización Club VIP, elevando la retención frente a tiendas tradicionales.",
  },
  {
    title: "Viabilidad Legal",
    status: "Cumplimiento",
    detail:
      "Contraseñas con scrypt + salt, sesiones JWT HttpOnly, SQL parametrizado y pasarela simulada educativa sin almacenar CVV ni datos bancarios reales.",
  },
  {
    title: "Viabilidad Operativa",
    status: "Óptima",
    detail:
      "UX mobile-first de adopción inmediata para compradores y panel administrativo CRUD sin necesidad de conocimientos SQL.",
  },
  {
    title: "Viabilidad Temporal",
    status: "En Plazo",
    detail:
      "Ejecución organizada en 3 Sprints incrementales dentro del lapso oficial de la evaluación (19 nov – 04 dic 2026).",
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
        title: "Sección discreta Ingeniería del Proyecto (Scrum, DER 3FN y DD)",
        pts: 3,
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
      { name: "id", type: "SERIAL", constraints: "PK", description: "ID único" },
      { name: "nombre", type: "VARCHAR(100)", constraints: "NOT NULL", description: "Nombre completo" },
      { name: "email", type: "VARCHAR(150)", constraints: "UNIQUE, NOT NULL", description: "Correo de acceso" },
      { name: "password_hash", type: "TEXT", constraints: "NOT NULL", description: "Salt + Hash scrypt" },
      { name: "rol", type: "VARCHAR(20)", constraints: "CHECK ('cliente','admin')", description: "Rol de autorización" },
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
      { name: "ciudad / estado", type: "VARCHAR(80)", constraints: "NOT NULL", description: "Ubicación" },
      { name: "linea_direccion", type: "TEXT", constraints: "NOT NULL", description: "Dirección detallada" },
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
      { name: "usuario_id", type: "INTEGER", constraints: "FK → usuarios.id", description: "Miembro" },
      { name: "plan", type: "VARCHAR(30)", constraints: "CHECK ('mensual','trimestral')", description: "Periodicidad" },
      { name: "precio_usd", type: "NUMERIC(10,2)", constraints: "NOT NULL", description: "Tarifa pagada" },
      { name: "estado", type: "VARCHAR(20)", constraints: "CHECK ('activa','cancelada')", description: "Vigencia" },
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
      { name: "precio_usd", type: "NUMERIC(10,2)", constraints: "CHECK >= 0", description: "Precio base USD" },
      { name: "especificaciones", type: "JSONB", constraints: "NOT NULL", description: "Ficha textil" },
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
      { name: "talla / color", type: "VARCHAR", constraints: "NOT NULL", description: "Atributos físicos" },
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
      { name: "codigo", type: "VARCHAR(40)", constraints: "UNIQUE", description: "Código ej. KINETIX10" },
      { name: "tipo / valor", type: "VARCHAR / NUMERIC", constraints: "CHECK > 0", description: "Porcentaje o fijo" },
      { name: "minimo_usd", type: "NUMERIC(10,2)", constraints: "DEFAULT 0", description: "Compra mínima" },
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
      { name: "codigo_orden", type: "VARCHAR(30)", constraints: "UNIQUE", description: "Ej. KX-2026-..." },
      { name: "usuario_id", type: "INTEGER", constraints: "FK → usuarios.id", description: "Comprador" },
      { name: "direccion_snapshot", type: "JSONB", constraints: "NOT NULL", description: "Copia inmutable envío" },
      { name: "total_usd", type: "NUMERIC(10,2)", constraints: "NOT NULL", description: "Total liquidado" },
      { name: "estado", type: "VARCHAR(30)", constraints: "CHECK 6 estados", description: "Ciclo logístico" },
    ],
  },
  {
    id: "pedido_items",
    label: "pedido_items",
    group: "transacciones",
    x: 800,
    y: 250,
    description: "Detalle histórico de productos y precios al momento de compra.",
    columns: [
      { name: "id", type: "SERIAL", constraints: "PK", description: "ID detalle" },
      { name: "pedido_id", type: "INTEGER", constraints: "FK → pedidos.id", description: "Orden padre" },
      { name: "variante_id", type: "INTEGER", constraints: "FK → variantes_sku.id", description: "SKU descontado" },
      { name: "cantidad", type: "INTEGER", constraints: "CHECK > 0", description: "Cantidad comprada" },
      { name: "precio_unitario_usd", type: "NUMERIC(10,2)", constraints: "NOT NULL", description: "Precio congelado" },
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
      { name: "metodo", type: "VARCHAR(40)", constraints: "tarjeta|pago_movil|transf|usdt", description: "Canal de pago" },
      { name: "referencia", type: "VARCHAR(100)", constraints: "NOT NULL", description: "Autorización / Ref." },
      { name: "monto_local / moneda", type: "NUMERIC / VARCHAR", constraints: "NOT NULL", description: "Monto USD/VES/USDT" },
      { name: "estado", type: "VARCHAR(20)", constraints: "aprobado|verificando|rechazado", description: "Estado financiero" },
    ],
  },
];
