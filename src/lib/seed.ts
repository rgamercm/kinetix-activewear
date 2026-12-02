import { hashPassword } from "./crypto-auth";

export interface QueryExecutor {
  query<T = Record<string, unknown>>(
    sql: string,
    params?: unknown[]
  ): Promise<T[]>;
  queryOne<T = Record<string, unknown>>(
    sql: string,
    params?: unknown[]
  ): Promise<T | null>;
  execute(sql: string, params?: unknown[]): Promise<{ rowCount: number }>;
}

const CATEGORIES = [
  {
    nombre: "Camisetas y Tops",
    slug: "camisetas-tops",
    descripcion: "Prendas superiores técnicas con transpiración AeroDry y corte ergonómico.",
  },
  {
    nombre: "Leggings y Shorts",
    slug: "leggings-shorts",
    descripcion: "Compresión graduada 4-Way Stretch y tejidos ultraligeros de alto impacto.",
  },
  {
    nombre: "Hoodies y Chaquetas",
    slug: "abrigos-chaquetas",
    descripcion: "Capas térmicas ThermoLock y cortavientos reflectivos 360° para outdoor.",
  },
  {
    nombre: "Accesorios Fitness",
    slug: "accesorios",
    descripcion: "Equipamiento de gimnasio, hidratación térmica y soporte de entrenamiento.",
  },
];

