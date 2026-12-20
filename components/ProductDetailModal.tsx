"use client";

import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cloud,
  Code2,
  ExternalLink,
  FileText,
  Images,
  Layers,
  Maximize2,
  MessageCircle,
  PlayCircle,
  Rocket,
  Send,
  Server,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  X,
  Youtube,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { formatPrice } from "@/lib/format";
import {
  CurrencyCode,
  LicenseTierKey,
  ProjectRatingSummary,
  ProyectoRow,
  ResenaRow,
} from "@/lib/types";

export type ModalTab = "modulos" | "licencias" | "entrega" | "resenas";

interface ProductDetailModalProps {
  proyecto: ProyectoRow;
  initialTier: LicenseTierKey;
  initialTab?: ModalTab;
  currency: CurrencyCode;
  tasaUsdCop: number;
  waLink: (text: string) => string;
  onClose: () => void;
  onQuoteInForm: (proyectoTitulo: string, modalidadLabel: string) => void;
  onRatingUpdated?: (proyectoId: number, summary: ProjectRatingSummary) => void;
}

export const LICENSE_DETAILS: Record<
  LicenseTierKey,
  {
    title: string;
    shortTitle: string;
    badge: string;
    delivery: string;
    summary: string;
    includes: string[];
  }
> = {
  saas: {
    title: "Plan Nube / SaaS",
    shortTitle: "Nube / SaaS",
    badge: "Mensualidad flexible",
    delivery: "Activación en 24 horas",
    summary:
      "Ideal para empezar hoy mismo sin invertir en servidores ni mantenimiento técnico.",
    includes: [
      "Hosting en la nube + certificado SSL HTTPS incluido",
      "Personalización con tu logotipo, colores y datos de empresa",
      "Copias de seguridad automáticas y soporte técnico continuo",
      "Capacitación inicial por videollamada para tu equipo",
    ],
  },
  install: {
    title: "Instalación Llave en Mano",
    shortTitle: "Instalación Propia",
    badge: "Pago único",
    delivery: "Entrega en 48 a 72 horas",
    summary:
      "Instalamos el sistema en tu propio dominio, VPS, servidor local o PC Windows sin mensualidades.",
    includes: [
      "Despliegue completo en tu servidor, hosting o red local",
      "Configuración de base de datos, usuarios iniciales y marca",
      "Sin pagos mensuales recurrentes de licencia",
      "30 días de garantía técnica y capacitación operativa",
    ],
  },
  source: {
    title: "Licencia Código Fuente",
    shortTitle: "Código Fuente",
    badge: "Propiedad total",
    delivery: "Entrega inmediata (24h)",
    summary:
      "Pensado para agencias, equipos de TI o empresas que quieren escalar y modificar el código a su medida.",
    includes: [
      "Entrega completa del código fuente + scripts SQL de base de datos",
      "Guía de instalación técnica y arquitectura del proyecto",
      "Libertad total para personalizar, integrar APIs o revender",
      "Sesión de traspaso técnico 1 a 1 con el desarrollador",
    ],
  },
};

