// Subida de fotos cuando pruebas en tu computador (sin Vercel Blob).
// Guarda la foto en data/subidas. En Vercel esta ruta no funciona.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { haySesion } from '@/lib/sesion-servidor';

const TIPOS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export async function POST(request) {
  if (process.env.VERCEL) return NextResponse.json({ error: 'Usa Vercel Blob en producción.' }, { status: 400 });
  if (!(await haySesion())) return NextResponse.json({ error: 'Sin sesión' }, { status: 401 });

  const archivo = (await request.formData()).get('archivo');
  const ext = TIPOS[archivo?.type];
  if (!ext) return NextResponse.json({ error: 'Solo fotos JPG, PNG o WEBP.' }, { status: 400 });
  if (archivo.size > 15 * 1024 * 1024) return NextResponse.json({ error: 'La foto pesa más de 15 MB.' }, { status: 400 });

  const nombre = `${crypto.randomUUID()}.${ext}`;
  const carpeta = path.join(process.cwd(), 'data', 'subidas');
  await fs.mkdir(carpeta, { recursive: true });
  await fs.writeFile(path.join(carpeta, nombre), Buffer.from(await archivo.arrayBuffer()));
  return NextResponse.json({ url: `/subidas/${nombre}` });
}