const PRODUCTS = [
  {
    categoriaSlug: "camisetas-tops",
    nombre: "Camiseta Técnica AeroDry Pro",
    slug: "camiseta-aerodry-pro",
    descripcion:
      "Diseñada para sesiones de alta intensidad. Tejido micro-perforado con costuras planas Volt que evitan rozaduras y evaporan el sudor un 40% más rápido.",
    especificaciones: {
      material: "88% Poliéster reciclado, 12% Elastano",
      tecnologia: "AeroDry Quick-Wick + Anti-olor SilverIon",
      ajuste: "Atlético ergonómico",
      cuidado: "Lavado en frío, no usar suavizante",
    },
    precioUsd: 38.0,
    genero: "Hombre",
    imagenUrl: "/products/aerodry-tee.jpg",
    destacado: true,
    variantes: [
      { sku: "KX-ADT-OBS-S", talla: "S", color: "Negro Obsidiana", colorHex: "#18181B", stock: 18 },
      { sku: "KX-ADT-OBS-M", talla: "M", color: "Negro Obsidiana", colorHex: "#18181B", stock: 24 },
      { sku: "KX-ADT-OBS-L", talla: "L", color: "Negro Obsidiana", colorHex: "#18181B", stock: 16 },
      { sku: "KX-ADT-OBS-XL", talla: "XL", color: "Negro Obsidiana", colorHex: "#18181B", stock: 9 },
      { sku: "KX-ADT-TIT-M", talla: "M", color: "Gris Titanio", colorHex: "#475569", stock: 12 },
      { sku: "KX-ADT-TIT-L", talla: "L", color: "Gris Titanio", colorHex: "#475569", stock: 7 },
    ],
  },
  {
    categoriaSlug: "leggings-shorts",
    nombre: 'Legging Compresivo Pulse 25"',
    slug: "legging-pulse-25",
    descripcion:
      "Tiro alto antideslizante que esculpe y sostiene durante sentadillas profundas, HIIT y running. Incluye doble bolsillo lateral oculto para smartphone.",
    especificaciones: {
      material: "75% Nylon Supplex, 25% Lycra Sport",
      tecnologia: "Compresión graduada 4-Way Stretch Zero-Transparency",
      cintura: "Tiro alto anatómico con refuerzo interno",
      bolsillos: "2 bolsillos laterales ocultos",
    },
    precioUsd: 54.0,
    genero: "Mujer",
    imagenUrl: "/products/pulse-legging.svg",
    destacado: true,
    variantes: [
      { sku: "KX-PLS-CRB-XS", talla: "XS", color: "Carbón Pizarra", colorHex: "#1E293B", stock: 14 },
      { sku: "KX-PLS-CRB-S", talla: "S", color: "Carbón Pizarra", colorHex: "#1E293B", stock: 22 },
      { sku: "KX-PLS-CRB-M", talla: "M", color: "Carbón Pizarra", colorHex: "#1E293B", stock: 19 },
      { sku: "KX-PLS-CRB-L", talla: "L", color: "Carbón Pizarra", colorHex: "#1E293B", stock: 11 },
      { sku: "KX-PLS-SLV-S", talla: "S", color: "Verde Salvia", colorHex: "#4D7C5D", stock: 10 },
      { sku: "KX-PLS-SLV-M", talla: "M", color: "Verde Salvia", colorHex: "#4D7C5D", stock: 8 },
    ],
  },
  {
    categoriaSlug: "leggings-shorts",
    nombre: 'Short Híbrido Velocity 7"',
    slug: "short-velocity-7",
    descripcion:
      "Short técnico de 7 pulgadas con perforación láser en paneles laterales y bolsillo con cierre Volt para llaves o tarjetas durante el entrenamiento.",
    especificaciones: {
      material: "90% Poliamida elástica, 10% Spandex",
      tecnologia: "LaserVent lateral + acabado hidrofóbico DWR",
      tiro: "7 pulgadas (17.8 cm)",
      extras: "Forro interior transpirable + bolsillo con cierre",
    },
    precioUsd: 42.0,
    genero: "Hombre",
    imagenUrl: "/products/velocity-shorts.jpg",
    destacado: true,
    variantes: [
      { sku: "KX-VLC-NEG-S", talla: "S", color: "Negro Mate", colorHex: "#0F172A", stock: 15 },
      { sku: "KX-VLC-NEG-M", talla: "M", color: "Negro Mate", colorHex: "#0F172A", stock: 26 },
      { sku: "KX-VLC-NEG-L", talla: "L", color: "Negro Mate", colorHex: "#0F172A", stock: 18 },
      { sku: "KX-VLC-NEG-XL", talla: "XL", color: "Negro Mate", colorHex: "#0F172A", stock: 10 },
      { sku: "KX-VLC-AZL-M", talla: "M", color: "Azul Abismo", colorHex: "#1E3A5F", stock: 9 },
    ],
  },
  {
    categoriaSlug: "abrigos-chaquetas",
    nombre: "Hoodie Térmico Apex Fleece",
    slug: "hoodie-apex-fleece",
    descripcion:
      "Sudadera técnica de peso medio con tejido ThermoLock de interior suave y mangas raglán para movilidad total de hombros antes y después de entrenar.",
    especificaciones: {
      material: "65% Algodón peinado orgánico, 35% Poliéster térmico",
      tecnologia: "Interior cepillado ThermoLock (340 gsm)",
      bolsillos: "Canguro con cierres laterales ocultos",
      ajuste: "Regular atlético estructurado",
    },
    precioUsd: 68.0,
    genero: "Unisex",
    imagenUrl: "/products/apex-hoodie.jpg",
    destacado: true,
    variantes: [
      { sku: "KX-APX-GRF-S", talla: "S", color: "Gris Grafito", colorHex: "#4B5563", stock: 12 },
      { sku: "KX-APX-GRF-M", talla: "M", color: "Gris Grafito", colorHex: "#4B5563", stock: 20 },
      { sku: "KX-APX-GRF-L", talla: "L", color: "Gris Grafito", colorHex: "#4B5563", stock: 14 },
      { sku: "KX-APX-NEG-M", talla: "M", color: "Negro Carbón", colorHex: "#111827", stock: 16 },
      { sku: "KX-APX-NEG-L", talla: "L", color: "Negro Carbón", colorHex: "#111827", stock: 11 },
    ],
  },
  {
    categoriaSlug: "camisetas-tops",
    nombre: "Top Deportivo Impact Flex",
    slug: "top-impact-flex",
    descripcion:
      "Sujeción de alto impacto sin aros rígidos. Banda inferior elástica Kinetix Volt que mantiene el soporte firme en saltos, sprints y levantamiento.",
    especificaciones: {
      material: "78% Poliamida reciclada, 22% Elastano",
      soporte: "Alto impacto con copas moldeadas removibles",
      espalda: "Diseño racerback de ventilación abierta",
      banda: "Elástico suave antideslizante de 4 cm",
    },
    precioUsd: 34.0,
    genero: "Mujer",
    imagenUrl: "/products/impact-top.svg",
    destacado: true,
    variantes: [
      { sku: "KX-IMP-NEG-XS", talla: "XS", color: "Negro Medianoche", colorHex: "#09090B", stock: 12 },
      { sku: "KX-IMP-NEG-S", talla: "S", color: "Negro Medianoche", colorHex: "#09090B", stock: 21 },
      { sku: "KX-IMP-NEG-M", talla: "M", color: "Negro Medianoche", colorHex: "#09090B", stock: 17 },
      { sku: "KX-IMP-CRL-S", talla: "S", color: "Coral Energía", colorHex: "#E11D48", stock: 9 },
      { sku: "KX-IMP-CRL-M", talla: "M", color: "Coral Energía", colorHex: "#E11D48", stock: 7 },
    ],
  },
  {
    categoriaSlug: "abrigos-chaquetas",
    nombre: "Chaqueta Cortavientos Stride",
    slug: "chaqueta-stride",
    descripcion:
      "Cortavientos ultraligero de 165 gramos con recubrimiento repelente a lloviznas, ventilación dorsal y líneas reflectivas 360° para running nocturno.",
    especificaciones: {
      material: "100% Nylon Ripstop ultraligero DWR",
      tecnologia: "Barrera WindShield + reflectivos 360°",
      empacable: "Plegable dentro de su propio bolsillo",
      peso: "165 gramos",
    },
    precioUsd: 74.0,
    genero: "Unisex",
    imagenUrl: "/products/stride-windbreaker.svg",
    destacado: false,
    variantes: [
      { sku: "KX-STR-PIZ-S", talla: "S", color: "Pizarra Reflectivo", colorHex: "#334155", stock: 10 },
      { sku: "KX-STR-PIZ-M", talla: "M", color: "Pizarra Reflectivo", colorHex: "#334155", stock: 14 },
      { sku: "KX-STR-PIZ-L", talla: "L", color: "Pizarra Reflectivo", colorHex: "#334155", stock: 8 },
      { sku: "KX-STR-VLT-M", talla: "M", color: "Volt Neón", colorHex: "#84CC16", stock: 6 },
    ],
  },
  {
    categoriaSlug: "accesorios",
    nombre: "Kit Bandas & Guantes Pro Grip",
    slug: "kit-bandas-guantes-progrip",
    descripcion:
      "Pack completo para fuerza y activación muscular: 3 bandas textiles antideslizantes de distinta resistencia y guantes ergonómicos con palma de silicona hexagonal.",
    especificaciones: {
      contenido: "3 bandas textiles (15/25/38 kg) + Par de guantes Pro Grip",
      agarre: "Palma con patrón hexagonal antideslizante",
      material: "Algodón elástico tejido + látex interno",
      incluye: "Bolsa respirable para transporte",
    },
    precioUsd: 29.0,
    genero: "Unisex",
    imagenUrl: "/products/progrip-kit.svg",
    destacado: false,
    variantes: [
      { sku: "KX-PGR-NV-M", talla: "M", color: "Negro / Volt", colorHex: "#18181B", stock: 30 },
      { sku: "KX-PGR-NV-L", talla: "L", color: "Negro / Volt", colorHex: "#18181B", stock: 22 },
    ],
  },
  {
    categoriaSlug: "accesorios",
    nombre: "Bolso Gym Duffel + Termo 750ml",
    slug: "bolso-duffel-termo",
    descripcion:
      "Combo de equipamiento diario: bolso Duffel de 35L en nylon balístico impermeable con compartimento ventilado para zapatillas + termo térmico de acero 750ml.",
    especificaciones: {
      capacidad_bolso: "35 Litros + túnel separado para calzado",
      termo: "Acero inoxidable 18/8 doble pared (24h frío / 12h caliente)",
      material: "Nylon balístico 900D resistente al agua",
      correa: "Correa ergonómica acolchada desmontable",
    },
    precioUsd: 49.0,
    genero: "Unisex",
    imagenUrl: "/products/duffel-bottle.svg",
    destacado: true,
    variantes: [
      { sku: "KX-DFL-NEG-U", talla: "Única", color: "Negro Táctico", colorHex: "#111827", stock: 20 },
      { sku: "KX-DFL-ACR-U", talla: "Única", color: "Gris Acero", colorHex: "#475569", stock: 13 },
    ],
  },
];

