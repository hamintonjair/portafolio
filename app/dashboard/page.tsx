"use client";

import {
  ArrowLeft,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  Inbox,
  Layers,
  LogOut,
  Mail,
  MessageCircle,
  Moon,
  Phone,
  Plus,
  Save,
  Search,
  Shield,
  Star,
  Sun,
  Trash2,
  Upload,
  User,
} from "lucide-react";
import Link from "next/link";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { ProjectEditorModal } from "@/components/dashboard/ProjectEditorModal";
import { formatPrice } from "@/lib/format";
import { supabase } from "@/lib/supabase";
import { MensajeContactoRow, PerfilRow, ProyectoRow, ResenaRow } from "@/lib/types";

const PROJECTS_PER_PAGE = 5;
const MESSAGES_PER_PAGE = 6;

const EMPTY_PROJECT: ProyectoRow = {
  id: 0,
  slug: "",
  titulo: "",
  descripcion: "",
  imagen: "/mockups/sistema-contractual.png",
  url_demo: "",
  anio_desarrollo: 2026,
  tipo_proyecto: "Web / SaaS",
  categoria: "Comercio & POS",
  tecnologias: "React, Next.js, Node.js, Supabase",
  caracteristicas: [],
  ideal_para: "",
  url_repo: "",
  url_youtube: "",
  precio_saas_cop: 150000,
  precio_instalacion_cop: 950000,
  precio_codigo_cop: 1800000,
  destacado: "",
  activo: true,
  orden: 11,
};

