-- ============================================================
-- Schema completo de Supabase (PostgreSQL) — Portafolio Jojama
-- Incluye: perfil, proyectos, mensajes_contacto, resenas + RLS
-- ============================================================

-- 1. Tabla perfil
CREATE TABLE IF NOT EXISTS public.perfil (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre TEXT NOT NULL DEFAULT 'Haminton Mena',
  titulo TEXT NOT NULL DEFAULT '',
  descripcion TEXT NOT NULL DEFAULT '',
  imagen TEXT NOT NULL DEFAULT '',
  facebook TEXT NOT NULL DEFAULT '',
  git TEXT NOT NULL DEFAULT '',
  linkedin TEXT NOT NULL DEFAULT '',
  instagram TEXT NOT NULL DEFAULT '',
  youtube TEXT NOT NULL DEFAULT '',
  telefono TEXT NOT NULL DEFAULT '',
  correo TEXT NOT NULL DEFAULT '',
  frase TEXT NOT NULL DEFAULT '',
  tasa_usd_cop INTEGER NOT NULL DEFAULT 4200,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Tabla proyectos
CREATE TABLE IF NOT EXISTS public.proyectos (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  titulo TEXT NOT NULL,
  descripcion TEXT NOT NULL DEFAULT '',
  imagen TEXT NOT NULL DEFAULT '',
  galeria JSONB NOT NULL DEFAULT '[]'::jsonb,
  url_demo TEXT NOT NULL DEFAULT '',
  anio_desarrollo INTEGER NOT NULL DEFAULT 2026,
  tipo_proyecto TEXT NOT NULL DEFAULT 'Web / SaaS',
  categoria TEXT NOT NULL DEFAULT 'Comercio & POS',
  tecnologias TEXT NOT NULL DEFAULT '',
  caracteristicas JSONB NOT NULL DEFAULT '[]'::jsonb,
  ideal_para TEXT NOT NULL DEFAULT '',
  url_repo TEXT NOT NULL DEFAULT '',
  url_youtube TEXT NOT NULL DEFAULT '',
  precio_saas_cop INTEGER NOT NULL DEFAULT 0,
  precio_instalacion_cop INTEGER NOT NULL DEFAULT 0,
  precio_codigo_cop INTEGER NOT NULL DEFAULT 0,
  destacado TEXT NOT NULL DEFAULT '',
  activo BOOLEAN NOT NULL DEFAULT true,
  orden INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_proyectos_activo_orden
  ON public.proyectos (activo, orden ASC);

-- 3. Tabla mensajes_contacto
CREATE TABLE IF NOT EXISTS public.mensajes_contacto (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre TEXT NOT NULL,
  correo TEXT NOT NULL DEFAULT '',
  telefono TEXT NOT NULL DEFAULT '',
  proyecto_interes TEXT NOT NULL DEFAULT '',
  modalidad TEXT NOT NULL DEFAULT '',
  mensaje TEXT NOT NULL,
  leido BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_mensajes_created
  ON public.mensajes_contacto (created_at DESC);

-- 4. Tabla resenas (calificaciones y comentarios de clientes)
CREATE TABLE IF NOT EXISTS public.resenas (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  proyecto_id BIGINT NOT NULL REFERENCES public.proyectos(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  calificacion SMALLINT NOT NULL CHECK (calificacion BETWEEN 1 AND 5),
  comentario TEXT NOT NULL,
  aprobado BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_resenas_proyecto_created
  ON public.resenas (proyecto_id, created_at DESC);

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================

ALTER TABLE public.perfil ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proyectos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mensajes_contacto ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resenas ENABLE ROW LEVEL SECURITY;

-- Perfil
DROP POLICY IF EXISTS "Lectura pública de perfil" ON public.perfil;
CREATE POLICY "Lectura pública de perfil"
  ON public.perfil FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admin gestiona perfil" ON public.perfil;
CREATE POLICY "Admin gestiona perfil"
  ON public.perfil FOR ALL USING (auth.role() = 'authenticated');

-- Proyectos
DROP POLICY IF EXISTS "Lectura pública de proyectos activos" ON public.proyectos;
CREATE POLICY "Lectura pública de proyectos activos"
  ON public.proyectos FOR SELECT
  USING (activo = true OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin gestiona proyectos" ON public.proyectos;
CREATE POLICY "Admin gestiona proyectos"
  ON public.proyectos FOR ALL USING (auth.role() = 'authenticated');

-- Mensajes de contacto
DROP POLICY IF EXISTS "Visitantes envían cotizaciones" ON public.mensajes_contacto;
CREATE POLICY "Visitantes envían cotizaciones"
  ON public.mensajes_contacto FOR INSERT
  WITH CHECK (length(trim(nombre)) > 0 AND length(trim(mensaje)) > 0);

DROP POLICY IF EXISTS "Admin gestiona mensajes" ON public.mensajes_contacto;
CREATE POLICY "Admin gestiona mensajes"
  ON public.mensajes_contacto FOR ALL USING (auth.role() = 'authenticated');

-- Reseñas
DROP POLICY IF EXISTS "Lectura pública de reseñas aprobadas" ON public.resenas;
CREATE POLICY "Lectura pública de reseñas aprobadas"
  ON public.resenas FOR SELECT
  USING (aprobado = true OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Cualquier visitante puede publicar reseña" ON public.resenas;
CREATE POLICY "Cualquier visitante puede publicar reseña"
  ON public.resenas FOR INSERT
  WITH CHECK (
    calificacion BETWEEN 1 AND 5
    AND length(trim(nombre)) >= 2
    AND length(trim(comentario)) >= 5
  );

DROP POLICY IF EXISTS "Admin puede moderar reseñas" ON public.resenas;
CREATE POLICY "Admin puede moderar reseñas"
  ON public.resenas FOR UPDATE
  USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin puede eliminar reseñas" ON public.resenas;
CREATE POLICY "Admin puede eliminar reseñas"
  ON public.resenas FOR DELETE
  USING (auth.role() = 'authenticated');
