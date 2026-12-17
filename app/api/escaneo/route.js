// Suma un escaneo cuando alguien abre el QR de una obra.
import { NextResponse } from 'next/server';
import { contarEscaneo, leerGaleria } from '@/lib/almacen';

export async function POST(request) {
  const { id } = await request.json().catch(() => ({}));
  const galeria = await leerGaleria();
  if (typeof id !== 'string' || !galeria.obras.some((o) => o.id === id)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  await contarEscaneo(id);
  return NextResponse.json({ ok: true });
}