export function ProductDetailModal({
  proyecto,
  initialTier,
  initialTab = "modulos",
  currency,
  tasaUsdCop,
  waLink,
  onClose,
  onQuoteInForm,
  onRatingUpdated,
}: ProductDetailModalProps) {
  const getTierPrice = (k: LicenseTierKey) =>
    k === "saas"
      ? proyecto.precio_saas_cop
      : k === "install"
      ? proyecto.precio_instalacion_cop
      : proyecto.precio_codigo_cop;

  const availableTiers = useMemo(() => {
    const valid = (["saas", "install", "source"] as LicenseTierKey[]).filter(
      (k) => getTierPrice(k) > 0
    );
    return valid.length > 0 ? valid : (["install", "source"] as LicenseTierKey[]);
  }, [proyecto.precio_saas_cop, proyecto.precio_instalacion_cop, proyecto.precio_codigo_cop]);

  const [activeTab, setActiveTab] = useState<ModalTab>(initialTab);
  const [tier, setTier] = useState<LicenseTierKey>(() =>
    availableTiers.includes(initialTier) ? initialTier : availableTiers[0]
  );
  const [zoomImage, setZoomImage] = useState(false);
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  // Reviews state
  const [resenas, setResenas] = useState<ResenaRow[]>([]);
  const [loadingResenas, setLoadingResenas] = useState(false);
  const [revNombre, setRevNombre] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revHover, setRevHover] = useState(0);
  const [revComentario, setRevComentario] = useState("");
  const [sendingRev, setSendingRev] = useState(false);
  const [revFeedback, setRevFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoadingResenas(true);
    fetch(`/api/resenas?proyecto_id=${proyecto.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && Array.isArray(data.resenas)) {
          setResenas(data.resenas);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingResenas(false);
      });
    return () => {
      cancelled = true;
    };
  }, [proyecto.id]);

  const ratingSummary = useMemo<ProjectRatingSummary>(() => {
    if (resenas.length === 0) return { avg: 0, count: 0 };
    const total = resenas.reduce((acc, r) => acc + (Number(r.calificacion) || 0), 0);
    return {
      avg: Number((total / resenas.length).toFixed(1)),
      count: resenas.length,
    };
  }, [resenas]);

  const handleSubmitResena = async (e: FormEvent) => {
    e.preventDefault();
    setRevFeedback(null);
    setSendingRev(true);
    try {
      const res = await fetch("/api/resenas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          proyecto_id: proyecto.id,
          nombre: revNombre,
          calificacion: revRating,
          comentario: revComentario,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setRevFeedback({
          type: "err",
          text: data.error || "No se pudo publicar tu reseña.",
        });
        return;
      }
      const nextList = [data.resena as ResenaRow, ...resenas];
      setResenas(nextList);
      setRevNombre("");
      setRevRating(5);
      setRevComentario("");
      setRevFeedback({
        type: "ok",
        text: "¡Gracias por tu calificación! Tu comentario ya está visible.",
      });
      if (onRatingUpdated) {
        const total = nextList.reduce(
          (acc, r) => acc + (Number(r.calificacion) || 0),
          0
        );
        onRatingUpdated(proyecto.id, {
          avg: Number((total / nextList.length).toFixed(1)),
          count: nextList.length,
        });
      }
    } catch {
      setRevFeedback({
        type: "err",
        text: "Error de conexión al enviar tu reseña.",
      });
    } finally {
      setSendingRev(false);
    }
  };

  const RATING_LABELS: Record<number, string> = {
    1: "Malo",
    2: "Regular",
    3: "Bueno",
    4: "Muy bueno",
    5: "Excelente",
  };

  const images = useMemo(() => {
    const extra = Array.isArray(proyecto.galeria) ? proyecto.galeria : [];
    const list = [proyecto.imagen, ...extra]
      .map((u) => (u || "").trim())
      .filter(Boolean);
    const unique = Array.from(new Set(list));
    return unique.length > 0 ? unique : ["/mockups/pos-venta-v2.png"];
  }, [proyecto.imagen, proyecto.galeria]);

  const currentImage = images[activeImgIdx] || images[0];
  const hasMultipleImages = images.length > 1;

  const prevImage = () =>
    setActiveImgIdx((i) => (i - 1 + images.length) % images.length);
  const nextImage = () =>
    setActiveImgIdx((i) => (i + 1) % images.length);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (zoomImage) setZoomImage(false);
        else onClose();
      } else if (hasMultipleImages && e.key === "ArrowLeft") {
        setActiveImgIdx((i) => (i - 1 + images.length) % images.length);
      } else if (hasMultipleImages && e.key === "ArrowRight") {
        setActiveImgIdx((i) => (i + 1) % images.length);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, zoomImage, hasMultipleImages, images.length]);

  const activeLicense = LICENSE_DETAILS[tier];
  const formattedPrice = formatPrice(getTierPrice(tier), currency, tasaUsdCop);
  const techs = proyecto.tecnologias
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const hasDemo = Boolean(proyecto.url_demo && proyecto.url_demo.trim());
  const hasYoutube = Boolean(proyecto.url_youtube && proyecto.url_youtube.trim());

  const waMessage = `Hola Haminton 👋, estoy viendo tu portafolio Developer Jojama y me interesa el software *${proyecto.titulo}* en la modalidad *${activeLicense.title}* (${formattedPrice}${
    tier === "saas" ? "/mes" : ""
  }). ¿Podemos agendar una demo o cotización?`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#E4E4E7] bg-white shadow-2xl dark:border-[#23232A] dark:bg-[#0F0F12]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Hero Image Carousel & Close */}
        <div className="relative h-56 shrink-0 overflow-hidden border-b border-[#E4E4E7] bg-[#09090D] dark:border-[#23232A] sm:h-72">
          <img
            src={currentImage}
            alt={`${proyecto.titulo} — captura ${activeImgIdx + 1}`}
            className="h-full w-full object-cover transition-all duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/20" />

          {hasMultipleImages && (
            <>
              <button
                type="button"
                onClick={prevImage}
                className="absolute left-3 top-1/2 z-10 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-sm transition hover:bg-[#F05A37]"
                aria-label="Imagen anterior"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={nextImage}
                className="absolute right-3 top-1/2 z-10 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-sm transition hover:bg-[#F05A37]"
                aria-label="Siguiente imagen"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {/* Top badges */}
          <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2 pr-28">
            <span className="rounded-lg bg-black/75 px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-white backdrop-blur-sm">
              {proyecto.categoria}
            </span>
            <span className="rounded-lg bg-white/15 px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-white backdrop-blur-sm">
              {proyecto.tipo_proyecto} • {proyecto.anio_desarrollo}
            </span>
            {proyecto.destacado && (
              <span className="rounded-lg bg-[#D92B2B] px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-white">
                {proyecto.destacado}
              </span>
            )}
          </div>

          {/* Top-right controls */}
          <div className="absolute right-4 top-4 flex items-center gap-2">
            {hasMultipleImages && (
              <span className="inline-flex items-center gap-1 rounded-xl bg-black/65 px-2.5 py-1.5 font-display text-xs font-bold text-white backdrop-blur-sm">
                <Images className="h-3.5 w-3.5 text-[#F05A37]" />
                {activeImgIdx + 1} / {images.length}
              </span>
            )}
            <button
              type="button"
              onClick={() => setZoomImage(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-black/65 text-white backdrop-blur-sm transition hover:bg-[#F05A37]"
              title="Ampliar vista previa"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-black/65 text-white backdrop-blur-sm transition hover:bg-[#D92B2B]"
              aria-label="Cerrar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Bottom title overlay */}
          <div className="absolute bottom-4 left-4 right-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-heading text-2xl font-bold text-white drop-shadow sm:text-3xl">
                {proyecto.titulo}
              </h2>
              {proyecto.ideal_para && (
                <p className="mt-1 flex items-center gap-1.5 text-xs text-white/85">
                  <Users className="h-3.5 w-3.5 shrink-0 text-[#F05A37]" />
                  <span>Ideal para: {proyecto.ideal_para}</span>
                </p>
              )}
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              {hasDemo ? (
                <a
                  href={proyecto.url_demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-white shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-400"
                >
                  <PlayCircle className="h-4 w-4" />
                  Abrir Demo en Vivo
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-black/55 px-3 py-1.5 text-[11px] font-semibold text-white/90 backdrop-blur-sm">
                  <Sparkles className="h-3.5 w-3.5 text-[#F05A37]" />
                  Demo en vivo bajo solicitud
                </span>
              )}
              {hasYoutube && (
                <a
                  href={proyecto.url_youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#D92B2B] px-3 py-2 text-xs font-bold text-white hover:bg-red-600"
                >
                  <Youtube className="h-4 w-4" />
                  Video
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Clickable Gallery Thumbnail Strip */}
        {hasMultipleImages && (
          <div className="flex shrink-0 items-center gap-2 overflow-x-auto border-b border-[#E4E4E7] bg-[#F4F4F6] px-4 py-2 dark:border-[#23232A] dark:bg-[#0B0B0E] sm:px-6">
            {images.map((img, idx) => (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setActiveImgIdx(idx)}
                className={`relative h-12 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                  idx === activeImgIdx
                    ? "border-[#F05A37] ring-2 ring-[#F05A37]/30"
                    : "border-transparent opacity-65 hover:opacity-100"
                }`}
              >
                <img
                  src={img}
                  alt={`Miniatura ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* Modal Interactive Navigation Tabs */}
        <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-[#E4E4E7] bg-[#F8F8FA] px-4 py-2.5 dark:border-[#23232A] dark:bg-[#08080A] sm:px-6">
          {[
            {
              id: "modulos" as ModalTab,
              label: "Qué ofrece y Módulos",
              icon: <Layers className="h-4 w-4" />,
            },
            {
              id: "licencias" as ModalTab,
              label: "Planes y Precios (3)",
              icon: <Sparkles className="h-4 w-4" />,
            },
            {
              id: "entrega" as ModalTab,
              label: "Entrega y Garantía",
              icon: <ShieldCheck className="h-4 w-4" />,
            },
            {
              id: "resenas" as ModalTab,
              label:
                ratingSummary.count > 0
                  ? `Reseñas (${ratingSummary.count})`
                  : "Calificar y Opinar",
              icon: <Star className="h-4 w-4" />,
            },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  active
                    ? "bg-[#F05A37] text-white shadow-sm"
                    : "text-[#52525B] hover:bg-white hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:bg-[#16161B] dark:hover:text-white"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {activeTab === "modulos" && (
            <div className="space-y-6">
              <div>
                <h3 className="font-display text-xs font-bold uppercase tracking-[0.18em] text-[#F05A37]">
                  Descripción del Sistema
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#3F3F46] dark:text-[#D4D4D8]">
                  {proyecto.descripcion}
                </p>
              </div>

              {/* Modules Grid */}
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xs font-bold uppercase tracking-[0.18em] text-[#F05A37]">
                    Módulos y Funcionalidades Incluidas (
                    {proyecto.caracteristicas.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("licencias")}
                    className="text-xs font-bold text-[#F05A37] hover:underline"
                  >
                    Ver precios por licencia →
                  </button>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {proyecto.caracteristicas.map((feat, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 rounded-2xl border border-[#E4E4E7] bg-[#F8F8FA] p-3.5 transition hover:border-[#F05A37]/50 dark:border-[#23232A] dark:bg-[#141418]"
                    >
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F05A37]/15 font-display text-xs font-bold text-[#F05A37]">
                        {idx + 1}
                      </div>
                      <p className="text-xs leading-relaxed text-[#27272A] dark:text-[#E4E4E7]">
                        {feat}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tech Stack & Repo */}
              <div className="grid gap-4 rounded-2xl border border-[#E4E4E7] bg-[#F8F8FA] p-4 dark:border-[#23232A] dark:bg-[#141418] sm:grid-cols-2">
                <div>
                  <span className="font-display text-xs font-bold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    Arquitectura & Stack
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {techs.map((t) => (
                      <span
                        key={t}
                        className="rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1 font-mono text-[11px] font-medium dark:border-[#23232A] dark:bg-[#0F0F12] dark:text-[#E4E4E7]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-2 sm:items-end">
                  <span className="font-display text-xs font-bold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    Enlaces del Proyecto
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {hasDemo && (
                      <a
                        href={proyecto.url_demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300"
                      >
                        <PlayCircle className="h-3.5 w-3.5" />
                        Ver Demo Online
                      </a>
                    )}
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs text-[#52525B] dark:border-[#23232A] dark:bg-[#0F0F12] dark:text-[#A1A1AA]">
                      <Code2 className="h-3.5 w-3.5 text-[#F05A37]" />
                      Repositorio Privado Comercial
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "licencias" && (
            <div className="space-y-5">
              <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                Haz clic en la modalidad que mejor se adapte a tu negocio para ver
                qué incluye exactamente y actualizar tu cotización:
              </p>

              <div
                className={`grid gap-3 ${
                  availableTiers.length === 1
                    ? "sm:grid-cols-1"
                    : availableTiers.length === 2
                    ? "sm:grid-cols-2"
                    : "sm:grid-cols-3"
                }`}
              >
                {availableTiers.map((k) => {
                  const meta = LICENSE_DETAILS[k];
                  const active = tier === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setTier(k)}
                      className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                        active
                          ? "border-[#F05A37] bg-[#FFF5F2] ring-2 ring-[#F05A37]/25 dark:bg-[#F05A37]/10"
                          : "border-[#E4E4E7] bg-[#F8F8FA] hover:border-[#D4D4D8] dark:border-[#23232A] dark:bg-[#141418] dark:hover:border-[#3F3F46]"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#F05A37]/15 text-[#F05A37]">
                            {k === "saas" ? (
                              <Cloud className="h-4 w-4" />
                            ) : k === "install" ? (
                              <Server className="h-4 w-4" />
                            ) : (
                              <Code2 className="h-4 w-4" />
                            )}
                          </span>
                          <span className="rounded-md bg-black/5 px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-wider text-[#52525B] dark:bg-white/10 dark:text-[#D4D4D8]">
                            {meta.badge}
                          </span>
                        </div>
                        <h4 className="mt-3 font-heading text-sm font-bold">
                          {meta.title}
                        </h4>
                        <p className="mt-1 font-display text-2xl font-bold text-[#F05A37]">
                          {formatPrice(getTierPrice(k), currency, tasaUsdCop)}
                          {k === "saas" && (
                            <span className="ml-1 text-xs font-normal text-[#52525B] dark:text-[#A1A1AA]">
                              / mes
                            </span>
                          )}
                        </p>
                      </div>
                      <p className="mt-2 flex items-center gap-1 text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
                        <Clock className="h-3 w-3 text-[#F05A37]" />
                        {meta.delivery}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Active License Deliverables */}
              <div className="rounded-2xl border border-[#F05A37]/30 bg-[#FFF9F7] p-5 dark:border-[#F05A37]/30 dark:bg-[#161214]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-display text-xs font-bold uppercase tracking-wider text-[#F05A37]">
                      Detalle de {activeLicense.title}
                    </span>
                    <p className="mt-1 text-xs text-[#3F3F46] dark:text-[#D4D4D8]">
                      {activeLicense.summary}
                    </p>
                  </div>
                  <span className="rounded-xl bg-[#F05A37] px-3 py-1 font-display text-xs font-bold uppercase text-white">
                    {activeLicense.delivery}
                  </span>
                </div>

                <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {activeLicense.includes.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs text-[#27272A] dark:text-[#E4E4E7]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === "entrega" && (
            <div className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  {
                    step: "01",
                    title: "Demo en vivo y diagnóstico",
                    desc: "Te mostramos el sistema funcionando en tiempo real y validamos si necesitas ajustes o módulos extra.",
                  },
                  {
                    step: "02",
                    title: "Personalización con tu marca",
                    desc: "Configuramos tu logotipo, nombre comercial, colores, usuarios iniciales y moneda local.",
                  },
                  {
                    step: "03",
                    title: "Despliegue y capacitación",
                    desc: "Lo dejamos operando en la nube o en tu servidor/PC y capacitamos a tu equipo por videollamada.",
                  },
                  {
                    step: "04",
                    title: "Garantía y soporte directo",
                    desc: "Soporte humano directo por WhatsApp con el desarrollador del sistema, sin intermediarios.",
                  },
                ].map((s) => (
                  <div
                    key={s.step}
                    className="rounded-2xl border border-[#E4E4E7] bg-[#F8F8FA] p-4 dark:border-[#23232A] dark:bg-[#141418]"
                  >
                    <span className="font-display text-xl font-bold text-[#F05A37]">
                      Paso {s.step}
                    </span>
                    <h4 className="mt-1 font-heading text-sm font-bold">
                      {s.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                      {s.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-800 dark:text-emerald-200">
                <strong className="flex items-center gap-1.5 font-bold">
                  <Rocket className="h-4 w-4" />
                  ¿Necesitas una funcionalidad adicional a la medida?
                </strong>
                <p className="mt-1 opacity-90">
                  Todos los sistemas de Developer Jojama son 100% personalizables:
                  podemos agregar reportes especiales, integración con WhatsApp,
                  automatizaciones o módulos propios de tu negocio.
                </p>
              </div>
            </div>
          )}

          {activeTab === "resenas" && (
            <div className="space-y-6">
              {/* Rating summary banner */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E4E4E7] bg-[#F8F8FA] p-4 dark:border-[#23232A] dark:bg-[#141418]">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 flex-col items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                    <span className="font-display text-2xl font-bold leading-none">
                      {ratingSummary.count > 0 ? ratingSummary.avg.toFixed(1) : "—"}
                    </span>
                    <span className="text-[10px] font-semibold opacity-80">
                      de 5.0
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-4 w-4 ${
                            s <= Math.round(ratingSummary.avg)
                              ? "fill-amber-400 text-amber-400"
                              : "text-[#D4D4D8] dark:text-[#3F3F46]"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="mt-1 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                      {ratingSummary.count > 0
                        ? `Basado en ${ratingSummary.count} ${
                            ratingSummary.count === 1
                              ? "calificación verificada"
                              : "calificaciones de clientes"
                          }`
                        : "Sé el primero en calificar este software"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Leave a review form */}
              <form
                onSubmit={handleSubmitResena}
                className="space-y-4 rounded-2xl border border-[#E4E4E7] bg-white p-4 dark:border-[#23232A] dark:bg-[#141418]"
              >
                <h4 className="font-heading text-sm font-bold">
                  Deja tu calificación y comentario
                </h4>

                <div>
                  <label className="block text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA]">
                    Tu calificación *
                  </label>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((s) => {
                      const active = s <= (revHover || revRating);
                      return (
                        <button
                          key={s}
                          type="button"
                          onMouseEnter={() => setRevHover(s)}
                          onMouseLeave={() => setRevHover(0)}
                          onClick={() => setRevRating(s)}
                          className="p-0.5 transition-transform hover:scale-110"
                          aria-label={`${s} estrellas`}
                        >
                          <Star
                            className={`h-7 w-7 ${
                              active
                                ? "fill-amber-400 text-amber-400"
                                : "text-[#D4D4D8] dark:text-[#3F3F46]"
                            }`}
                          />
                        </button>
                      );
                    })}
                    <span className="ml-2 rounded-lg bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                      {RATING_LABELS[revHover || revRating]}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA]">
                    Tu nombre o empresa *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={revNombre}
                    onChange={(e) => setRevNombre(e.target.value)}
                    placeholder="Ej: Carlos Pérez — Papelería Central"
                    className="mt-1 w-full rounded-xl border border-[#E4E4E7] bg-[#F8F8FA] px-3.5 py-2.5 text-xs outline-none focus:border-[#F05A37] dark:border-[#23232A] dark:bg-[#08080A] dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA]">
                    Tu comentario *
                  </label>
                  <textarea
                    required
                    minLength={5}
                    maxLength={800}
                    rows={3}
                    value={revComentario}
                    onChange={(e) => setRevComentario(e.target.value)}
                    placeholder="Cuéntanos qué te pareció la demo, el diseño o la funcionalidad del sistema..."
                    className="mt-1 w-full rounded-xl border border-[#E4E4E7] bg-[#F8F8FA] px-3.5 py-2.5 text-xs outline-none focus:border-[#F05A37] dark:border-[#23232A] dark:bg-[#08080A] dark:text-white"
                  />
                </div>

                {revFeedback && (
                  <div
                    className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                      revFeedback.type === "ok"
                        ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "border border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300"
                    }`}
                  >
                    {revFeedback.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={sendingRev}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F05A37] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#ff6d4a] disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {sendingRev ? "Publicando..." : "Publicar reseña"}
                </button>
              </form>

              {/* Reviews list */}
              <div className="space-y-3">
                <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  Comentarios de clientes ({resenas.length})
                </h4>
                {loadingResenas ? (
                  <p className="text-xs text-[#71717A]">Cargando reseñas...</p>
                ) : resenas.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#D4D4D8] p-6 text-center text-xs text-[#71717A] dark:border-[#23232A]">
                    Aún no hay comentarios para este sistema. ¡Anímate a dejar el primero!
                  </div>
                ) : (
                  resenas.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-2xl border border-[#E4E4E7] bg-[#F8F8FA] p-4 dark:border-[#23232A] dark:bg-[#141418]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F05A37]/15 font-display text-xs font-bold uppercase text-[#F05A37]">
                            {rev.nombre.charAt(0)}
                          </div>
                          <div>
                            <p className="text-xs font-bold">{rev.nombre}</p>
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  className={`h-3 w-3 ${
                                    s <= rev.calificacion
                                      ? "fill-amber-400 text-amber-400"
                                      : "text-[#D4D4D8] dark:text-[#3F3F46]"
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                        <span className="text-[11px] text-[#71717A]">
                          {new Date(rev.created_at).toLocaleDateString("es-CO", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                      <p className="mt-2.5 text-xs leading-relaxed text-[#27272A] dark:text-[#E4E4E7]">
                        {rev.comentario}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Bottom Conversion Bar */}
        <div className="flex shrink-0 flex-col justify-between gap-3 border-t border-[#E4E4E7] bg-[#F8F8FA] px-5 py-4 dark:border-[#23232A] dark:bg-[#08080A] sm:flex-row sm:items-center sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-[11px] font-bold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                {activeLicense.title}
              </span>
              <span className="rounded bg-[#F05A37]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#F05A37]">
                {currency}
              </span>
            </div>
            <p className="font-display text-2xl font-bold">
              {formattedPrice}
              {tier === "saas" && (
                <span className="ml-1 text-xs font-normal text-[#52525B] dark:text-[#A1A1AA]">
                  / mes
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onQuoteInForm(proyecto.titulo, activeLicense.title)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-4 py-3 text-xs font-bold hover:border-[#F05A37] dark:border-[#23232A] dark:bg-[#141418]"
            >
              <FileText className="h-4 w-4 text-[#F05A37]" />
              Cotizar en formulario
            </button>
            <a
              href={waLink(waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#F05A37] px-5 py-3 text-xs font-bold text-white shadow-lg shadow-[#F05A37]/25 transition hover:bg-[#ff6d4a] sm:flex-none"
            >
              <MessageCircle className="h-4 w-4" />
              Pedir Demo / Comprar por WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Fullscreen Image Lightbox */}
      {zoomImage && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 p-4"
          onClick={() => setZoomImage(false)}
        >
          <button
            type="button"
            onClick={() => setZoomImage(false)}
            className="absolute right-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-[#F05A37]"
          >
            <X className="h-5 w-5" />
          </button>
          {hasMultipleImages && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  prevImage();
                }}
                className="absolute left-4 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-[#F05A37]"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  nextImage();
                }}
                className="absolute right-4 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-[#F05A37]"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
          <img
            src={currentImage}
            alt={proyecto.titulo}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[92vw] rounded-2xl border border-white/15 object-contain shadow-2xl"
          />
          {hasMultipleImages && (
            <span className="absolute bottom-5 rounded-full bg-black/75 px-3.5 py-1.5 font-display text-xs font-bold text-white">
              Captura {activeImgIdx + 1} de {images.length}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
