# Portafolio — Haminton Mena (Developer Jojama)

Migración completa del portafolio original (CodeIgniter 4 + MySQL) a **React (Next.js 15 App Router) + Node.js + Tailwind CSS + Supabase (PostgreSQL + Auth + RLS)**.

## Características
- **Conectado a Supabase (`portafolio-jojama`):** Tablas `perfil`, `proyectos` y `mensajes_contacto` con Row Level Security (RLS) habilitado.
- **Catálogo comercial de 10 sistemas de GitHub** con mockups HD en español (`public/mockups/`), filtro por categoría, búsqueda en tiempo real y 3 modalidades de licencia (`SaaS Mensual`, `Instalación Llave en Mano`, `Código Fuente`).
- **Selector COP / USD** + **Modo Claro por defecto / Modo Oscuro**.
- **Cierre y demos por WhatsApp** (`+57 312 494 3527`) + formulario de solicitud guardado en `mensajes_contacto`.
- **Dashboard Admin (`/dashboard`):** Autenticado con **Supabase Auth** para administrar proyectos, precios, perfil y solicitudes recibidas.

## Ejecución local
```bash
npm install
npm run dev
```

Configura `.env.local` usando `.env.example`.
