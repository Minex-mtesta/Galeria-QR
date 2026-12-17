// Lista pública de obras (id y título). La usa el generador de QR.
import { NextResponse } from 'next/server';
import { leerGaleria } from '@/lib/almacen';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { obras } = await leerGaleria();
  return NextResponse.json(obras.map((o) => ({ id: o.id, titulo: o.titulo.es })));
}