export default function DashboardPage() {
  const [isDark, setIsDark] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [tab, setTab] = useState<"proyectos" | "perfil" | "mensajes" | "resenas">(
    "proyectos"
  );
  const [perfil, setPerfil] = useState<PerfilRow | null>(null);
  const [proyectos, setProyectos] = useState<ProyectoRow[]>([]);
  const [mensajes, setMensajes] = useState<MensajeContactoRow[]>([]);
  const [resenas, setResenas] = useState<ResenaRow[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Projects pagination & filter
  const [projSearch, setProjSearch] = useState("");
  const [projCatFilter, setProjCatFilter] = useState("Todas");
  const [projPage, setProjPage] = useState(1);
  const [editorState, setEditorState] = useState<{
    project: ProyectoRow | null;
    isNew: boolean;
  }>({ project: null, isNew: false });

  // Profile upload state
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingPerfil, setSavingPerfil] = useState(false);

  // Messages pagination & filter
  const [msgSearch, setMsgSearch] = useState("");
  const [msgFilter, setMsgFilter] = useState<"todos" | "no_leidos" | "leidos">(
    "todos"
  );
  const [msgPage, setMsgPage] = useState(1);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("jojama-portfolio-theme");
      const dark = saved === "dark";
      setIsDark(dark);
      document.documentElement.classList.toggle("dark", dark);
    } catch {
      setIsDark(false);
    }
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      try {
        localStorage.setItem("jojama-portfolio-theme", next ? "dark" : "light");
      } catch {
        // ignore
      }
      return next;
    });
  };

  const loadAll = async () => {
    const [pRes, prRes, mRes, rRes] = await Promise.all([
      supabase.from("perfil").select("*").limit(1).maybeSingle(),
      supabase.from("proyectos").select("*").order("orden", { ascending: true }),
      supabase
        .from("mensajes_contacto")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("resenas")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);
    if (pRes.data) setPerfil(pRes.data as PerfilRow);
    if (prRes.data) setProyectos(prRes.data as ProyectoRow[]);
    if (mRes.data) setMensajes(mRes.data as MensajeContactoRow[]);
    if (rRes.data) setResenas(rRes.data as ResenaRow[]);
  };

  const toggleResenaAprobada = async (r: ResenaRow) => {
    const next = !r.aprobado;
    const { error } = await supabase
      .from("resenas")
      .update({ aprobado: next })
      .eq("id", r.id);
    if (!error) {
      setResenas((prev) =>
        prev.map((x) => (x.id === r.id ? { ...x, aprobado: next } : x))
      );
      setFeedback(
        next ? "Reseña visible en el portafolio." : "Reseña ocultada."
      );
    }
  };

  const deleteResena = async (r: ResenaRow) => {
    if (!confirm(`¿Eliminar la reseña de "${r.nombre}"?`)) return;
    const { error } = await supabase.from("resenas").delete().eq("id", r.id);
    if (!error) {
      setResenas((prev) => prev.filter((x) => x.id !== r.id));
      setFeedback("Reseña eliminada.");
    }
  };

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUserEmail(data.user.email || "admin");
        loadAll().finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      setAuthError(error.message);
      return;
    }
    setUserEmail(data.user?.email || email);
    await loadAll();
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUserEmail(null);
  };

  const filteredProjects = useMemo(() => {
    const q = projSearch.trim().toLowerCase();
    return proyectos.filter((p) => {
      if (projCatFilter !== "Todas" && p.categoria !== projCatFilter)
        return false;
      if (!q) return true;
      return (
        p.titulo.toLowerCase().includes(q) ||
        p.categoria.toLowerCase().includes(q) ||
        p.tecnologias.toLowerCase().includes(q)
      );
    });
  }, [proyectos, projSearch, projCatFilter]);

  const totalProjPages = Math.max(
    1,
    Math.ceil(filteredProjects.length / PROJECTS_PER_PAGE)
  );
  const safeProjPage = Math.min(projPage, totalProjPages);
  const pagedProjects = filteredProjects.slice(
    (safeProjPage - 1) * PROJECTS_PER_PAGE,
    safeProjPage * PROJECTS_PER_PAGE
  );

  const unreadCount = useMemo(
    () => mensajes.filter((m) => !m.leido).length,
    [mensajes]
  );

  const filteredMessages = useMemo(() => {
    const q = msgSearch.trim().toLowerCase();
    return mensajes.filter((m) => {
      if (msgFilter === "no_leidos" && m.leido) return false;
      if (msgFilter === "leidos" && !m.leido) return false;
      if (!q) return true;
      return (
        m.nombre.toLowerCase().includes(q) ||
        m.mensaje.toLowerCase().includes(q) ||
        m.proyecto_interes.toLowerCase().includes(q) ||
        m.correo.toLowerCase().includes(q) ||
        m.telefono.toLowerCase().includes(q)
      );
    });
  }, [mensajes, msgSearch, msgFilter]);

  const totalMsgPages = Math.max(
    1,
    Math.ceil(filteredMessages.length / MESSAGES_PER_PAGE)
  );
  const safeMsgPage = Math.min(msgPage, totalMsgPages);
  const pagedMessages = filteredMessages.slice(
    (safeMsgPage - 1) * MESSAGES_PER_PAGE,
    safeMsgPage * MESSAGES_PER_PAGE
  );

  const toggleProjectActive = async (p: ProyectoRow) => {
    const next = !p.activo;
    const { error } = await supabase
      .from("proyectos")
      .update({ activo: next, updated_at: new Date().toISOString() })
      .eq("id", p.id);
    if (!error) {
      setProyectos((prev) =>
        prev.map((x) => (x.id === p.id ? { ...x, activo: next } : x))
      );
      setFeedback(
        `"${p.titulo}" ahora está ${next ? "visible" : "oculto"} en el portafolio.`
      );
    }
  };

  const deleteProyecto = async (p: ProyectoRow) => {
    if (!confirm(`¿Seguro que deseas eliminar "${p.titulo}"?`)) return;
    const { error } = await supabase.from("proyectos").delete().eq("id", p.id);
    if (!error) {
      setProyectos((prev) => prev.filter((x) => x.id !== p.id));
      setFeedback(`Proyecto "${p.titulo}" eliminado.`);
    }
  };

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !perfil) return;
    setUploadingAvatar(true);
    setFeedback(null);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `perfil/avatar-${Date.now()}.${ext}`;
      const { error } = await supabase.storage
        .from("portafolio-media")
        .upload(filePath, file, { upsert: true });
      if (error) {
        setFeedback(`Error subiendo foto: ${error.message}`);
        return;
      }
      const { data } = supabase.storage
        .from("portafolio-media")
        .getPublicUrl(filePath);
      setPerfil({ ...perfil, imagen: data.publicUrl });
      setFeedback(
        "Foto cargada. Haz clic en 'Guardar perfil completo' para aplicar."
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  const savePerfil = async (e: FormEvent) => {
    e.preventDefault();
    if (!perfil) return;
    setSavingPerfil(true);
    setFeedback(null);
    try {
      const { error } = await supabase
        .from("perfil")
        .update({
          nombre: perfil.nombre.trim(),
          titulo: perfil.titulo.trim(),
          descripcion: perfil.descripcion.trim(),
          imagen: perfil.imagen.trim(),
          facebook: perfil.facebook.trim(),
          git: perfil.git.trim(),
          linkedin: perfil.linkedin.trim(),
          instagram: perfil.instagram.trim(),
          youtube: perfil.youtube.trim(),
          telefono: perfil.telefono.trim(),
          correo: perfil.correo.trim(),
          frase: perfil.frase.trim(),
          tasa_usd_cop: Math.max(100, Number(perfil.tasa_usd_cop) || 4200),
          updated_at: new Date().toISOString(),
        })
        .eq("id", perfil.id);

      setFeedback(
        error
          ? `Error: ${error.message}`
          : "Todos los datos del perfil se guardaron en Supabase."
      );
    } finally {
      setSavingPerfil(false);
    }
  };

  const toggleMensajeLeido = async (m: MensajeContactoRow) => {
    const next = !m.leido;
    const { error } = await supabase
      .from("mensajes_contacto")
      .update({ leido: next })
      .eq("id", m.id);
    if (!error) {
      setMensajes((prev) =>
        prev.map((x) => (x.id === m.id ? { ...x, leido: next } : x))
      );
    }
  };

  const deleteMensaje = async (m: MensajeContactoRow) => {
    if (!confirm(`¿Eliminar la solicitud de ${m.nombre}?`)) return;
    const { error } = await supabase
      .from("mensajes_contacto")
      .delete()
      .eq("id", m.id);
    if (!error) {
      setMensajes((prev) => prev.filter((x) => x.id !== m.id));
      setFeedback("Solicitud eliminada.");
    }
  };

  const buildReplyWa = (m: MensajeContactoRow) => {
    const digits = m.telefono.replace(/[^\d]/g, "");
    const phone = digits.startsWith("57") ? digits : `57${digits}`;
    const text = `Hola ${m.nombre} 👋, te escribe Haminton de *Developer Jojama* sobre tu solicitud${
      m.proyecto_interes ? ` de *${m.proyecto_interes}*` : ""
    }. ¿Cuándo te queda bien ver la demo o cotización?`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  };

  const inputCls =
    "mt-1 w-full rounded-xl border border-[#E4E4E7] bg-[#F8F8FA] px-3.5 py-2.5 text-sm text-[#09090B] outline-none focus:border-[#F05A37] dark:border-[#23232A] dark:bg-[#08080A] dark:text-white";

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F8FA] text-[#09090B] dark:bg-[#000000] dark:text-white">
        Cargando panel administrativo...
      </div>
    );
  }

  if (!userEmail) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F8FA] p-4 text-[#09090B] transition-colors dark:bg-[#000000] dark:text-white">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md rounded-3xl border border-[#E4E4E7] bg-white p-8 shadow-xl dark:border-[#23232A] dark:bg-[#0F0F12]"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#F05A37]">
              <Shield className="h-5 w-5" />
              <span className="font-display text-xs font-bold uppercase tracking-[0.2em]">
                Supabase Auth
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] hover:border-[#F05A37] dark:border-[#23232A] dark:bg-[#16161B]"
                aria-label="Cambiar tema"
              >
                {isDark ? (
                  <Sun className="h-3.5 w-3.5 text-[#F05A37]" />
                ) : (
                  <Moon className="h-3.5 w-3.5" />
                )}
              </button>
              <Link
                href="/"
                className="inline-flex items-center gap-1 text-xs text-[#52525B] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Volver
              </Link>
            </div>
          </div>

          <h1 className="mt-4 font-heading text-2xl font-bold">
            Dashboard — Developer Jojama
          </h1>
          <p className="mt-1 text-xs text-[#52525B] dark:text-[#A1A1AA]">
            Inicia sesión con tu usuario de Supabase Auth para administrar
            proyectos, perfil completo y solicitudes de cotización.
          </p>

          <div className="mt-6 space-y-3">
            <input
              required
              type="email"
              placeholder="Correo de administrador"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
            />
            <input
              required
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputCls}
            />
          </div>

          {authError && (
            <p className="mt-3 text-xs text-[#D92B2B]">{authError}</p>
          )}

          <button
            type="submit"
            className="mt-5 w-full rounded-xl bg-[#F05A37] py-3 text-sm font-bold text-white hover:bg-[#ff6d4a]"
          >
            Iniciar sesión
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F8FA] p-4 text-[#09090B] transition-colors duration-200 dark:bg-[#000000] dark:text-white sm:p-8">
      <div className="mx-auto max-w-6xl">
        {/* Topbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E4E7] pb-5 dark:border-[#23232A]">
          <div className="flex items-center gap-4">
            <div className="rounded-xl border border-[#23232A] bg-[#0F0F12] px-3 py-1.5 shadow-sm dark:border-transparent dark:bg-transparent dark:p-0 dark:shadow-none">
              <img
                src="/logo-jojama.png"
                alt="Jojama"
                className="h-10 w-auto object-contain"
              />
            </div>
            <div>
              <Link
                href="/"
                className="inline-flex items-center gap-1 text-xs text-[#52525B] hover:text-[#F05A37] dark:text-[#A1A1AA]"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Ver portafolio público
              </Link>
              <h1 className="font-heading text-2xl font-bold">
                Dashboard — Developer Jojama
              </h1>
              <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                Conectado a Supabase como {userEmail}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4E4E7] bg-white text-[#09090B] shadow-sm hover:border-[#F05A37] dark:border-[#23232A] dark:bg-[#0F0F12] dark:text-white dark:shadow-none"
              aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
              title={isDark ? "Modo claro" : "Modo oscuro"}
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-[#F05A37]" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-xs font-semibold shadow-sm hover:border-[#D92B2B] dark:border-[#23232A] dark:bg-[#0F0F12] dark:shadow-none"
            >
              <LogOut className="h-4 w-4" /> Cerrar sesión
            </button>
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-sm dark:border-[#23232A] dark:bg-[#0F0F12] dark:shadow-none">
            <span className="font-display text-xs uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
              Sistemas en Catálogo
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-3xl font-bold">
                {proyectos.length}
              </span>
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {proyectos.filter((p) => p.activo).length} visibles
              </span>
            </div>
          </div>
          <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-sm dark:border-[#23232A] dark:bg-[#0F0F12] dark:shadow-none">
            <span className="font-display text-xs uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
              Solicitudes de Cotización
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-3xl font-bold">
                {mensajes.length}
              </span>
              <span className="text-xs font-medium text-[#F05A37]">
                {unreadCount} sin leer
              </span>
            </div>
          </div>
          <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-sm dark:border-[#23232A] dark:bg-[#0F0F12] dark:shadow-none">
            <span className="font-display text-xs uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
              Tasa USD → COP
            </span>
            <div className="mt-1 font-display text-3xl font-bold text-[#F05A37]">
              $
              {new Intl.NumberFormat("es-CO").format(
                perfil?.tasa_usd_cop || 4200
              )}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("proyectos")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-display text-sm font-bold uppercase tracking-wider ${
              tab === "proyectos"
                ? "bg-[#F05A37] text-white shadow-sm"
                : "border border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#09090B] dark:border-[#23232A] dark:bg-[#0F0F12] dark:text-[#A1A1AA] dark:hover:text-white"
            }`}
          >
            <Layers className="h-4 w-4" />
            Proyectos ({proyectos.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("perfil")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-display text-sm font-bold uppercase tracking-wider ${
              tab === "perfil"
                ? "bg-[#F05A37] text-white shadow-sm"
                : "border border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#09090B] dark:border-[#23232A] dark:bg-[#0F0F12] dark:text-[#A1A1AA] dark:hover:text-white"
            }`}
          >
            <User className="h-4 w-4" />
            Perfil Completo
          </button>
          <button
            type="button"
            onClick={() => setTab("mensajes")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-display text-sm font-bold uppercase tracking-wider ${
              tab === "mensajes"
                ? "bg-[#F05A37] text-white shadow-sm"
                : "border border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#09090B] dark:border-[#23232A] dark:bg-[#0F0F12] dark:text-[#A1A1AA] dark:hover:text-white"
            }`}
          >
            <Inbox className="h-4 w-4" />
            Cotizaciones ({mensajes.length})
            {unreadCount > 0 && (
              <span className="rounded-full bg-[#D92B2B] px-2 py-0.5 text-[11px] text-white">
                {unreadCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setTab("resenas")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-display text-sm font-bold uppercase tracking-wider ${
              tab === "resenas"
                ? "bg-[#F05A37] text-white shadow-sm"
                : "border border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#09090B] dark:border-[#23232A] dark:bg-[#0F0F12] dark:text-[#A1A1AA] dark:hover:text-white"
            }`}
          >
            <Star className="h-4 w-4" />
            Reseñas ({resenas.length})
          </button>
        </div>

        {feedback && (
          <div className="mt-4 rounded-xl border border-[#F05A37]/40 bg-[#F05A37]/10 px-4 py-2.5 text-xs font-medium">
            {feedback}
          </div>
        )}

        {/* TAB 1: PROYECTOS */}
        {tab === "proyectos" && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-1 flex-wrap gap-2">
                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
                  <input
                    type="search"
                    value={projSearch}
                    onChange={(e) => {
                      setProjSearch(e.target.value);
                      setProjPage(1);
                    }}
                    placeholder="Buscar proyecto..."
                    className="w-full rounded-xl border border-[#E4E4E7] bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-[#F05A37] dark:border-[#23232A] dark:bg-[#0F0F12] dark:text-white"
                  />
                </div>
                <select
                  value={projCatFilter}
                  onChange={(e) => {
                    setProjCatFilter(e.target.value);
                    setProjPage(1);
                  }}
                  className="rounded-xl border border-[#E4E4E7] bg-white px-3 py-2 text-xs outline-none focus:border-[#F05A37] dark:border-[#23232A] dark:bg-[#0F0F12] dark:text-white"
                >
                  <option value="Todas">Todas las categorías</option>
                  <option value="Gobierno & Gestión">Gobierno & Gestión</option>
                  <option value="Comercio & POS">Comercio & POS</option>
                  <option value="Salud & Bienestar">Salud & Bienestar</option>
                  <option value="Servicios & Técnico">Servicios & Técnico</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() =>
                  setEditorState({
                    project: { ...EMPTY_PROJECT, orden: proyectos.length + 1 },
                    isNew: true,
                  })
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F05A37] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#ff6d4a]"
              >
                <Plus className="h-4 w-4" /> Nuevo software
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#E4E4E7] bg-white shadow-sm dark:border-[#23232A] dark:bg-[#0F0F12] dark:shadow-none">
              <table className="w-full min-w-[820px] text-left text-xs">
                <thead className="border-b border-[#E4E4E7] bg-[#F8F8FA] font-display uppercase tracking-wider text-[#52525B] dark:border-[#23232A] dark:bg-[#0A0A0D] dark:text-[#A1A1AA]">
                  <tr>
                    <th className="px-4 py-3.5">Software</th>
                    <th className="px-4 py-3.5">SaaS / Mes</th>
                    <th className="px-4 py-3.5">Instalación</th>
                    <th className="px-4 py-3.5">Código Fuente</th>
                    <th className="px-4 py-3.5 text-center">Estado</th>
                    <th className="px-4 py-3.5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#23232A]">
                  {pagedProjects.map((p) => (
                    <tr
                      key={p.id}
                      className="hover:bg-[#F8F8FA] dark:hover:bg-[#16161C]"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.imagen}
                            alt={p.titulo}
                            className="h-11 w-16 shrink-0 rounded-lg border border-[#E4E4E7] object-cover dark:border-[#23232A]"
                          />
                          <div>
                            <div className="font-heading text-sm font-bold">
                              {p.titulo}
                            </div>
                            <span className="text-[11px] font-medium text-[#F05A37]">
                              {p.categoria} • {p.anio_desarrollo}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-display text-sm font-bold">
                        {p.precio_saas_cop > 0 ? (
                          formatPrice(p.precio_saas_cop, "COP")
                        ) : (
                          <span className="rounded-md bg-zinc-200/80 px-2 py-0.5 text-[11px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                            No aplica
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-display text-sm font-bold">
                        {p.precio_instalacion_cop > 0 ? (
                          formatPrice(p.precio_instalacion_cop, "COP")
                        ) : (
                          <span className="rounded-md bg-zinc-200/80 px-2 py-0.5 text-[11px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                            No aplica
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-display text-sm font-bold">
                        {p.precio_codigo_cop > 0 ? (
                          formatPrice(p.precio_codigo_cop, "COP")
                        ) : (
                          <span className="rounded-md bg-zinc-200/80 px-2 py-0.5 text-[11px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                            No aplica
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => toggleProjectActive(p)}
                          className={`rounded-lg px-2.5 py-1 font-display text-xs font-bold uppercase ${
                            p.activo
                              ? "border border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-500/40 dark:text-emerald-400"
                              : "bg-[#D92B2B] text-white"
                          }`}
                        >
                          {p.activo ? "Visible" : "Oculto"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setEditorState({ project: p, isNew: false })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] px-3 py-1.5 font-semibold hover:border-[#F05A37] dark:border-[#23232A] dark:bg-[#16161B]"
                          >
                            <Edit3 className="h-3.5 w-3.5 text-[#F05A37]" />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProyecto(p)}
                            className="rounded-lg border border-[#E4E4E7] p-1.5 text-[#52525B] hover:border-[#D92B2B] hover:text-[#D92B2B] dark:border-[#23232A] dark:text-[#A1A1AA]"
                            title="Eliminar"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination bar for Projects */}
            <div className="flex items-center justify-between text-xs text-[#52525B] dark:text-[#A1A1AA]">
              <span>
                Mostrando{" "}
                {filteredProjects.length === 0
                  ? 0
                  : (safeProjPage - 1) * PROJECTS_PER_PAGE + 1}
                –
                {Math.min(
                  safeProjPage * PROJECTS_PER_PAGE,
                  filteredProjects.length
                )}{" "}
                de {filteredProjects.length} proyectos
              </span>
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safeProjPage <= 1}
                  onClick={() => setProjPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[#09090B] disabled:opacity-40 dark:border-[#23232A] dark:bg-[#0F0F12] dark:text-white"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Anterior
                </button>
                <span className="px-2 font-display font-bold text-[#09090B] dark:text-white">
                  {safeProjPage} / {totalProjPages}
                </span>
                <button
                  type="button"
                  disabled={safeProjPage >= totalProjPages}
                  onClick={() =>
                    setProjPage((p) => Math.min(totalProjPages, p + 1))
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[#09090B] disabled:opacity-40 dark:border-[#23232A] dark:bg-[#0F0F12] dark:text-white"
                >
                  Siguiente <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PERFIL COMPLETO */}
        {tab === "perfil" && perfil && (
          <form
            onSubmit={savePerfil}
            className="mt-6 space-y-6 rounded-3xl border border-[#E4E4E7] bg-white p-6 shadow-sm dark:border-[#23232A] dark:bg-[#0F0F12] dark:shadow-none sm:p-8"
          >
            <div className="flex flex-col items-start gap-5 border-b border-[#E4E4E7] pb-6 dark:border-[#23232A] sm:flex-row sm:items-center">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full border-4 border-[#F05A37]">
                <img
                  src={perfil.imagen || "/uploads/foto.jpg"}
                  alt={perfil.nombre}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex-1 space-y-2">
                <label className="block font-display text-xs uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  Foto de perfil (URL o subir a Supabase Storage)
                </label>
                <input
                  value={perfil.imagen}
                  onChange={(e) =>
                    setPerfil({ ...perfil, imagen: e.target.value })
                  }
                  className={inputCls}
                />
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#F05A37]/40 bg-[#F05A37]/15 px-3 py-1.5 text-xs font-semibold text-[#F05A37] hover:bg-[#F05A37] hover:text-white dark:text-white">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingAvatar ? "Subiendo foto..." : "Subir nueva foto"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                  Nombre completo
                </label>
                <input
                  required
                  value={perfil.nombre}
                  onChange={(e) =>
                    setPerfil({ ...perfil, nombre: e.target.value })
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                  Título profesional
                </label>
                <input
                  required
                  value={perfil.titulo}
                  onChange={(e) =>
                    setPerfil({ ...perfil, titulo: e.target.value })
                  }
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                Frase personal
              </label>
              <input
                value={perfil.frase}
                onChange={(e) =>
                  setPerfil({ ...perfil, frase: e.target.value })
                }
                className={inputCls}
              />
            </div>

            <div>
              <label className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                Biografía / Descripción profesional
              </label>
              <textarea
                rows={4}
                value={perfil.descripcion}
                onChange={(e) =>
                  setPerfil({ ...perfil, descripcion: e.target.value })
                }
                className={inputCls}
              />
            </div>

            <div className="grid gap-4 border-t border-[#E4E4E7] pt-6 dark:border-[#23232A] sm:grid-cols-3">
              <div>
                <label className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                  Teléfono / WhatsApp
                </label>
                <input
                  value={perfil.telefono}
                  onChange={(e) =>
                    setPerfil({ ...perfil, telefono: e.target.value })
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  value={perfil.correo}
                  onChange={(e) =>
                    setPerfil({ ...perfil, correo: e.target.value })
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                  Tasa USD → COP
                </label>
                <input
                  type="number"
                  value={perfil.tasa_usd_cop}
                  onChange={(e) =>
                    setPerfil({
                      ...perfil,
                      tasa_usd_cop: Number(e.target.value) || 4200,
                    })
                  }
                  className={`${inputCls} font-display text-base font-bold`}
                />
              </div>
            </div>

            <div className="border-t border-[#E4E4E7] pt-6 dark:border-[#23232A]">
              <h3 className="font-display text-xs font-bold uppercase tracking-[0.18em] text-[#F05A37]">
                Redes Sociales (Supabase `perfil`)
              </h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                    GitHub
                  </label>
                  <input
                    value={perfil.git}
                    onChange={(e) =>
                      setPerfil({ ...perfil, git: e.target.value })
                    }
                    className={`${inputCls} text-xs`}
                  />
                </div>
                <div>
                  <label className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                    LinkedIn
                  </label>
                  <input
                    value={perfil.linkedin}
                    onChange={(e) =>
                      setPerfil({ ...perfil, linkedin: e.target.value })
                    }
                    className={`${inputCls} text-xs`}
                  />
                </div>
                <div>
                  <label className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                    YouTube
                  </label>
                  <input
                    value={perfil.youtube}
                    onChange={(e) =>
                      setPerfil({ ...perfil, youtube: e.target.value })
                    }
                    className={`${inputCls} text-xs`}
                  />
                </div>
                <div>
                  <label className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                    Facebook
                  </label>
                  <input
                    value={perfil.facebook}
                    onChange={(e) =>
                      setPerfil({ ...perfil, facebook: e.target.value })
                    }
                    className={`${inputCls} text-xs`}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                    Instagram
                  </label>
                  <input
                    value={perfil.instagram}
                    onChange={(e) =>
                      setPerfil({ ...perfil, instagram: e.target.value })
                    }
                    className={`${inputCls} text-xs`}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingPerfil}
                className="inline-flex items-center gap-2 rounded-xl bg-[#F05A37] px-6 py-3 text-sm font-bold text-white hover:bg-[#ff6d4a] disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {savingPerfil ? "Guardando..." : "Guardar perfil completo"}
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: BANDEJA CRM DE COTIZACIONES */}
        {tab === "mensajes" && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1 sm:max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
                <input
                  type="search"
                  value={msgSearch}
                  onChange={(e) => {
                    setMsgSearch(e.target.value);
                    setMsgPage(1);
                  }}
                  placeholder="Buscar por cliente, software o mensaje..."
                  className="w-full rounded-xl border border-[#E4E4E7] bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-[#F05A37] dark:border-[#23232A] dark:bg-[#0F0F12] dark:text-white"
                />
              </div>

              <div className="inline-flex rounded-xl border border-[#E4E4E7] bg-white p-1 text-xs dark:border-[#23232A] dark:bg-[#0F0F12]">
                {(
                  [
                    { id: "todos", label: "Todos" },
                    { id: "no_leidos", label: `Sin leer (${unreadCount})` },
                    { id: "leidos", label: "Leídos" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setMsgFilter(f.id);
                      setMsgPage(1);
                    }}
                    className={`rounded-lg px-3 py-1.5 font-semibold ${
                      msgFilter === f.id
                        ? "bg-[#F05A37] text-white"
                        : "text-[#52525B] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-white"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {pagedMessages.length === 0 ? (
              <div className="rounded-2xl border border-[#E4E4E7] bg-white p-10 text-center text-sm text-[#52525B] dark:border-[#23232A] dark:bg-[#0F0F12] dark:text-[#A1A1AA]">
                No hay solicitudes de cotización en esta vista.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {pagedMessages.map((m) => (
                  <article
                    key={m.id}
                    className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                      m.leido
                        ? "border-[#E4E4E7] bg-white shadow-sm dark:border-[#23232A] dark:bg-[#0F0F12]/80 dark:shadow-none"
                        : "border-[#F05A37]/60 bg-white shadow-md dark:border-[#F05A37]/50 dark:bg-[#0F0F12]"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-md px-2 py-0.5 font-display text-[11px] font-bold uppercase tracking-wider ${
                                m.leido
                                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                                  : "bg-[#F05A37] text-white"
                              }`}
                            >
                              {m.leido ? "Leído" : "Nueva solicitud"}
                            </span>
                            {m.proyecto_interes && (
                              <span className="rounded-md border border-[#E4E4E7] bg-[#F8F8FA] px-2 py-0.5 text-[11px] font-semibold text-[#F05A37] dark:border-[#23232A] dark:bg-[#16161B]">
                                {m.proyecto_interes}
                              </span>
                            )}
                          </div>
                          <h3 className="mt-2 font-heading text-lg font-bold">
                            {m.nombre}
                          </h3>
                        </div>

                        <span className="inline-flex items-center gap-1 text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                          <Clock className="h-3 w-3" />
                          {new Date(m.created_at).toLocaleDateString("es-CO", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>

                      <div className="mt-3 rounded-xl border border-[#E4E4E7] bg-[#F8F8FA] p-3.5 text-sm leading-relaxed text-[#27272A] dark:border-[#23232A] dark:bg-[#08080A] dark:text-[#E4E4E7]">
                        {m.mensaje}
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                        {m.telefono && (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#F8F8FA] px-2.5 py-1 dark:border-[#23232A] dark:bg-[#141419]">
                            <Phone className="h-3 w-3 text-[#F05A37]" />
                            {m.telefono}
                          </span>
                        )}
                        {m.correo && (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#F8F8FA] px-2.5 py-1 dark:border-[#23232A] dark:bg-[#141419]">
                            <Mail className="h-3 w-3 text-[#F05A37]" />
                            {m.correo}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E4E4E7] pt-4 dark:border-[#23232A]">
                      <div className="flex flex-wrap gap-2">
                        {m.telefono && (
                          <a
                            href={buildReplyWa(m)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#F05A37] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#ff6d4a]"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            Responder WhatsApp
                          </a>
                        )}
                        {m.correo && (
                          <a
                            href={`mailto:${m.correo}?subject=${encodeURIComponent(
                              `Cotización Developer Jojama — ${
                                m.proyecto_interes || "Software"
                              }`
                            )}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] px-3 py-1.5 text-xs font-semibold hover:border-[#F05A37] dark:border-[#23232A] dark:bg-[#16161B]"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            Correo
                          </a>
                        )}
                      </div>

                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleMensajeLeido(m)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] px-2.5 py-1.5 text-[11px] font-semibold hover:border-emerald-500/50 dark:border-[#23232A] dark:bg-[#16161B] dark:text-[#D4D4D8]"
                        >
                          <CheckCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                          {m.leido ? "No leído" : "Marcar leído"}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteMensaje(m)}
                          className="rounded-lg border border-[#E4E4E7] p-1.5 text-[#52525B] hover:border-[#D92B2B] hover:text-[#D92B2B] dark:border-[#23232A] dark:text-[#A1A1AA]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Pagination bar for Messages */}
            <div className="flex items-center justify-between text-xs text-[#52525B] dark:text-[#A1A1AA]">
              <span>
                Mostrando{" "}
                {filteredMessages.length === 0
                  ? 0
                  : (safeMsgPage - 1) * MESSAGES_PER_PAGE + 1}
                –
                {Math.min(
                  safeMsgPage * MESSAGES_PER_PAGE,
                  filteredMessages.length
                )}{" "}
                de {filteredMessages.length} solicitudes
              </span>
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safeMsgPage <= 1}
                  onClick={() => setMsgPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[#09090B] disabled:opacity-40 dark:border-[#23232A] dark:bg-[#0F0F12] dark:text-white"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Anterior
                </button>
                <span className="px-2 font-display font-bold text-[#09090B] dark:text-white">
                  {safeMsgPage} / {totalMsgPages}
                </span>
                <button
                  type="button"
                  disabled={safeMsgPage >= totalMsgPages}
                  onClick={() =>
                    setMsgPage((p) => Math.min(totalMsgPages, p + 1))
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[#09090B] disabled:opacity-40 dark:border-[#23232A] dark:bg-[#0F0F12] dark:text-white"
                >
                  Siguiente <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: RESEÑAS */}
        {tab === "resenas" && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-lg font-bold">
                Calificaciones y Comentarios de Clientes ({resenas.length})
              </h2>
            </div>

            {resenas.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D4D4D8] bg-white p-10 text-center text-xs text-[#71717A] dark:border-[#23232A] dark:bg-[#0F0F12]">
                Aún no hay reseñas registradas.
              </div>
            ) : (
              <div className="grid gap-3">
                {resenas.map((r) => {
                  const proj = proyectos.find((p) => p.id === r.proyecto_id);
                  return (
                    <div
                      key={r.id}
                      className="rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-sm dark:border-[#23232A] dark:bg-[#0F0F12]"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold">{r.nombre}</span>
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                              {r.calificacion}/5
                            </span>
                            {proj && (
                              <span className="rounded-lg bg-[#F4F4F5] px-2 py-0.5 text-[11px] font-semibold text-[#52525B] dark:bg-[#18181F] dark:text-[#A1A1AA]">
                                {proj.titulo}
                              </span>
                            )}
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                r.aprobado
                                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                  : "bg-zinc-500/15 text-zinc-600 dark:text-zinc-400"
                              }`}
                            >
                              {r.aprobado ? "Visible" : "Oculta"}
                            </span>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-[#27272A] dark:text-[#E4E4E7]">
                            {r.comentario}
                          </p>
                          <p className="mt-1.5 text-[11px] text-[#71717A]">
                            {new Date(r.created_at).toLocaleString("es-CO")}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleResenaAprobada(r)}
                            className="rounded-lg border border-[#E4E4E7] px-3 py-1.5 text-xs font-semibold hover:border-[#F05A37] dark:border-[#23232A]"
                          >
                            {r.aprobado ? "Ocultar" : "Mostrar"}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteResena(r)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-500 hover:text-white dark:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Eliminar
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {editorState.project && (
        <ProjectEditorModal
          project={editorState.project}
          isNew={editorState.isNew}
          onClose={() => setEditorState({ project: null, isNew: false })}
          onSaved={async () => {
            await loadAll();
            setFeedback(
              editorState.isNew
                ? "Nuevo software creado en Supabase."
                : "Software actualizado en Supabase."
            );
          }}
        />
      )}
    </div>
  );
}
