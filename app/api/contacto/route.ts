import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const nombre = String(body.nombre || "").trim();
    const correo = String(body.correo || "").trim();
    const telefono = String(body.telefono || "").trim();
    const proyecto_interes = String(body.proyecto_interes || "").trim();
    const modalidad = String(body.modalidad || "").trim();
    const mensaje = String(body.mensaje || "").trim();

    if (!nombre || !mensaje) {
      return NextResponse.json(
        { error: "Por favor ingresa tu nombre y mensaje." },
        { status: 400 }
      );
    }

    const { error } = await supabase.from("mensajes_contacto").insert({
      nombre,
      correo,
      telefono,
      proyecto_interes,
      modalidad,
      mensaje,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "No se pudo enviar tu solicitud." },
      { status: 400 }
    );
  }
}
