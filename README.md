# ⚡ Kinetix Activewear — E-Commerce Full-Stack & Club VIP (Scrum)

> **Institución:** Instituto Universitario Politécnico "Santiago Mariño" (IUPSM) — Extensión Valencia  
> **Escuela:** Ingeniería de Sistemas (47) · **Asignatura:** Sistemas de Información (2026-2 C)  
> **Evaluación:** II Corte (20%) — *Metodología Scrum vs. Waterfall*  
> **Docente:** Ing. Noris Yoraima Mora Colmenares, MSc  
> **Autor / Product Owner:** Roger García — C.I. V-31.312.400 ([@rgamercm](https://github.com/rgamercm))  
> **Aplicación en Vivo (Producción):** **https://kinetix-activewear.vercel.app**  
> **Apartado Académico Integrado:** **https://kinetix-activewear.vercel.app/ingenieria**

---

## 🌐 Enlaces Oficiales del Proyecto

| Recurso | URL |
|---|---|
| **Tienda E-Commerce en Producción** | https://kinetix-activewear.vercel.app |
| **Sección "Ingeniería del Proyecto"** | https://kinetix-activewear.vercel.app/ingenieria |
| **Informe Oficial PDF (Ver / Descargar en vivo)** | https://kinetix-activewear.vercel.app/api/ingenieria/pdf |
| **Healthcheck PostgreSQL en Vivo** | https://kinetix-activewear.vercel.app/api/health |
| **Repositorio GitHub** | https://github.com/rgamercm/kinetix-activewear |

---

## 📋 1. Contexto Académico y Prompt Oficial Completado

De acuerdo con la guía oficial de la evaluación (*Metodología Scrum Vs Waterfall*), el prompt de Product Manager quedó definido así:

- **Nombre del Negocio / Idea:** **Kinetix Activewear**
- **¿Qué vendemos?:** Ropa deportiva técnica (camisetas dry-fit, leggings compresivos, shorts híbridos, hoodies térmicos, tops deportivos) y accesorios fitness con matriz real de tallas, colores y stock por SKU.
- **Público Objetivo:** Jóvenes y adultos activos de **18 a 35 años** (estudiantes universitarios, atletas amateur, entusiastas del gimnasio, *running* y entrenamiento funcional).
- **Modelo de Negocio:** Híbrido **Venta Directa (D2C / B2C) + Suscripción VIP ("Club Kinetix")** (membresía mensual `$14.99` o trimestral `$39.99` que aplica **15% de descuento permanente** y **envío prioritario gratuito**).
- **Metodología Seleccionada:** **Scrum (Ágil)**.

---

## 🔄 2. Metodologías de Desarrollo: Deducción Scrum vs. Waterfall

### ¿Por qué el título dice *Ágil vs. Waterfall* y la imagen *Scrum vs. Waterfall*?
El paradigma **Ágil** engloba marcos de trabajo iterativos (Scrum, Kanban, XP), siendo **Scrum** el marco ágil más adoptado para entregar valor en ciclos cortos llamados **Sprints** (*Plan → Design → Develop → Test → Deploy → Review → Release*). En contraste, **Waterfall (Cascada)** representa el paradigma **Tradicional / Estructurado**, lineal y rígido (*Requirement Analysis → Design → Develop → Testing → Maintenance*), que no produce una versión usable hasta el final del ciclo y vuelve muy costoso (10x–100x según Fernando Berzal) modificar requisitos tardíos.

### Cuadro Comparativo y Justificación

| Criterio | **Scrum (Ágil) — Aplicado** | **Waterfall (Cascada)** |
|---|---|---|
| **Flujo de trabajo** | Iterativo e incremental en **4 Sprints** | Lineal por fases cerradas secuenciales |
| **Requisitos** | Product Backlog priorizable (`HU-01`–`HU-11`) | Congelados desde el inicio en ERS estático |
| **Primera entrega usable** | Temprana (al cerrar Sprint 1 ya existe catálogo y BD) | Tardía (hasta culminar pruebas globales) |
| **Mitigación de riesgos** | Validación temprana de PostgreSQL, carrito y checkout | Riesgos de integración aparecen al final |
| **¿Cuándo usar cada una?** | E-commerce, apps web/móviles, UX evolutiva y pasarelas | Software aeroespacial, médico o bancario contractual rígido |

### Roles Scrum Aplicados
- **Product Owner:** Roger García (`@rgamercm`) — visión del producto, priorización del Backlog y validación funcional.
- **Scrum Master:** Liderazgo metodológico — garantía del flujo incremental por Sprints y eliminación de bloqueos técnicos.
- **Development Team:** Construcción Full-Stack (Next.js App Router, API REST, PostgreSQL 3FN, QA E2E y Despliegue Cloud).

---

## 🛠️ 3. ¿Cómo se Hizo Todo? (Fases de Construcción y Sprints)

1. **Fase 1 — Ideación, Prompt PM y Comparativa Metodológica:** Selección del modelo híbrido *Kinetix Activewear*, redacción del Prompt Oficial y justificación formal de **Scrum** frente a **Waterfall**.
2. **Fase 2 — Estudio de Viabilidad (6 Dimensiones) y Diseño 3FN:** Validación Técnica, Económica (`$0 USD` en stack gratuito), Mercado, Legal (pasarela simulada sin guardar CVV, `scrypt` + JWT `HttpOnly`), Operativa y Temporal. Diseño del **DER con 13 tablas normalizadas en 3FN** y especificación `RF-01`–`RF-12` / `RNF-01`–`RNF-05`.
3. **Sprint 1 — Storefront, Catálogo Filtrable y Ficha SKU (`HU-01`, `HU-02`):** Catálogo público `/` con búsqueda en vivo, filtros combinados (categoría, género, talla, orden), conmutador `USD / Bs.`, assets locales en `public/products/` y ficha `/producto/[slug]` con disponibilidad real por variante y reseñas.
4. **Sprint 2 — Identidad, Carrito BD, Club VIP y Pasarela Multi-método (`HU-03`–`HU-06`):** Registro/login JWT en cookies `HttpOnly` con fusión automática de carrito invitado; suscripción **Club Kinetix VIP** (`-15%` + envío gratis); motor de cupones; y checkout ACID con 4 métodos de pago (**Tarjeta** validada con **Luhn**, **Pago Móvil** en `VES`, **Transferencia** y **USDT**).
5. **Sprint 3 — Perfil, Comprobantes, Panel Admin, Ingeniería e Informe PDF (`HU-07`–`HU-09`):** Libreta de direcciones e historial `/perfil`, recibo imprimible `/pedidos/[id]`, Panel Admin `/admin`, apartado `/ingenieria` y generador PDF dinámico `/api/ingenieria/pdf` sincronizado en cada entrega.
6. **Sprint 4 — Tasa BCV en Vivo, Selector Moneda y Conciliación Admin (`HU-10`–`HU-11`):** Barra superior limpia con tasa oficial BCV diaria (`/api/tasa-bcv`), selector `[USD | USD+Bs | Bs]`, aprobación instantánea exclusiva para **Tarjeta** (órdenes y VIP), estado `pendiente`/`verificando` para **Pago Móvil/Transf./USDT**, bandeja de conciliación en `/admin` (`/api/admin/suscripciones`) y reintegro idempotente de stock (`stock_devuelto`) al rechazar o cancelar.
7. **Fase Final — QA Automatizado, Navegador Real y Despliegue Cloud ($0 USD):** Endurecimiento serverless (`pg_advisory_xact_lock` para cold-starts concurrentes, cookies `Secure` en HTTPS), batería completa de pruebas y publicación conectando **GitHub** + **Neon PostgreSQL (`us-east-1` pooled)** + **Vercel**.

---

## 🎓 4. Guía Rápida para Evaluación Docente (PGA Semanas 9 y 11)

| Lo que evalúa el PGA | Dónde verificarlo |
|---|---|
| **Cascada vs. Scrum y cuándo usar cada uno (Sem. 9)** | `/ingenieria` → pestaña **Scrum vs. Waterfall** |
| **Estudio de Viabilidad de 6 Dimensiones (Clase #2)** | `/ingenieria` → pestaña **Prompt, Propuesta & Viabilidad** |
| **Especificación RF-01..12 / RNF-01..05 (Sem. 11)** | `/ingenieria` → pestaña **Requerimientos (RF & RNF)** |
| **DER 3FN y Diccionario de 13 Tablas (Sem. 11)** | `/ingenieria` → pestaña **DER 3FN & Diccionario** (SVG interactivo) |
| **Cómo se construyó paso a paso y Backlog Scrum** | `/ingenieria` → pestaña **Cómo se Hizo & Sprints** |
| **Informe PDF sincronizado automáticamente** | `/ingenieria` → pestaña **Informe PDF (Ver / Descargar)** y `/api/ingenieria/pdf` |
| **E-Commerce + Pasarela + CRUD en la nube** | Tienda `/`, `/vip`, `/checkout`, `/admin` y `/api/health` |

### 🔑 Cuentas Demo (también disponibles con 1 clic en `/auth`)

| Rol | Correo | Contraseña | Beneficio |
|---|---|---|---|
| **Cliente VIP** | `cliente@kinetix.fit` | `Kinetix2026!` | Club Kinetix VIP activo (`15% OFF` + envío gratis), direcciones y pedido `KX-2026-DEMO01` |
| **Administrador** | `admin@kinetix.fit` | `AdminKinetix2026!` | Acceso a `/admin` (KPIs reales, gestión de órdenes y CRUD de inventario) |

- **Cupones activos:** `KINETIX10` (`-10%`, mín. `$25`), `FIT20` (`-20%`, mín. `$80`), `BIENVENIDO5` (`-$5`, mín. `$30`).
- **Tarjeta de prueba válida (Luhn):** botón *"Rellenar tarjeta prueba"* en `/checkout`.

---

## 🏗️ 5. Arquitectura y Base de Datos PostgreSQL (13 Tablas en 3FN)

1. **Capa de Presentación:** Next.js 16 App Router (React 19 + Tailwind CSS v4).
2. **Capa de Lógica de Negocio / API REST:** Route Handlers (`/api/productos`, `/api/carrito`, `/api/checkout`, `/api/tasa-bcv`, `/api/suscripcion`, `/api/pedidos`, `/api/admin/resumen`, `/api/admin/suscripciones`, `/api/resenas`, `/api/auth/*`, `/api/ingenieria/pdf`, `/api/health`).
3. **Capa de Acceso a Datos Dual (`src/lib/db.ts`):**
   - **Producción (Nube):** `pg` conectado a **Neon PostgreSQL** (`DATABASE_URL` con pooling y `sslmode=require`).
   - **Local sin Docker:** `@electric-sql/pglite` embebido en `.pgdata/` con autoinicialización de las 13 tablas (`usuarios`, `direcciones`, `categorias`, `productos`, `variantes_sku`, `suscripciones_vip`, `cupones`, `carritos`, `carrito_items`, `pedidos`, `pedido_items`, `pagos`, `resenas`).

---

## 🧪 6. Ejecución Local y Pruebas Verificadas

```bash
npm install
npm run dev
```

### Batería de Calidad Ejecutada
- `npx tsc --noEmit` → Tipado estricto TypeScript (`0` errores).
- `npm run lint` → ESLint + Next.js (`0` errores).
- `npm test` → Pruebas unitarias (`pricing`, `Luhn`, `scrypt/JWT`, `PDF`, `BCV/pasarela`) e inicialización de 13 tablas PostgreSQL (`7/7` aprobadas).
- `npm run build` → Build de producción Next.js 16 Turbopack + `pdf:sync`.
- `node scripts/qa-full-suite.mjs` → Suite HTTP/BD de **12 bloques E2E** (SSR, filtros, SQLi, fusión carrito, cupones, `/api/tasa-bcv`, VIP Tarjeta instantánea vs Pago Móvil pendiente Admin, Luhn inválido/expirado/CVV, checkout multi-método + rechazo con reversión de stock, RBAC `401`/`403` y CRUD Admin).
- **Verificación en producción (`https://kinetix-activewear.vercel.app`):** `/api/health` confirma `"PostgreSQL Cloud (pg / Neon-Supabase)"`, navegador real (`1280x800` y `390x844`) con `0` errores de consola ni HTTP `4xx`/`5xx`.
