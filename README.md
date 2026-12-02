# ⚡ Kinetix Activewear — E-Commerce Full-Stack & Club VIP (Scrum)

> **Asignatura:** Sistemas de Información (2026-2 C) — 8vo Semestre de Ingeniería de Sistemas  
> **Evaluación:** II Corte (20%) — *Metodología Scrum Vs Waterfall*  
> **Docente:** Ing. Noris Yoraima Mora Colmenares, MSc  
> **Autor / Product Owner:** Roger García ([@rgamercm](https://github.com/rgamercm))  
> **Metodología Aplicada:** **Scrum (Ágil)**  

---

## 📋 Descripción del Proyecto

**Kinetix Activewear** es una plataforma de comercio electrónico deportivo con modelo híbrido **Venta Directa (D2C) + Suscripción VIP ("Club Kinetix")**, diseñada y construida iterativamente en 3 Sprints bajo el marco **Scrum**:

- **Catálogo Técnico Filtrable:** Búsqueda en vivo, filtros por categoría, género y talla, matriz de variantes (`talla` + `color` + `sku`) con stock real y reseñas verificadas.
- **Club Kinetix VIP:** Membresía mensual (`$14.99`) o trimestral (`$39.99`) que aplica automáticamente **15% de descuento** y **envío gratis** en el carrito y checkout.
- **Pasarela de Pagos Multi-método:** Validación server-side para **Tarjeta** (algoritmo de Luhn + expiración + CVV), **Pago Móvil** (conversión referencial a Bs.), **Transferencia** y **Cripto USDT**, con generación de comprobante imprimible (`KX-YYYY-XXXXXX`).
- **Base de Datos PostgreSQL (13 Tablas en 3FN):** Transacciones ACID para reservar y descontar stock sin sobreventa.
- **Panel Administrativo CRUD:** Gestión de productos, variantes SKU, actualización de pedidos/pagos, KPIs y alertas de stock bajo.
- **Sección Discreta "Ingeniería del Proyecto" (`/ingenieria`):** Prompt Oficial, estudio de viabilidad (6 dimensiones), comparativa **Scrum vs. Waterfall**, Backlog de Sprints, **DER interactivo SVG** y **Diccionario de Datos**.

---

## 🔑 Cuentas Demo Precargadas

| Rol | Correo | Contraseña | Beneficio |
|---|---|---|---|
| **Cliente VIP** | `cliente@kinetix.fit` | `Kinetix2026!` | Club Kinetix VIP activo (15% OFF + envío gratis), direcciones y pedido demo |
| **Administrador** | `admin@kinetix.fit` | `AdminKinetix2026!` | Acceso completo a `/admin` (KPIs, órdenes, CRUD inventario) |

Cupones activos: `KINETIX10` (-10%, mín. $25), `FIT20` (-20%, mín. $80), `BIENVENIDO5` (-$5, mín. $30).

---

## 💻 Ejecución Local (Cero Configuración)

```bash
npm install
npm run dev
```

En local, si `DATABASE_URL` no está definida, la app levanta automáticamente **PostgreSQL local vía PGlite** en `.pgdata/`, crea las 13 tablas y carga los datos iniciales.

### Pruebas y Build

```bash
npm test
npm run lint
npm run build
```

---

## 🌐 Despliegue Gratuito en Producción (URL Mundial en 3 Minutos)

### 1. Base de Datos PostgreSQL Gratuita (**Neon.tech** o **Supabase.com**)
1. Crea un proyecto gratuito en [neon.tech](https://neon.tech) (no pide tarjeta).
2. Copia el **Connection String** (`postgresql://...?sslmode=require`).

### 2. Subir Código a GitHub (`@rgamercm`)
```bash
git add .
git commit -m "feat: Kinetix Activewear Full-Stack Scrum + PostgreSQL"
git branch -M main
git remote add origin https://github.com/rgamercm/kinetix-activewear.git
git push -u origin main
```

### 3. Publicar Gratis en **Vercel**
1. Entra a [vercel.com](https://vercel.com) con tu cuenta de GitHub `@rgamercm`.
2. Haz clic en **Add New Project** → selecciona `kinetix-activewear`.
3. En **Environment Variables**, agrega:
   - `DATABASE_URL` = *(tu cadena de Neon o Supabase)*
   - `JWT_SECRET` = *(cualquier frase secreta larga)*
4. Haz clic en **Deploy**. ¡La app inicializará automáticamente las 13 tablas PostgreSQL en la nube y te dará una URL global `https://kinetix-activewear.vercel.app`!
