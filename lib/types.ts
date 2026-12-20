export type CurrencyCode = "COP" | "USD";
export type LicenseTierKey = "saas" | "install" | "source";

export interface PerfilRow {
  id: number;
  nombre: string;
  titulo: string;
  descripcion: string;
  imagen: string;
  facebook: string;
  git: string;
  linkedin: string;
  instagram: string;
  youtube: string;
  telefono: string;
  correo: string;
  frase: string;
  tasa_usd_cop: number;
}

export interface ProyectoRow {
  id: number;
  slug: string;
  titulo: string;
  descripcion: string;
  imagen: string;
  galeria?: string[];
  url_demo: string;
  anio_desarrollo: number;
  tipo_proyecto: string;
  categoria: string;
  tecnologias: string;
  caracteristicas: string[];
  ideal_para: string;
  url_repo: string;
  url_youtube: string;
  precio_saas_cop: number;
  precio_instalacion_cop: number;
  precio_codigo_cop: number;
  destacado: string;
  activo: boolean;
  orden: number;
}

export interface MensajeContactoRow {
  id: number;
  nombre: string;
  correo: string;
  telefono: string;
  proyecto_interes: string;
  modalidad: string;
  mensaje: string;
  leido: boolean;
  created_at: string;
}

export interface ResenaRow {
  id: number;
  proyecto_id: number;
  nombre: string;
  calificacion: number;
  comentario: string;
  aprobado: boolean;
  created_at: string;
}

export interface ProjectRatingSummary {
  avg: number;
  count: number;
}
