"use client";

import {
  ArrowDown,
  ArrowUpDown,
  Award,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Cloud,
  Code2,
  ExternalLink,
  Eye,
  Github,
  GraduationCap,
  HeartPulse,
  Images,
  Layers,
  Linkedin,
  Lock,
  Mail,
  MessageCircle,
  Moon,
  PlayCircle,
  Rocket,
  Search,
  Send,
  Server,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Sun,
  Wrench,
  X,
  Youtube,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { formatPrice } from "@/lib/format";
import {
  CurrencyCode,
  LicenseTierKey,
  PerfilRow,
  ProjectRatingSummary,
  ProyectoRow,
} from "@/lib/types";
import {
  LICENSE_DETAILS,
  ModalTab,
  ProductDetailModal,
} from "./ProductDetailModal";

interface PortafolioClientProps {
  perfil: PerfilRow;
  proyectos: ProyectoRow[];
  initialRatings?: Record<number, ProjectRatingSummary>;
}

type SortKey = "orden" | "price_asc" | "price_desc" | "az";
type StackFilter = "all" | "js" | "php" | "dotnet";

const SKILLS = [
  {
    title: "Desarrollo Full-Stack",
    desc: "React, Next.js, Node.js, TypeScript, PHP (Laravel / CodeIgniter), Python (Flask / FastAPI), Java y C#.",
  },
  {
    title: "Inteligencia Artificial & Data",
    desc: "Automatización con IA, agentes, Python, Pandas, NumPy y arquitecturas modernas con LLMs.",
  },
  {
    title: "Cloud & Bases de Datos",
    desc: "Supabase, PostgreSQL, MySQL, SQL Server, AWS, Render, Docker y despliegues en producción.",
  },
  {
    title: "Ciberseguridad & Soporte",
    desc: "Análisis de vulnerabilidades, hacking ético, redes, servidores y arquitectura segura (RLS / Auth).",
  },
];

const EDUCATION = [
  "Bootcamp en Inteligencia Artificial — Cymetria (2024)",
  "Fundamentos de Ciberseguridad — Google (2024)",
  "Desarrollo de Aplicaciones en Python y AWS — Coursera (2024)",
  "Data Science e Inteligencia Artificial — Universidad de Antioquia (2023)",
  "Ciberseguridad & Programación Web — Universidad de Antioquia (2023)",
  "Marketing Digital — Universidad de Antioquia (2023)",
];

const FAQS = [
  {
    q: "¿Puedo ver una demostración en vivo antes de comprar?",
    a: "Sí. Todos los sistemas cuentan con demostración en vivo (ya sea mediante enlace directo en la ficha o agendando una sesión rápida de 15 minutos por WhatsApp / Meet) para que pruebes cada módulo antes de decidir.",
  },
  {
    q: "¿Cuál es la diferencia entre Plan SaaS, Instalación y Código Fuente?",
    a: "En Plan Nube / SaaS pagas una mensualidad baja y nosotros nos encargamos del servidor, SSL y soporte. En Instalación Llave en Mano haces un pago único y montamos el sistema en tu propio hosting/servidor o PC. En Licencia Código Fuente recibes todo el repositorio y base de datos para modificarlo libremente.",
  },
  {
    q: "¿Pueden personalizar el software con mi logo y módulos extra?",
    a: "Totalmente. Incluimos la personalización básica de marca (logo, nombre, colores y datos de facturación) y también desarrollamos módulos adicionales a la medida si tu negocio tiene reglas específicas.",
  },
  {
    q: "¿Qué métodos de pago aceptan y cuánto tarda la entrega?",
    a: "Aceptamos pagos en Pesos Colombianos (Nequi, Daviplata, transferencia bancaria) y en Dólares (PayPal / Deel). La activación SaaS tarda 24 horas y una instalación llave en mano entre 48 y 72 horas.",
  },
];

export function PortafolioClient({
  perfil,
  proyectos,
  initialRatings = {},
}: PortafolioClientProps) {
  const [currency, setCurrency] = useState<CurrencyCode>("COP");
  const [isDark, setIsDark] = useState(false);
  const [globalTier, setGlobalTier] = useState<LicenseTierKey>("saas");
  const [activeCategory, setActiveCategory] = useState<string>("Todos");
  const [stackFilter, setStackFilter] = useState<StackFilter>("all");
  const [onlyWithDemo, setOnlyWithDemo] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>("orden");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<ProyectoRow | null>(null);
  const [selectedInitialTab, setSelectedInitialTab] =
    useState<ModalTab>("modulos");
  const [ratingsMap, setRatingsMap] =
    useState<Record<number, ProjectRatingSummary>>(initialRatings);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const openProjectModal = (p: ProyectoRow, tab: ModalTab = "modulos") => {
    setSelectedInitialTab(tab);
    setSelected(p);
  };

  // Contact form state
  const [form, setForm] = useState({
    nombre: "",
    correo: "",
    telefono: "",
    proyecto_interes: "",
    modalidad: "Plan Nube / SaaS",
    mensaje: "",
  });
  const [sending, setSending] = useState(false);
  const [sentOk, setSentOk] = useState<string | null>(null);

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

  const whatsappFull = perfil.telefono.startsWith("57")
    ? perfil.telefono
    : `57${perfil.telefono}`;

  const waLink = (text: string) =>
    `https://wa.me/${whatsappFull}?text=${encodeURIComponent(text)}`;

  const demosCount = useMemo(
    () => proyectos.filter((p) => p.url_demo && p.url_demo.trim() !== "").length,
    [proyectos]
  );

  const categories = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of proyectos) {
      map.set(p.categoria, (map.get(p.categoria) || 0) + 1);
    }
    return [
      { id: "Todos", count: proyectos.length },
      ...Array.from(map.entries()).map(([id, count]) => ({ id, count })),
    ];
  }, [proyectos]);

  const getTierPrice = (p: ProyectoRow, k: LicenseTierKey) =>
    k === "saas"
      ? p.precio_saas_cop
      : k === "install"
      ? p.precio_instalacion_cop
      : p.precio_codigo_cop;

  const resolveCardTier = (p: ProyectoRow, preferred: LicenseTierKey): LicenseTierKey => {
    if (getTierPrice(p, preferred) > 0) return preferred;
    const order: LicenseTierKey[] = ["install", "source", "saas"];
    return order.find((k) => getTierPrice(p, k) > 0) || preferred;
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = proyectos.filter((p) => {
      if (activeCategory !== "Todos" && p.categoria !== activeCategory)
        return false;
      if (onlyWithDemo && (!p.url_demo || !p.url_demo.trim())) return false;

      if (stackFilter !== "all") {
        const tech = p.tecnologias.toLowerCase();
        if (
          stackFilter === "js" &&
          !(
            tech.includes("react") ||
            tech.includes("next") ||
            tech.includes("node") ||
            tech.includes("typescript")
          )
        )
          return false;
        if (
          stackFilter === "php" &&
          !(tech.includes("php") || tech.includes("codeigniter"))
        )
          return false;
        if (
          stackFilter === "dotnet" &&
          !(tech.includes("c#") || tech.includes(".net") || tech.includes("sql server"))
        )
          return false;
      }

      if (!q) return true;
      return (
        p.titulo.toLowerCase().includes(q) ||
        p.descripcion.toLowerCase().includes(q) ||
        p.tecnologias.toLowerCase().includes(q) ||
        p.categoria.toLowerCase().includes(q) ||
        p.ideal_para.toLowerCase().includes(q) ||
        p.caracteristicas.some((c) => c.toLowerCase().includes(q))
      );
    });

    const sorted = [...list];
    if (sortBy === "price_asc") {
      sorted.sort(
        (a, b) =>
          getTierPrice(a, resolveCardTier(a, globalTier)) -
          getTierPrice(b, resolveCardTier(b, globalTier))
      );
    } else if (sortBy === "price_desc") {
      sorted.sort(
        (a, b) =>
          getTierPrice(b, resolveCardTier(b, globalTier)) -
          getTierPrice(a, resolveCardTier(a, globalTier))
      );
    } else if (sortBy === "az") {
      sorted.sort((a, b) => a.titulo.localeCompare(b.titulo, "es"));
    } else {
      sorted.sort((a, b) => a.orden - b.orden);
    }
    return sorted;
  }, [
    proyectos,
    activeCategory,
    onlyWithDemo,
    stackFilter,
    search,
    sortBy,
    globalTier,
  ]);

  const hasActiveFilters =
    activeCategory !== "Todos" ||
    stackFilter !== "all" ||
    onlyWithDemo ||
    search.trim() !== "";

  const resetFilters = () => {
    setActiveCategory("Todos");
    setStackFilter("all");
    setOnlyWithDemo(false);
    setSearch("");
    setSortBy("orden");
  };

  const handleQuoteFromModal = (
    proyectoTitulo: string,
    modalidadLabel: string
  ) => {
    setSelected(null);
    setForm((prev) => ({
      ...prev,
      proyecto_interes: proyectoTitulo,
      modalidad: modalidadLabel,
      mensaje:
        prev.mensaje ||
        `Hola, me interesa conocer la demo y cotización de ${proyectoTitulo} (${modalidadLabel}).`,
    }));
    const el = document.getElementById("contacto");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    setSentOk(null);
    try {
      const res = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSentOk(
          "¡Solicitud enviada con éxito! La revisaremos de inmediato y te contactaremos."
        );
        setForm({
          nombre: "",
          correo: "",
          telefono: "",
          proyecto_interes: "",
          modalidad: "Plan Nube / SaaS",
          mensaje: "",
        });
      } else {
        setSentOk(
          "Hubo un problema al enviar. También puedes escribirnos directo por WhatsApp."
        );
      }
    } finally {
      setSending(false);
    }
  };

  const categoryIcon = (cat: string) => {
    if (cat.includes("Gobierno")) return <Building2 className="h-3.5 w-3.5" />;
    if (cat.includes("Comercio")) return <ShoppingBag className="h-3.5 w-3.5" />;
    if (cat.includes("Salud")) return <HeartPulse className="h-3.5 w-3.5" />;
    if (cat.includes("Servicios")) return <Wrench className="h-3.5 w-3.5" />;
    if (cat.includes("Educación"))
      return <GraduationCap className="h-3.5 w-3.5" />;
    return <Layers className="h-3.5 w-3.5" />;
  };

  return (
    <div className="min-h-screen bg-[#F8F8FA] text-[#09090B] transition-colors duration-200 dark:bg-[#000000] dark:text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#E4E4E7] bg-white/90 backdrop-blur-md dark:border-[#23232A] dark:bg-[#000000]/90">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <a
            href="#"
            className="flex items-center gap-3 rounded-xl border border-[#23232A] bg-[#0F0F12] px-3 py-1.5 shadow-sm dark:border-transparent dark:bg-transparent dark:p-0 dark:shadow-none"
          >
            <img
              src="/logo-jojama.png"
              alt="Developer Jojama"
              className="h-10 w-auto object-contain"
            />
            <span className="hidden border-l border-[#2D2D37] pl-3 font-display text-sm font-bold uppercase tracking-[0.16em] text-white sm:inline">
              {perfil.nombre}
            </span>
          </a>

          <nav className="hidden items-center gap-6 text-sm font-medium text-[#52525B] dark:text-[#A1A1AA] md:flex">
            <a
              href="#proyectos"
              className="transition hover:text-[#F05A37]"
            >
              Sistemas ({proyectos.length})
            </a>
            <a
              href="#modalidades"
              className="transition hover:text-[#F05A37]"
            >
              Licencias
            </a>
            <a
              href="#habilidades"
              className="transition hover:text-[#F05A37]"
            >
              Experiencia
            </a>
            <a
              href="#faq"
              className="transition hover:text-[#F05A37]"
            >
              FAQ
            </a>
            <a
              href="#contacto"
              className="transition hover:text-[#F05A37]"
            >
              Cotizar
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] transition hover:border-[#F05A37] dark:border-[#23232A] dark:bg-[#0F0F12]"
              aria-label="Cambiar tema"
              title={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-[#F05A37]" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <div className="inline-flex items-center rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] p-1 dark:border-[#23232A] dark:bg-[#0F0F12]">
              {(["COP", "USD"] as CurrencyCode[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`rounded-lg px-2.5 py-1.5 font-display text-xs font-bold uppercase tracking-wider transition ${
                    currency === c
                      ? "bg-[#F05A37] text-white shadow-sm"
                      : "text-[#52525B] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-white"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <a
              href={waLink(
                "Hola Haminton 👋, vi tu portafolio Developer Jojama y quiero cotizar un software."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2 rounded-xl bg-[#F05A37] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-[#F05A37]/20 transition hover:bg-[#ff6d4a] sm:inline-flex"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#E4E4E7] bg-white dark:border-[#23232A]/70 dark:bg-[#000000]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-[440px] w-[640px] rounded-full bg-[#F05A37]/12 blur-[130px]"
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.25fr_0.75fr] lg:px-8 lg:py-20">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#F05A37]/35 bg-[#FFF5F2] px-3.5 py-1.5 font-display text-xs font-bold uppercase tracking-[0.18em] text-[#F05A37] dark:bg-[#0F0F12]">
                <Code2 className="h-3.5 w-3.5" />
                Developer Jojama • +10 Años
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                Disponible para demos hoy
              </span>
            </div>

            <h1 className="mt-5 font-heading text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl">
              {perfil.nombre} —{" "}
              <span className="text-[#F05A37]">{perfil.titulo}</span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA] sm:text-base">
              {perfil.descripcion}
            </p>

            {perfil.frase && (
              <blockquote className="mt-5 border-l-4 border-[#F05A37] pl-4 text-sm italic text-[#3F3F46] dark:text-[#D4D4D8]">
                “{perfil.frase}”
              </blockquote>
            )}

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#proyectos"
                className="inline-flex items-center gap-2 rounded-xl bg-[#F05A37] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#F05A37]/25 transition hover:-translate-y-0.5 hover:bg-[#ff6d4a]"
              >
                Explorar {proyectos.length} sistemas en venta
                <ArrowDown className="h-4 w-4" />
              </a>
              <a
                href={waLink(
                  "Hola Haminton 👋, quiero agendar una demo en vivo de tus softwares."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-6 py-3.5 text-sm font-semibold transition hover:border-[#F05A37] dark:border-[#23232A] dark:bg-[#0F0F12]"
              >
                <MessageCircle className="h-4 w-4 text-[#F05A37]" />
                Agendar Demo en Vivo
              </a>
            </div>

            {/* Social Links */}
            <div className="mt-7 flex flex-wrap items-center gap-2.5 text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
              {perfil.git && (
                <a
                  href={perfil.git}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#F8F8FA] px-3 py-1.5 transition hover:border-[#F05A37] dark:border-[#23232A] dark:bg-[#0F0F12]"
                >
                  <Github className="h-3.5 w-3.5" /> GitHub
                </a>
              )}
              {perfil.linkedin && (
                <a
                  href={perfil.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#F8F8FA] px-3 py-1.5 transition hover:border-[#F05A37] dark:border-[#23232A] dark:bg-[#0F0F12]"
                >
                  <Linkedin className="h-3.5 w-3.5" /> LinkedIn
                </a>
              )}
              {perfil.youtube && (
                <a
                  href={perfil.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#F8F8FA] px-3 py-1.5 transition hover:border-[#F05A37] dark:border-[#23232A] dark:bg-[#0F0F12]"
                >
                  <Youtube className="h-3.5 w-3.5" /> YouTube
                </a>
              )}
              {perfil.correo && (
                <a
                  href={`mailto:${perfil.correo}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#F8F8FA] px-3 py-1.5 transition hover:border-[#F05A37] dark:border-[#23232A] dark:bg-[#0F0F12]"
                >
                  <Mail className="h-3.5 w-3.5" /> {perfil.correo}
                </a>
              )}
            </div>
          </div>

          {/* Profile Card */}
          <div className="mx-auto w-full max-w-sm rounded-3xl border border-[#E4E4E7] bg-[#F8F8FA] p-6 text-center shadow-sm dark:border-[#23232A] dark:bg-[#0F0F12]">
            <div className="mx-auto h-36 w-36 overflow-hidden rounded-full border-4 border-[#F05A37] shadow-lg">
              <img
                src={perfil.imagen || "/uploads/foto.jpg"}
                alt={perfil.nombre}
                className="h-full w-full object-cover"
              />
            </div>
            <h2 className="mt-4 font-heading text-xl font-bold">
              {perfil.nombre}
            </h2>
            <p className="mt-1 text-xs font-medium text-[#F05A37]">
              Developer Jojama • Colombia
            </p>
            <p className="mt-2 text-xs text-[#52525B] dark:text-[#A1A1AA]">
              Software probado en producción, adaptable a tu negocio y con soporte
              directo.
            </p>

            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[#E4E4E7] pt-4 dark:border-[#23232A]">
              <div>
                <div className="font-display text-2xl font-bold text-[#F05A37]">
                  10+
                </div>
                <div className="text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                  Años exp.
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#F05A37]">
                  {proyectos.length}
                </div>
                <div className="text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                  Sistemas
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#F05A37]">
                  24-72h
                </div>
                <div className="text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                  Entrega
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 3 License Modes Strip */}
      <section
        id="modalidades"
        className="border-b border-[#E4E4E7] bg-[#F4F4F6] py-10 dark:border-[#23232A] dark:bg-[#08080A]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#F05A37]">
                Elige cómo quieres adquirir tu software
              </span>
              <h2 className="mt-1 font-heading text-xl font-bold sm:text-2xl">
                Haz clic en una modalidad para ver todos los precios del catálogo
              </h2>
            </div>
            <span className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
              Moneda activa: <strong className="text-[#F05A37]">{currency}</strong>
            </span>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {(["saas", "install", "source"] as LicenseTierKey[]).map((k) => {
              const meta = LICENSE_DETAILS[k];
              const active = globalTier === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setGlobalTier(k);
                    const el = document.getElementById("proyectos");
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={`group flex flex-col justify-between rounded-2xl border p-5 text-left transition-all ${
                    active
                      ? "border-[#F05A37] bg-white shadow-md shadow-[#F05A37]/10 ring-2 ring-[#F05A37]/20 dark:bg-[#141418]"
                      : "border-[#E4E4E7] bg-white/80 hover:border-[#F05A37]/50 dark:border-[#23232A] dark:bg-[#0F0F12]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#F05A37]/15 text-[#F05A37]">
                        {k === "saas" ? (
                          <Cloud className="h-4 w-4" />
                        ) : k === "install" ? (
                          <Server className="h-4 w-4" />
                        ) : (
                          <Code2 className="h-4 w-4" />
                        )}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-display text-[11px] font-bold uppercase tracking-wider ${
                          active
                            ? "bg-[#F05A37] text-white"
                            : "bg-[#F4F4F5] text-[#52525B] dark:bg-[#1C1C22] dark:text-[#A1A1AA]"
                        }`}
                      >
                        {active ? "Vista activa" : meta.badge}
                      </span>
                    </div>
                    <h3 className="mt-3 font-heading text-base font-bold">
                      {meta.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                      {meta.summary}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-[#E4E4E7] pt-3 text-[11px] font-semibold text-[#F05A37] dark:border-[#23232A]">
                    <span>{meta.delivery}</span>
                    <span>Ver precios →</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Projects Showcase */}
      <main
        id="proyectos"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <span className="font-display text-sm font-bold uppercase tracking-[0.2em] text-[#F05A37]">
              Catálogo Comercial • Developer Jojama
            </span>
            <h2 className="mt-1 font-heading text-3xl font-bold sm:text-4xl">
              Sistemas Listos para Impulsar tu Negocio
            </h2>
          </div>

          {/* Search + Sort */}
          <div className="flex w-full flex-col gap-2.5 sm:flex-row lg:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar POS, Spa, Gimnasio, PHP..."
                className="w-full rounded-xl border border-[#E4E4E7] bg-white py-2.5 pl-10 pr-9 text-sm outline-none focus:border-[#F05A37] dark:border-[#23232A] dark:bg-[#0F0F12] dark:text-white"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#09090B] dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="relative">
              <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#71717A]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className="w-full appearance-none rounded-xl border border-[#E4E4E7] bg-white py-2.5 pl-8 pr-8 text-xs font-semibold outline-none focus:border-[#F05A37] dark:border-[#23232A] dark:bg-[#0F0F12] dark:text-white"
              >
                <option value="orden">Orden: Destacados</option>
                <option value="price_asc">Precio: Menor a mayor</option>
                <option value="price_desc">Precio: Mayor a menor</option>
                <option value="az">Nombre: A - Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 font-display text-xs font-bold uppercase tracking-wider transition-all sm:text-sm ${
                  active
                    ? "border-[#F05A37] bg-[#F05A37] text-white shadow-md shadow-[#F05A37]/25"
                    : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#F05A37]/50 dark:border-[#23232A] dark:bg-[#0F0F12] dark:text-[#A1A1AA]"
                }`}
              >
                {categoryIcon(cat.id)}
                {cat.id}
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] ${
                    active
                      ? "bg-black/25 text-white"
                      : "bg-[#F4F4F5] dark:bg-[#18181F]"
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Secondary Dynamic Filter Bar: Tech Stack + Global Price Mode + Demo Toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E4E4E7] bg-white p-3 dark:border-[#23232A] dark:bg-[#0F0F12]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
              Tecnología:
            </span>
            {[
              { id: "all" as StackFilter, label: "Todas" },
              { id: "js" as StackFilter, label: "React / Next.js" },
              { id: "php" as StackFilter, label: "PHP / CodeIgniter" },
              { id: "dotnet" as StackFilter, label: "C# / Windows" },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStackFilter(s.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  stackFilter === s.id
                    ? "bg-[#09090B] text-white dark:bg-white dark:text-[#09090B]"
                    : "bg-[#F4F4F5] text-[#52525B] hover:bg-[#E4E4E7] dark:bg-[#18181F] dark:text-[#A1A1AA]"
                }`}
              >
                {s.label}
              </button>
            ))}

            {demosCount > 0 && (
              <button
                type="button"
                onClick={() => setOnlyWithDemo((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  onlyWithDemo
                    ? "bg-emerald-500 text-white"
                    : "bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                }`}
              >
                <PlayCircle className="h-3.5 w-3.5" />
                Con Demo en vivo ({demosCount})
              </button>
            )}
          </div>

          {/* License price preview toggle */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
              Ver precios:
            </span>
            <div className="inline-flex rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] p-0.5 dark:border-[#23232A] dark:bg-[#141418]">
              {(["saas", "install", "source"] as LicenseTierKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setGlobalTier(k)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    globalTier === k
                      ? "bg-[#F05A37] text-white shadow-sm"
                      : "text-[#52525B] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-white"
                  }`}
                >
                  {LICENSE_DETAILS[k].shortTitle}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results Counter */}
        <div className="mt-4 flex items-center justify-between text-xs text-[#52525B] dark:text-[#A1A1AA]">
          <span>
            Mostrando <strong className="text-[#09090B] dark:text-white">{filtered.length}</strong>{" "}
            de {proyectos.length} sistemas disponibles
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-[#F05A37] hover:underline"
            >
              Limpiar filtros
            </button>
          )}
        </div>

        {/* Cards Grid */}
        {filtered.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-[#D4D4D8] bg-white p-12 text-center dark:border-[#23232A] dark:bg-[#0F0F12]">
            <p className="font-heading text-lg font-bold">
              No encontramos sistemas con esos filtros
            </p>
            <p className="mt-1 text-xs text-[#52525B] dark:text-[#A1A1AA]">
              Prueba limpiando la búsqueda o contáctanos para un desarrollo a la medida.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-xl bg-[#F05A37] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#ff6d4a]"
            >
              Ver los {proyectos.length} sistemas
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {filtered.map((p) => {
              const hasDemo = Boolean(p.url_demo && p.url_demo.trim());
              const cardTier = resolveCardTier(p, globalTier);
              const displayPrice = formatPrice(
                getTierPrice(p, cardTier),
                currency,
                perfil.tasa_usd_cop
              );

              return (
                <article
                  key={p.id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[#E4E4E7] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#F05A37]/60 hover:shadow-xl dark:border-[#23232A] dark:bg-[#0F0F12]"
                >
                  {/* Image with interactive hover overlay */}
                  <div
                    onClick={() => setSelected(p)}
                    className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden border-b border-[#E4E4E7] bg-[#09090D] dark:border-[#23232A]"
                  >
                    <img
                      src={p.imagen || "/mockups/pos-venta-v2.png"}
                      alt={p.titulo}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20 opacity-80 transition group-hover:opacity-95" />

                    <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                      <span className="rounded-lg bg-black/80 px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                        {p.categoria}
                      </span>
                      {p.destacado && (
                        <span className="rounded-lg bg-[#D92B2B] px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-white">
                          {p.destacado}
                        </span>
                      )}
                    </div>

                    {hasDemo && (
                      <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-lg">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                        Demo en vivo
                      </span>
                    )}

                    {/* Hover Quick CTA */}
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-lg bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-sm">
                          {p.tipo_proyecto}
                        </span>
                        {Array.isArray(p.galeria) && p.galeria.length > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-black/70 px-2 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                            <Images className="h-3 w-3 text-[#F05A37]" />
                            {p.galeria.length + 1} fotos
                          </span>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F05A37] px-3 py-1.5 text-xs font-bold text-white opacity-90 shadow-lg transition group-hover:opacity-100">
                        <Eye className="h-3.5 w-3.5" />
                        Ver qué ofrece
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3
                          onClick={() => openProjectModal(p, "modulos")}
                          className="cursor-pointer font-heading text-xl font-bold leading-snug transition group-hover:text-[#F05A37] sm:text-2xl"
                        >
                          {p.titulo}
                        </h3>
                        <span className="shrink-0 rounded-md bg-[#F4F4F5] px-2 py-0.5 font-display text-xs font-bold text-[#71717A] dark:bg-[#18181F] dark:text-[#A1A1AA]">
                          {p.anio_desarrollo}
                        </span>
                      </div>

                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openProjectModal(p, "resenas")}
                          className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 transition hover:bg-amber-500/20 dark:text-amber-300"
                        >
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {ratingsMap[p.id] && ratingsMap[p.id].count > 0 ? (
                            <>
                              <span>{ratingsMap[p.id].avg.toFixed(1)}</span>
                              <span className="font-normal opacity-80">
                                ({ratingsMap[p.id].count}{" "}
                                {ratingsMap[p.id].count === 1 ? "reseña" : "reseñas"})
                              </span>
                            </>
                          ) : (
                            <span>Calificar y opinar</span>
                          )}
                        </button>
                      </div>

                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                        {p.descripcion}
                      </p>

                      {/* Key Highlights right on the card */}
                      {p.caracteristicas.length > 0 && (
                        <ul className="mt-4 space-y-1.5 rounded-2xl border border-[#E4E4E7] bg-[#F8F8FA] p-3.5 dark:border-[#23232A] dark:bg-[#141418]">
                          {p.caracteristicas.slice(0, 3).map((feat, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 text-xs text-[#27272A] dark:text-[#D4D4D8]"
                            >
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                              <span className="line-clamp-1">{feat}</span>
                            </li>
                          ))}
                          {p.caracteristicas.length > 3 && (
                            <li className="pt-0.5">
                              <button
                                type="button"
                                onClick={() => setSelected(p)}
                                className="text-[11px] font-bold text-[#F05A37] hover:underline"
                              >
                                + {p.caracteristicas.length - 3} módulos más en la
                                ficha completa →
                              </button>
                            </li>
                          )}
                        </ul>
                      )}

                      {/* Tech pills */}
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {p.tecnologias
                          .split(",")
                          .map((t) => t.trim())
                          .filter(Boolean)
                          .slice(0, 5)
                          .map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md border border-[#E4E4E7] bg-[#F4F4F5] px-2 py-0.5 font-mono text-[11px] dark:border-[#23232A] dark:bg-[#16161B] dark:text-[#D4D4D8]"
                            >
                              {tech}
                            </span>
                          ))}
                      </div>
                    </div>

                    {/* Price & CTAs */}
                    <div className="mt-5 border-t border-[#E4E4E7] pt-5 dark:border-[#23232A]">
                      <div className="flex items-baseline justify-between gap-2">
                        <div>
                          <span className="font-display text-xs font-bold uppercase tracking-[0.14em] text-[#52525B] dark:text-[#A1A1AA]">
                            {LICENSE_DETAILS[cardTier].title}
                          </span>
                          <p className="font-display text-3xl font-bold">
                            {displayPrice}
                            {cardTier === "saas" && (
                              <span className="ml-1 text-sm font-normal text-[#52525B] dark:text-[#A1A1AA]">
                                / mes
                              </span>
                            )}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelected(p)}
                          className="font-display text-xs font-bold uppercase text-[#F05A37] hover:underline"
                        >
                          Ver 3 planes →
                        </button>
                      </div>

                      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                        <button
                          type="button"
                          onClick={() => setSelected(p)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] px-4 py-3 text-xs font-bold transition hover:border-[#F05A37] hover:bg-[#FFF5F2] dark:border-[#23232A] dark:bg-[#16161B] dark:hover:bg-[#1F1F28]"
                        >
                          <Sparkles className="h-4 w-4 text-[#F05A37]" />
                          Qué ofrece y precios
                        </button>

                        {hasDemo ? (
                          <a
                            href={p.url_demo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-bold text-white transition hover:bg-emerald-500"
                          >
                            <PlayCircle className="h-4 w-4" />
                            Probar Demo en Vivo
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        ) : (
                          <a
                            href={waLink(
                              `Hola Haminton 👋, quiero solicitar una DEMO / cotización del software *${p.titulo}* (${LICENSE_DETAILS[globalTier].title} - ${displayPrice}).`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#F05A37] px-4 py-3 text-xs font-bold text-white shadow-md shadow-[#F05A37]/20 transition hover:bg-[#ff6d4a]"
                          >
                            <MessageCircle className="h-4 w-4" />
                            Pedir Demo / Comprar
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Skills & Certifications */}
      <section
        id="habilidades"
        className="border-y border-[#E4E4E7] bg-[#F4F4F6] py-16 dark:border-[#23232A] dark:bg-[#08080A]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <span className="font-display text-sm font-bold uppercase tracking-[0.2em] text-[#F05A37]">
                Especialidades
              </span>
              <h2 className="mt-1 font-heading text-3xl font-bold">
                Habilidades Clave
              </h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {SKILLS.map((s) => (
                  <div
                    key={s.title}
                    className="rounded-2xl border border-[#E4E4E7] bg-white p-5 transition hover:border-[#F05A37]/50 dark:border-[#23232A] dark:bg-[#0F0F12]"
                  >
                    <h3 className="font-heading text-base font-bold text-[#F05A37]">
                      {s.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                      {s.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <span className="font-display text-sm font-bold uppercase tracking-[0.2em] text-[#F05A37]">
                Certificaciones
              </span>
              <h2 className="mt-1 font-heading text-3xl font-bold">
                Formación Complementaria
              </h2>
              <ul className="mt-6 space-y-3">
                {EDUCATION.map((ed) => (
                  <li
                    key={ed}
                    className="flex items-center gap-3 rounded-2xl border border-[#E4E4E7] bg-white px-4 py-3.5 text-sm dark:border-[#23232A] dark:bg-[#0F0F12]"
                  >
                    <Award className="h-5 w-5 shrink-0 text-[#F05A37]" />
                    <span>{ed}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive FAQ Accordion */}
      <section
        id="faq"
        className="mx-auto max-w-4xl px-4 pt-16 sm:px-6 lg:px-8"
      >
        <div className="text-center">
          <span className="font-display text-sm font-bold uppercase tracking-[0.2em] text-[#F05A37]">
            Preguntas Frecuentes
          </span>
          <h2 className="mt-1 font-heading text-3xl font-bold">
            Resuelve tus dudas antes de implementar
          </h2>
        </div>

        <div className="mt-8 space-y-3">
          {FAQS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white transition dark:border-[#23232A] dark:bg-[#0F0F12]"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#F05A37] transition-transform ${
                      open ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {open && (
                  <div className="border-t border-[#E4E4E7] px-5 py-4 text-xs leading-relaxed text-[#52525B] dark:border-[#23232A] dark:text-[#A1A1AA]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact / Quote Form -> Supabase mensajes_contacto */}
      <section
        id="contacto"
        className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="rounded-3xl border border-[#E4E4E7] bg-white p-6 shadow-sm dark:border-[#23232A] dark:bg-[#0F0F12] sm:p-10">
          <div className="text-center">
            <span className="font-display text-sm font-bold uppercase tracking-[0.2em] text-[#F05A37]">
              Cotización o Desarrollo a la Medida
            </span>
            <h2 className="mt-1 font-heading text-3xl font-bold">
              ¿Listo para implementar tu software?
            </h2>
            <p className="mt-2 text-sm text-[#52525B] dark:text-[#A1A1AA]">
              Déjanos tu solicitud o escríbenos al instante por WhatsApp para
              agendar tu demostración en vivo.
            </p>
          </div>

          <form
            onSubmit={handleContactSubmit}
            className="mt-8 grid gap-4 sm:grid-cols-2"
          >
            <input
              required
              type="text"
              placeholder="Tu nombre o empresa *"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              className="rounded-xl border border-[#E4E4E7] bg-[#F8F8FA] px-4 py-3 text-sm outline-none focus:border-[#F05A37] dark:border-[#23232A] dark:bg-[#08080A]"
            />
            <input
              type="tel"
              placeholder="WhatsApp / Teléfono"
              value={form.telefono}
              onChange={(e) => setForm({ ...form, telefono: e.target.value })}
              className="rounded-xl border border-[#E4E4E7] bg-[#F8F8FA] px-4 py-3 text-sm outline-none focus:border-[#F05A37] dark:border-[#23232A] dark:bg-[#08080A]"
            />
            <input
              type="email"
              placeholder="Correo electrónico"
              value={form.correo}
              onChange={(e) => setForm({ ...form, correo: e.target.value })}
              className="rounded-xl border border-[#E4E4E7] bg-[#F8F8FA] px-4 py-3 text-sm outline-none focus:border-[#F05A37] dark:border-[#23232A] dark:bg-[#08080A]"
            />
            <select
              value={form.proyecto_interes}
              onChange={(e) =>
                setForm({ ...form, proyecto_interes: e.target.value })
              }
              className="rounded-xl border border-[#E4E4E7] bg-[#F8F8FA] px-4 py-3 text-sm outline-none focus:border-[#F05A37] dark:border-[#23232A] dark:bg-[#08080A]"
            >
              <option value="">Selecciona un software (opcional)</option>
              {proyectos.map((p) => (
                <option key={p.id} value={p.titulo}>
                  {p.titulo}
                </option>
              ))}
              <option value="Desarrollo a la medida">
                Desarrollo a la medida
              </option>
            </select>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA]">
                Modalidad de interés
              </label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(["saas", "install", "source"] as LicenseTierKey[]).map((k) => {
                  const label = LICENSE_DETAILS[k].title;
                  const active = form.modalidad === label;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setForm({ ...form, modalidad: label })}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                        active
                          ? "border-[#F05A37] bg-[#F05A37]/10 text-[#F05A37]"
                          : "border-[#E4E4E7] bg-[#F8F8FA] text-[#52525B] hover:border-[#F05A37]/40 dark:border-[#23232A] dark:bg-[#08080A] dark:text-[#A1A1AA]"
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" />}
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <textarea
              required
              rows={3}
              placeholder="Cuéntanos qué necesitas, cantidad de usuarios o fecha ideal de entrega *"
              value={form.mensaje}
              onChange={(e) => setForm({ ...form, mensaje: e.target.value })}
              className="rounded-xl border border-[#E4E4E7] bg-[#F8F8FA] px-4 py-3 text-sm outline-none focus:border-[#F05A37] dark:border-[#23232A] dark:bg-[#08080A] sm:col-span-2"
            />

            {sentOk && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-700 dark:text-emerald-300 sm:col-span-2">
                {sentOk}
              </div>
            )}

            <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row">
              <button
                type="submit"
                disabled={sending}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#F05A37] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#F05A37]/20 transition hover:bg-[#ff6d4a] disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {sending ? "Enviando..." : "Enviar solicitud"}
              </button>
              <a
                href={waLink(
                  `Hola Haminton 👋, quiero cotizar: ${
                    form.proyecto_interes || "un sistema de software"
                  } (${form.modalidad}). ${form.mensaje}`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] px-6 py-3.5 text-sm font-bold transition hover:border-[#F05A37] dark:border-[#23232A] dark:bg-[#16161B]"
              >
                <MessageCircle className="h-4 w-4 text-[#F05A37]" />
                Ir directo a WhatsApp
              </a>
            </div>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E4E4E7] bg-white dark:border-[#23232A] dark:bg-[#000000]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row lg:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-[#23232A] bg-[#0F0F12] px-3 py-1.5 dark:border-transparent dark:bg-transparent dark:p-0">
              <img
                src="/logo-jojama.png"
                alt="Jojama"
                className="h-10 w-auto object-contain"
              />
            </div>
            <div className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
              <strong className="block text-[#09090B] dark:text-white">
                {perfil.nombre} — Developer Jojama
              </strong>
              SI LO PUEDES IMAGINAR LO PUEDES LOGRAR
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-[#52525B] dark:text-[#A1A1AA]">
            <span>© {new Date().getFullYear()} Developer Jojama</span>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 text-[#71717A] hover:text-[#F05A37]"
            >
              <Lock className="h-3 w-3" />
              Dashboard Admin
            </Link>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a
        href={waLink(
          "Hola Haminton 👋, estoy viendo tu portafolio Developer Jojama y quiero información sobre tus softwares."
        )}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-3 text-xs font-bold text-white shadow-xl shadow-emerald-500/30 transition hover:scale-105 hover:bg-emerald-400"
        aria-label="Escribir por WhatsApp"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">¿Necesitas ayuda?</span>
      </a>

      {/* Interactive Product Detail Modal */}
      {selected && (
        <ProductDetailModal
          proyecto={selected}
          initialTier={globalTier}
          initialTab={selectedInitialTab}
          currency={currency}
          tasaUsdCop={perfil.tasa_usd_cop}
          waLink={waLink}
          onClose={() => setSelected(null)}
          onQuoteInForm={handleQuoteFromModal}
          onRatingUpdated={(pid, summary) =>
            setRatingsMap((prev) => ({ ...prev, [pid]: summary }))
          }
        />
      )}
    </div>
  );
}
