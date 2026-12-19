"use client";

import { Images, Plus, Save, Star, Trash2, Upload, X } from "lucide-react";
import { ChangeEvent, FormEvent, useState } from "react";
import { supabase } from "@/lib/supabase";
import { ProyectoRow } from "@/lib/types";

interface ProjectEditorModalProps {
  project: ProyectoRow | null;
  isNew: boolean;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

const CATEGORIES = [
  "Comercio & POS",
  "Salud & Bienestar",
  "Servicios & Logística",
  "Gobierno & Gestión",
  "Educación & Gestión",
  "Servicios & Técnico",
];

export function ProjectEditorModal({
  project,
  isNew,
  onClose,
  onSaved,
}: ProjectEditorModalProps) {
  const [form, setForm] = useState<ProyectoRow | null>(project);
  const [featuresText, setFeaturesText] = useState<string>(
    Array.isArray(project?.caracteristicas)
      ? project.caracteristicas.join("\n")
      : ""
  );
  const [uploading, setUploading] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [galleryUrlInput, setGalleryUrlInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!form) return null;

  const galeria: string[] = Array.isArray(form.galeria) ? form.galeria : [];

  const handleGalleryUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingGallery(true);
    setError(null);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const ext = file.name.split(".").pop() || "png";
        const filePath = `proyectos/galeria/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 7)}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("portafolio-media")
          .upload(filePath, file, { upsert: true });
        if (upErr) {
          setError(`Error subiendo ${file.name}: ${upErr.message}`);
          continue;
        }
        const { data } = supabase.storage
          .from("portafolio-media")
          .getPublicUrl(filePath);
        uploadedUrls.push(data.publicUrl);
      }
      if (uploadedUrls.length > 0) {
        setForm({
          ...form,
          galeria: [...galeria, ...uploadedUrls],
        });
      }
    } finally {
      setUploadingGallery(false);
      e.target.value = "";
    }
  };

  const handleAddGalleryUrl = () => {
    const url = galleryUrlInput.trim();
    if (!url) return;
    if (!galeria.includes(url)) {
      setForm({ ...form, galeria: [...galeria, url] });
    }
    setGalleryUrlInput("");
  };

  const handleRemoveGalleryItem = (idx: number) => {
    setForm({
      ...form,
      galeria: galeria.filter((_, i) => i !== idx),
    });
  };

  const handleSetAsCover = (url: string) => {
    const prevCover = form.imagen.trim();
    const nextGallery = galeria.filter((g) => g !== url);
    if (prevCover && prevCover !== url && !nextGallery.includes(prevCover)) {
      nextGallery.unshift(prevCover);
    }
    setForm({ ...form, imagen: url, galeria: nextGallery });
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const ext = file.name.split(".").pop() || "png";
      const filePath = `proyectos/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("portafolio-media")
        .upload(filePath, file, { upsert: true });
      if (upErr) {
        setError(`Error subiendo imagen: ${upErr.message}`);
        return;
      }
      const { data } = supabase.storage
        .from("portafolio-media")
        .getPublicUrl(filePath);
      setForm({ ...form, imagen: data.publicUrl });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const caracteristicas = featuresText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    const cleanSlug =
      form.slug.trim() ||
      form.titulo
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const payload = {
      slug: cleanSlug,
      titulo: form.titulo.trim(),
      descripcion: form.descripcion.trim(),
      imagen: form.imagen.trim(),
      galeria: galeria.map((u) => u.trim()).filter(Boolean),
      url_demo: form.url_demo.trim(),
      anio_desarrollo: Number(form.anio_desarrollo) || 2026,
      tipo_proyecto: form.tipo_proyecto.trim() || "Web / SaaS",
      categoria: form.categoria,
      tecnologias: form.tecnologias.trim(),
      caracteristicas,
      ideal_para: form.ideal_para.trim(),
      url_repo: form.url_repo.trim(),
      url_youtube: form.url_youtube.trim(),
      precio_saas_cop: Math.max(0, Number(form.precio_saas_cop) || 0),
      precio_instalacion_cop: Math.max(
        0,
        Number(form.precio_instalacion_cop) || 0
      ),
      precio_codigo_cop: Math.max(0, Number(form.precio_codigo_cop) || 0),
      destacado: form.destacado.trim(),
      activo: form.activo,
      orden: Number(form.orden) || 0,
      updated_at: new Date().toISOString(),
    };

    try {
      const { error: dbErr } = isNew
        ? await supabase.from("proyectos").insert(payload)
        : await supabase.from("proyectos").update(payload).eq("id", form.id);

      if (dbErr) {
        setError(dbErr.message);
        return;
      }
      await onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    "mt-1 w-full rounded-xl border border-[#E4E4E7] bg-[#F8F8FA] px-3 py-2 text-[#09090B] outline-none focus:border-[#F05A37] dark:border-[#23232A] dark:bg-[#08080A] dark:text-white";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#E4E4E7] bg-white text-[#09090B] shadow-2xl dark:border-[#23232A] dark:bg-[#0F0F12] dark:text-white"
      >
        <div className="flex items-center justify-between border-b border-[#E4E4E7] bg-[#F8F8FA] px-6 py-4 dark:border-[#23232A] dark:bg-[#0A0A0D]">
          <h2 className="font-heading text-lg font-bold">
            {isNew ? "Crear nuevo software" : `Editar: ${form.titulo}`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#E4E4E7] bg-white p-2 text-[#52525B] hover:border-[#F05A37] hover:text-[#09090B] dark:border-[#23232A] dark:bg-[#16161B] dark:text-[#A1A1AA] dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-6 text-xs">
          {error && (
            <div className="rounded-xl border border-[#D92B2B]/50 bg-[#D92B2B]/10 px-4 py-2.5 text-[#D92B2B] dark:text-[#FCA5A5]">
              {error}
            </div>
          )}

          {/* Image preview + upload */}
          <div className="flex flex-col gap-4 rounded-2xl border border-[#E4E4E7] bg-[#F8F8FA] p-4 dark:border-[#23232A] dark:bg-[#141419] sm:flex-row sm:items-center">
            <div className="h-24 w-40 shrink-0 overflow-hidden rounded-xl border border-[#E4E4E7] bg-[#09090D] dark:border-[#23232A]">
              {form.imagen ? (
                <img
                  src={form.imagen}
                  alt={form.titulo}
                  className="h-full w-full object-cover"
                />
              ) : null}
            </div>
            <div className="flex-1 space-y-2">
              <label className="block font-display text-xs uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                Imagen / Captura (URL o subir a Supabase Storage)
              </label>
              <input
                type="text"
                value={form.imagen}
                onChange={(e) => setForm({ ...form, imagen: e.target.value })}
                placeholder="/mockups/mi-sistema.png o https://..."
                className={inputCls}
              />
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#F05A37]/40 bg-[#F05A37]/15 px-3 py-1.5 text-xs font-semibold text-[#F05A37] hover:bg-[#F05A37] hover:text-white dark:text-white">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? "Subiendo..." : "Subir imagen a Supabase"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Multi-image Gallery Upload */}
          <div className="space-y-3 rounded-2xl border border-[#E4E4E7] bg-[#F8F8FA] p-4 dark:border-[#23232A] dark:bg-[#141419]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 font-display text-xs uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                <Images className="h-3.5 w-3.5 text-[#F05A37]" />
                Galería de capturas adicionales ({galeria.length})
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#F05A37]/40 bg-[#F05A37]/15 px-3 py-1.5 text-xs font-semibold text-[#F05A37] hover:bg-[#F05A37] hover:text-white dark:text-white">
                <Upload className="h-3.5 w-3.5" />
                {uploadingGallery
                  ? "Subiendo capturas..."
                  : "Subir varias imágenes"}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleGalleryUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={galleryUrlInput}
                onChange={(e) => setGalleryUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddGalleryUrl();
                  }
                }}
                placeholder="O pega una URL de imagen y pulsa Agregar..."
                className="flex-1 rounded-xl border border-[#E4E4E7] bg-white px-3 py-2 text-[#09090B] outline-none focus:border-[#F05A37] dark:border-[#23232A] dark:bg-[#08080A] dark:text-white"
              />
              <button
                type="button"
                onClick={handleAddGalleryUrl}
                className="inline-flex items-center gap-1 rounded-xl border border-[#E4E4E7] bg-white px-3 py-2 font-semibold hover:border-[#F05A37] dark:border-[#23232A] dark:bg-[#16161B]"
              >
                <Plus className="h-3.5 w-3.5 text-[#F05A37]" />
                Agregar
              </button>
            </div>

            {galeria.length > 0 ? (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {galeria.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="group relative overflow-hidden rounded-xl border border-[#E4E4E7] bg-[#09090D] dark:border-[#23232A]"
                  >
                    <img
                      src={url}
                      alt={`Captura ${idx + 1}`}
                      className="h-20 w-full object-cover"
                    />
                    <div className="absolute inset-0 flex items-center justify-center gap-1.5 bg-black/65 opacity-0 transition group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => handleSetAsCover(url)}
                        title="Usar como portada principal"
                        className="rounded-lg bg-[#F05A37] p-1.5 text-white hover:bg-[#ff6d4a]"
                      >
                        <Star className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveGalleryItem(idx)}
                        title="Quitar de la galería"
                        className="rounded-lg bg-[#D92B2B] p-1.5 text-white hover:bg-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-[#71717A]">
                Puedes seleccionar varias capturas a la vez (login, dashboard,
                POS, reportes). Se mostrarán como carrusel interactivo en la
                ficha pública del producto.
              </p>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-[#52525B] dark:text-[#A1A1AA]">
                Título *
              </label>
              <input
                required
                value={form.titulo}
                onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                className={`${inputCls} text-sm`}
              />
            </div>
            <div>
              <label className="text-[#52525B] dark:text-[#A1A1AA]">
                Slug único
              </label>
              <input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="sistema-contractual"
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className="text-[#52525B] dark:text-[#A1A1AA]">
                Categoría
              </label>
              <select
                value={form.categoria}
                onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                className={`${inputCls} text-sm`}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[#52525B] dark:text-[#A1A1AA]">Año</label>
                <input
                  type="number"
                  value={form.anio_desarrollo}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      anio_desarrollo: Number(e.target.value) || 2026,
                    })
                  }
                  className={`${inputCls} text-sm`}
                />
              </div>
              <div>
                <label className="text-[#52525B] dark:text-[#A1A1AA]">
                  Orden
                </label>
                <input
                  type="number"
                  value={form.orden}
                  onChange={(e) =>
                    setForm({ ...form, orden: Number(e.target.value) || 0 })
                  }
                  className={`${inputCls} text-sm`}
                />
              </div>
              <div>
                <label className="text-[#52525B] dark:text-[#A1A1AA]">
                  Badge
                </label>
                <input
                  value={form.destacado}
                  onChange={(e) =>
                    setForm({ ...form, destacado: e.target.value })
                  }
                  placeholder="Estrella"
                  className={`${inputCls} text-sm`}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-[#52525B] dark:text-[#A1A1AA]">
              Descripción completa *
            </label>
            <textarea
              required
              rows={3}
              value={form.descripcion}
              onChange={(e) =>
                setForm({ ...form, descripcion: e.target.value })
              }
              className={`${inputCls} text-sm`}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-[#52525B] dark:text-[#A1A1AA]">
                Tecnologías (separadas por coma)
              </label>
              <input
                value={form.tecnologias}
                onChange={(e) =>
                  setForm({ ...form, tecnologias: e.target.value })
                }
                placeholder="React, Next.js, Node.js, Supabase"
                className={inputCls}
              />
            </div>
            <div>
              <label className="text-[#52525B] dark:text-[#A1A1AA]">
                Ideal para
              </label>
              <input
                value={form.ideal_para}
                onChange={(e) =>
                  setForm({ ...form, ideal_para: e.target.value })
                }
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className="text-[#52525B] dark:text-[#A1A1AA]">
              Características clave (una por línea)
            </label>
            <textarea
              rows={4}
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              className={inputCls}
            />
          </div>

          {/* Precios */}
          <div className="grid gap-3 rounded-2xl border border-[#E4E4E7] bg-[#F8F8FA] p-4 dark:border-[#23232A] dark:bg-[#141419] sm:grid-cols-3">
            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <label className="mb-0 font-display uppercase text-[#F05A37]">
                  SaaS Mensual (COP)
                </label>
                <label className="mb-0 inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#52525B] dark:text-[#A1A1AA]">
                  <input
                    type="checkbox"
                    checked={form.precio_saas_cop > 0}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        precio_saas_cop: e.target.checked
                          ? form.precio_saas_cop > 0
                            ? form.precio_saas_cop
                            : 150000
                          : 0,
                      })
                    }
                    className="h-3.5 w-3.5 rounded accent-[#F05A37]"
                  />
                  Activo
                </label>
              </div>
              <input
                type="number"
                min={0}
                disabled={form.precio_saas_cop <= 0}
                value={form.precio_saas_cop}
                onChange={(e) =>
                  setForm({
                    ...form,
                    precio_saas_cop: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className={`${inputCls} font-display text-base font-bold disabled:cursor-not-allowed disabled:opacity-50`}
              />
              {form.precio_saas_cop <= 0 && (
                <p className="mt-1 text-[10px] font-medium text-[#71717A]">
                  Oculto en catálogo (solo venta / instalación)
                </p>
              )}
            </div>
            <div>
              <label className="font-display uppercase text-[#F05A37]">
                Instalación (COP)
              </label>
              <input
                type="number"
                value={form.precio_instalacion_cop}
                onChange={(e) =>
                  setForm({
                    ...form,
                    precio_instalacion_cop: Number(e.target.value) || 0,
                  })
                }
                className={`${inputCls} font-display text-base font-bold`}
              />
            </div>
            <div>
              <label className="font-display uppercase text-[#F05A37]">
                Código Fuente (COP)
              </label>
              <input
                type="number"
                value={form.precio_codigo_cop}
                onChange={(e) =>
                  setForm({
                    ...form,
                    precio_codigo_cop: Number(e.target.value) || 0,
                  })
                }
                className={`${inputCls} font-display text-base font-bold`}
              />
            </div>
          </div>

          {/* Enlaces */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="text-[#52525B] dark:text-[#A1A1AA]">
                URL Demo
              </label>
              <input
                value={form.url_demo}
                onChange={(e) => setForm({ ...form, url_demo: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="text-[#52525B] dark:text-[#A1A1AA]">
                URL GitHub
              </label>
              <input
                value={form.url_repo}
                onChange={(e) => setForm({ ...form, url_repo: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="text-[#52525B] dark:text-[#A1A1AA]">
                URL YouTube
              </label>
              <input
                value={form.url_youtube}
                onChange={(e) =>
                  setForm({ ...form, url_youtube: e.target.value })
                }
                className={inputCls}
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 pt-1 text-sm">
            <input
              type="checkbox"
              checked={form.activo}
              onChange={(e) => setForm({ ...form, activo: e.target.checked })}
              className="h-4 w-4 accent-[#F05A37]"
            />
            <span>Visible en el portafolio público</span>
          </label>
        </div>

        <div className="flex justify-end gap-2 border-t border-[#E4E4E7] bg-[#F8F8FA] px-6 py-4 dark:border-[#23232A] dark:bg-[#0A0A0D]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#E4E4E7] px-4 py-2.5 text-xs font-semibold text-[#52525B] hover:text-[#09090B] dark:border-[#23232A] dark:text-[#A1A1AA] dark:hover:text-white"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#F05A37] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#ff6d4a] disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? "Guardando..." : "Guardar en Supabase"}
          </button>
        </div>
      </form>
    </div>
  );
}