export async function seedDatabase(db: QueryExecutor): Promise<void> {
  const existing = await db.queryOne<{ total: string | number }>(
    "SELECT COUNT(*)::int AS total FROM categorias"
  );
  if (existing && Number(existing.total) > 0) {
    return;
  }

  const categoryMap = new Map<string, number>();
  for (const cat of CATEGORIES) {
    const inserted = await db.queryOne<{ id: number }>(
      `INSERT INTO categorias (nombre, slug, descripcion)
       VALUES ($1, $2, $3)
       ON CONFLICT (slug) DO UPDATE SET nombre = EXCLUDED.nombre
       RETURNING id`,
      [cat.nombre, cat.slug, cat.descripcion]
    );
    if (inserted) categoryMap.set(cat.slug, inserted.id);
  }

  const variantIdsForSampleOrder: Array<{
    varianteId: number;
    nombreProducto: string;
    sku: string;
    talla: string;
    color: string;
    precioUsd: number;
  }> = [];

  const productIds: number[] = [];

  for (const prod of PRODUCTS) {
    const categoriaId = categoryMap.get(prod.categoriaSlug);
    if (!categoriaId) continue;

    const insertedProd = await db.queryOne<{ id: number }>(
      `INSERT INTO productos (categoria_id, nombre, slug, descripcion, especificaciones, precio_usd, genero, imagen_url, destacado, activo)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9, TRUE)
       ON CONFLICT (slug) DO UPDATE SET nombre = EXCLUDED.nombre
       RETURNING id`,
      [
        categoriaId,
        prod.nombre,
        prod.slug,
        prod.descripcion,
        JSON.stringify(prod.especificaciones),
        prod.precioUsd,
        prod.genero,
        prod.imagenUrl,
        prod.destacado,
      ]
    );
    if (!insertedProd) continue;
    productIds.push(insertedProd.id);

    for (const v of prod.variantes) {
      const insertedVar = await db.queryOne<{ id: number }>(
        `INSERT INTO variantes_sku (producto_id, sku, talla, color, color_hex, stock)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (sku) DO UPDATE SET stock = EXCLUDED.stock
         RETURNING id`,
        [insertedProd.id, v.sku, v.talla, v.color, v.colorHex, v.stock]
      );
      if (insertedVar && variantIdsForSampleOrder.length < 2 && v.sku === prod.variantes[0].sku) {
        variantIdsForSampleOrder.push({
          varianteId: insertedVar.id,
          nombreProducto: prod.nombre,
          sku: v.sku,
          talla: v.talla,
          color: v.color,
          precioUsd: prod.precioUsd,
        });
      }
    }
  }

  // Usuarios demo (contraseñas hasheadas con scrypt + salt)
  const adminHash = hashPassword("AdminKinetix2026!");
  const clientHash = hashPassword("Kinetix2026!");

  const adminUser = await db.queryOne<{ id: number }>(
    `INSERT INTO usuarios (nombre, email, password_hash, telefono, rol)
     VALUES ($1, $2, $3, $4, 'admin')
     ON CONFLICT (email) DO UPDATE SET nombre = EXCLUDED.nombre
     RETURNING id`,
    ["Roger García (Admin)", "admin@kinetix.fit", adminHash, "+58 414-7001122"]
  );

  const clientUser = await db.queryOne<{ id: number }>(
    `INSERT INTO usuarios (nombre, email, password_hash, telefono, rol)
     VALUES ($1, $2, $3, $4, 'cliente')
     ON CONFLICT (email) DO UPDATE SET nombre = EXCLUDED.nombre
     RETURNING id`,
    ["Camila Mendoza", "cliente@kinetix.fit", clientHash, "+58 424-7558899"]
  );

  // Cupones promocionales
  const expDate = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString();
  await db.execute(
    `INSERT INTO cupones (codigo, tipo, valor, minimo_usd, activo, expira_en)
     VALUES
       ('KINETIX10', 'porcentaje', 10, 25, TRUE, $1),
       ('FIT20', 'porcentaje', 20, 80, TRUE, $1),
       ('BIENVENIDO5', 'fijo', 5, 30, TRUE, $1)
     ON CONFLICT (codigo) DO NOTHING`,
    [expDate]
  );

  if (clientUser) {
    // Direcciones de muestra
    const dir = await db.queryOne<{ id: number }>(
      `INSERT INTO direcciones (usuario_id, alias, destinatario, telefono, ciudad, estado, linea_direccion, codigo_postal, es_principal)
       VALUES ($1, 'Casa Principal', 'Camila Mendoza', '+58 424-7558899', 'San Cristóbal', 'Táchira', 'Av. 19 de Abril, Res. Las Lomas, Torre B, Piso 4', '5001', TRUE)
       RETURNING id`,
      [clientUser.id]
    );

    await db.execute(
      `INSERT INTO direcciones (usuario_id, alias, destinatario, telefono, ciudad, estado, linea_direccion, codigo_postal, es_principal)
       VALUES ($1, 'Gimnasio / Trabajo', 'Camila Mendoza', '+58 424-7558899', 'San Cristóbal', 'Táchira', 'CC Sambil San Cristóbal, Nivel Feria Local 14', '5001', FALSE)`,
      [clientUser.id]
    );

    // Suscripción VIP activa para el cliente demo
    const vipEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    await db.execute(
      `INSERT INTO suscripciones_vip (usuario_id, plan, precio_usd, descuento_pct, envio_gratis, estado, metodo_pago, referencia_pago, fecha_fin)
       VALUES ($1, 'mensual', 14.99, 15, TRUE, 'activa', 'tarjeta', 'VIP-SEED-4242', $2)`,
      [clientUser.id, vipEnd]
    );

    // Reseñas iniciales verificadas
    if (productIds[0]) {
      await db.execute(
        `INSERT INTO resenas (producto_id, usuario_id, calificacion, comentario)
         VALUES ($1, $2, 5, 'Tela súper ligera y costuras cómodas en sesiones de crossfit. El envío VIP llegó en 24h.')
         ON CONFLICT (producto_id, usuario_id) DO NOTHING`,
        [productIds[0], clientUser.id]
      );
    }
    if (productIds[1] && adminUser) {
      await db.execute(
        `INSERT INTO resenas (producto_id, usuario_id, calificacion, comentario)
         VALUES ($1, $2, 5, 'Excelente compresión y los bolsillos laterales son muy prácticos para correr.')
         ON CONFLICT (producto_id, usuario_id) DO NOTHING`,
        [productIds[1], adminUser.id]
      );
    }

    // Pedido histórico de ejemplo para trazabilidad
    if (dir && variantIdsForSampleOrder.length >= 2) {
      const subtotal = variantIdsForSampleOrder[0].precioUsd + variantIdsForSampleOrder[1].precioUsd;
      const descVip = Math.round(subtotal * 0.15 * 100) / 100;
      const total = Math.round((subtotal - descVip) * 100) / 100;

      const pedido = await db.queryOne<{ id: number }>(
        `INSERT INTO pedidos (codigo_orden, usuario_id, direccion_id, direccion_snapshot, subtotal_usd, descuento_vip_usd, descuento_cupon_usd, envio_usd, total_usd, estado)
         VALUES ($1, $2, $3, $4::jsonb, $5, $6, 0, 0, $7, 'enviado')
         ON CONFLICT (codigo_orden) DO NOTHING
         RETURNING id`,
        [
          "KX-2026-DEMO01",
          clientUser.id,
          dir.id,
          JSON.stringify({
            alias: "Casa Principal",
            destinatario: "Camila Mendoza",
            telefono: "+58 424-7558899",
            ciudad: "San Cristóbal",
            estado: "Táchira",
            linea_direccion: "Av. 19 de Abril, Res. Las Lomas, Torre B, Piso 4",
            codigo_postal: "5001",
          }),
          subtotal,
          descVip,
          total,
        ]
      );

      if (pedido) {
        for (const item of variantIdsForSampleOrder) {
          await db.execute(
            `INSERT INTO pedido_items (pedido_id, variante_id, nombre_producto, sku, talla, color, cantidad, precio_unitario_usd, subtotal_usd)
             VALUES ($1, $2, $3, $4, $5, $6, 1, $7, $7)`,
            [
              pedido.id,
              item.varianteId,
              item.nombreProducto,
              item.sku,
              item.talla,
              item.color,
              item.precioUsd,
            ]
          );
        }

        await db.execute(
          `INSERT INTO pagos (pedido_id, metodo, monto_usd, moneda_local, monto_local, referencia, ultimos_4, banco, estado, comprobante_json)
           VALUES ($1, 'tarjeta', $2, 'USD', $2, 'AUTH-KX-884120', '4242', 'Visa Platinum Demo', 'aprobado', $3::jsonb)`,
          [
            pedido.id,
            total,
            JSON.stringify({
              codigo_orden: "KX-2026-DEMO01",
              titular: "Camila Mendoza",
              autorizacion: "AUTH-KX-884120",
            }),
          ]
        );
      }
    }
  }
}
