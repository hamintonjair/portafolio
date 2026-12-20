import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  try {
    const proyectoIdParam = request.nextUrl.searchParams.get("proyecto_id");
    let query = supabase
      .from("resenas")
      .select("id, proyecto_id, nombre, calificacion, comentario, aprobado, created_at")
      .eq("aprobado", true)
      .order("created_at", { ascending: false })
      .limit(100);

    if (proyectoIdParam) {
      const pid = Number(proyectoIdParam);
      if (Number.isInteger(pid) && pid > 0) {
        query = query.eq("proyecto_id", pid);
      }
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ resenas: [], error: error.message }, { status: 200 });
    }

    return NextResponse.json({ resenas: data || [] });
  } catch {
    return NextResponse.json({ resenas: [] }, { status: 200 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const proyecto_id = Number(body.proyecto_id);
    const nombre = String(body.nombre || "").trim().slice(0, 80);
    const calificacion = Number(body.calificacion);
    const comentario = String(body.comentario || "").trim().slice(0, 800);

    if (!Number.isInteger(proyecto_id) || proyecto_id <= 0) {
      return NextResponse.json(
        { error: "Proyecto inválido." },
        { status: 400 }
      );
    }
    if (nombre.length < 2) {
      return NextResponse.json(
        { error: "Por favor ingresa tu nombre (mínimo 2 caracteres)." },
        { status: 400 }
      );
    }
    if (!Number.isInteger(calificacion) || calificacion < 1 || calificacion > 5) {
      return NextResponse.json(
        { error: "Selecciona una calificación de 1 a 5 estrellas." },
        { status: 400 }
      );
    }
    if (comentario.length < 5) {
      return NextResponse.json(
        { error: "Por favor escribe un comentario (mínimo 5 caracteres)." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("resenas")
      .insert({
        proyecto_id,
        nombre,
        calificacion,
        comentario,
        aprobado: true,
      })
      .select("id, proyecto_id, nombre, calificacion, comentario, aprobado, created_at")
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, resena: data });
  } catch {
    return NextResponse.json(
      { error: "No se pudo guardar tu reseña." },
      { status: 400 }
    );
  }
}
