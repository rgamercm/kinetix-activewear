export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  telefono VARCHAR(30),
  rol VARCHAR(20) NOT NULL DEFAULT 'cliente' CHECK (rol IN ('cliente', 'admin')),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS direcciones (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  alias VARCHAR(50) NOT NULL,
  destinatario VARCHAR(100) NOT NULL,
  telefono VARCHAR(30) NOT NULL,
  ciudad VARCHAR(80) NOT NULL,
  estado VARCHAR(80) NOT NULL,
  linea_direccion TEXT NOT NULL,
  codigo_postal VARCHAR(20) DEFAULT '',
  es_principal BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS categorias (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  slug VARCHAR(80) NOT NULL UNIQUE,
  descripcion TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS productos (
  id SERIAL PRIMARY KEY,
  categoria_id INTEGER NOT NULL REFERENCES categorias(id),
  nombre VARCHAR(140) NOT NULL,
  slug VARCHAR(140) NOT NULL UNIQUE,
  descripcion TEXT NOT NULL,
  especificaciones JSONB NOT NULL DEFAULT '{}'::jsonb,
  precio_usd NUMERIC(10,2) NOT NULL CHECK (precio_usd >= 0),
  genero VARCHAR(20) NOT NULL DEFAULT 'Unisex' CHECK (genero IN ('Mujer', 'Hombre', 'Unisex')),
  imagen_url TEXT NOT NULL,
  destacado BOOLEAN NOT NULL DEFAULT FALSE,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS variantes_sku (
  id SERIAL PRIMARY KEY,
  producto_id INTEGER NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  sku VARCHAR(50) NOT NULL UNIQUE,
  talla VARCHAR(20) NOT NULL,
  color VARCHAR(40) NOT NULL,
  color_hex VARCHAR(10) NOT NULL DEFAULT '#18181B',
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0)
);

CREATE TABLE IF NOT EXISTS suscripciones_vip (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  plan VARCHAR(30) NOT NULL CHECK (plan IN ('mensual', 'trimestral')),
  precio_usd NUMERIC(10,2) NOT NULL,
  descuento_pct INTEGER NOT NULL DEFAULT 15,
  envio_gratis BOOLEAN NOT NULL DEFAULT TRUE,
  estado VARCHAR(20) NOT NULL DEFAULT 'activa' CHECK (estado IN ('pendiente', 'activa', 'cancelada', 'rechazada')),
  metodo_pago VARCHAR(40) NOT NULL,
  referencia_pago VARCHAR(80) NOT NULL,
  banco VARCHAR(80),
  moneda_local VARCHAR(10) NOT NULL DEFAULT 'USD',
  monto_local NUMERIC(12,2),
  tasa_bcv NUMERIC(12,4),
  comprobante_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  fecha_inicio TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  fecha_fin TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS cupones (
  id SERIAL PRIMARY KEY,
  codigo VARCHAR(40) NOT NULL UNIQUE,
  tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('porcentaje', 'fijo')),
  valor NUMERIC(10,2) NOT NULL CHECK (valor > 0),
  minimo_usd NUMERIC(10,2) NOT NULL DEFAULT 0,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  expira_en TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS carritos (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER UNIQUE REFERENCES usuarios(id) ON DELETE CASCADE,
  session_token VARCHAR(80) UNIQUE,
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS carrito_items (
  id SERIAL PRIMARY KEY,
  carrito_id INTEGER NOT NULL REFERENCES carritos(id) ON DELETE CASCADE,
  variante_id INTEGER NOT NULL REFERENCES variantes_sku(id) ON DELETE CASCADE,
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  UNIQUE (carrito_id, variante_id)
);

CREATE TABLE IF NOT EXISTS pedidos (
  id SERIAL PRIMARY KEY,
  codigo_orden VARCHAR(30) NOT NULL UNIQUE,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
  direccion_id INTEGER REFERENCES direcciones(id) ON DELETE SET NULL,
  direccion_snapshot JSONB NOT NULL,
  cupon_codigo VARCHAR(40),
  subtotal_usd NUMERIC(10,2) NOT NULL,
  descuento_vip_usd NUMERIC(10,2) NOT NULL DEFAULT 0,
  descuento_cupon_usd NUMERIC(10,2) NOT NULL DEFAULT 0,
  envio_usd NUMERIC(10,2) NOT NULL DEFAULT 0,
  total_usd NUMERIC(10,2) NOT NULL,
  estado VARCHAR(30) NOT NULL DEFAULT 'pagado' CHECK (estado IN ('pendiente', 'pagado', 'preparando', 'enviado', 'entregado', 'cancelado')),
  stock_devuelto BOOLEAN NOT NULL DEFAULT FALSE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pedido_items (
  id SERIAL PRIMARY KEY,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  variante_id INTEGER REFERENCES variantes_sku(id) ON DELETE SET NULL,
  nombre_producto VARCHAR(140) NOT NULL,
  sku VARCHAR(50) NOT NULL,
  talla VARCHAR(20) NOT NULL,
  color VARCHAR(40) NOT NULL,
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  precio_unitario_usd NUMERIC(10,2) NOT NULL,
  subtotal_usd NUMERIC(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS pagos (
  id SERIAL PRIMARY KEY,
  pedido_id INTEGER NOT NULL UNIQUE REFERENCES pedidos(id) ON DELETE CASCADE,
  metodo VARCHAR(40) NOT NULL CHECK (metodo IN ('tarjeta', 'pago_movil', 'transferencia', 'cripto_usdt')),
  monto_usd NUMERIC(10,2) NOT NULL,
  moneda_local VARCHAR(10) NOT NULL DEFAULT 'USD',
  monto_local NUMERIC(12,2) NOT NULL,
  referencia VARCHAR(100) NOT NULL,
  ultimos_4 VARCHAR(4),
  banco VARCHAR(80),
  estado VARCHAR(20) NOT NULL DEFAULT 'aprobado' CHECK (estado IN ('aprobado', 'verificando', 'rechazado')),
  comprobante_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  pagado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS resenas (
  id SERIAL PRIMARY KEY,
  producto_id INTEGER NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  calificacion INTEGER NOT NULL CHECK (calificacion >= 1 AND calificacion <= 5),
  comentario TEXT NOT NULL,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (producto_id, usuario_id)
);

CREATE INDEX IF NOT EXISTS idx_productos_categoria ON productos(categoria_id);
CREATE INDEX IF NOT EXISTS idx_variantes_producto ON variantes_sku(producto_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_usuario ON pedidos(usuario_id);
CREATE INDEX IF NOT EXISTS idx_suscripciones_usuario ON suscripciones_vip(usuario_id);
CREATE INDEX IF NOT EXISTS idx_resenas_producto ON resenas(producto_id);

ALTER TABLE suscripciones_vip DROP CONSTRAINT IF EXISTS suscripciones_vip_estado_check;
ALTER TABLE suscripciones_vip ADD CONSTRAINT suscripciones_vip_estado_check CHECK (estado IN ('pendiente', 'activa', 'cancelada', 'rechazada'));
ALTER TABLE suscripciones_vip ADD COLUMN IF NOT EXISTS banco VARCHAR(80);
ALTER TABLE suscripciones_vip ADD COLUMN IF NOT EXISTS moneda_local VARCHAR(10) NOT NULL DEFAULT 'USD';
ALTER TABLE suscripciones_vip ADD COLUMN IF NOT EXISTS monto_local NUMERIC(12,2);
ALTER TABLE suscripciones_vip ADD COLUMN IF NOT EXISTS tasa_bcv NUMERIC(12,4);
ALTER TABLE suscripciones_vip ADD COLUMN IF NOT EXISTS comprobante_json JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS stock_devuelto BOOLEAN NOT NULL DEFAULT FALSE;
`;
