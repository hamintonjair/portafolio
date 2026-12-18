import { PortafolioClient } from "@/components/PortafolioClient";
import { supabase } from "@/lib/supabase";
import { PerfilRow, ProyectoRow } from "@/lib/types";

export const dynamic = "force-dynamic";

const FALLBACK_PERFIL: PerfilRow = {
  id: 1,
  nombre: "Haminton Mena",
  titulo: "Ingeniero de Sistemas y Desarrollador Full-Stack",
  descripcion:
    "Ingeniero de Sistemas y Desarrollador de Software con más de 10 años de experiencia en React, Next.js, Node.js, PHP, Python, IA y Supabase.",
  imagen: "/uploads/foto.jpg",
  facebook: "https://www.facebook.com/DeveloperJojama?mibextid=ZbWKwL",
  git: "https://github.com/hamintonjair?tab=repositories",
  linkedin: "https://www.linkedin.com/in/haminton-mena-mena-haminton",
  instagram: "https://www.instagram.com/the_beautifull_pretty?igsh=M3BpcDRkbWN3d3I4",
  youtube: "https://youtube.com/@DeveloperJojama?si=8wAxBa3_dBBgwj4E",
  telefono: "3124943527",
  correo: "ing.haminton@outlook.com",
  frase:
    "Intenta hacer pequeños logros todos los días. Si lo haces así, imagínate lo que lograrás en un mes... en un año... en una vida...",
  tasa_usd_cop: 4200,
};

export default async function HomePage() {
  const [{ data: perfilData }, { data: proyectosData }] = await Promise.all([
    supabase.from("perfil").select("*").limit(1).maybeSingle(),
    supabase
      .from("proyectos")
      .select("*")
      .eq("activo", true)
      .order("orden", { ascending: true }),
  ]);

  const perfil: PerfilRow = (perfilData as PerfilRow | null) || FALLBACK_PERFIL;
  const proyectos: ProyectoRow[] = Array.isArray(proyectosData)
    ? (proyectosData as ProyectoRow[])
    : [];

  return <PortafolioClient perfil={perfil} proyectos={proyectos} />;
}
