// Sube una foto desde el panel.
// · En Vercel, con Blob conectado: la guarda en Vercel Blob. Usa la conexión del
//   proyecto (BLOB_STORE_ID), así que no hace falta crear un token aparte.
// · En tu computador: la guarda en data/subidas.
// Solo funciona con la sesión del panel abierta.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { put } from '@vercel/blob';
import { NextResponse } from 'next/server';
import { haySesion } from '@/lib/sesion-servidor';

const TIPOS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
// Vercel no deja que una petición pese más de 4,5 MB; el panel reduce las fotos antes.
const MAXIMO = 4 * 1024 * 1024;

const blobConectado = () => Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

export async function POST(request) {
  if (!(await haySesion())) return NextResponse.json({ error: 'Tu sesión terminó. Vuelve a entrar.' }, { status: 401 });

  const archivo = (await request.formData()).get('archivo');
  const ext = TIPOS[archivo?.type];
  if (!ext) return NextResponse.json({ error: 'Solo fotos JPG, PNG o WEBP.' }, { status: 400 });
  if (archivo.size > MAXIMO) return NextResponse.json({ error: 'La foto pesa demasiado.' }, { status: 400 });

  const nombre = `${crypto.randomUUID()}.${ext}`;
  try {
    if (blobConectado()) {
      const blob = await put(`obras/${nombre}`, archivo, { access: 'public', contentType: archivo.type });
      return NextResponse.json({ url: blob.url });
    }
    if (process.env.VERCEL) {
      return NextResponse.json({ error: 'Falta conectar Vercel Blob al proyecto (ver README).' }, { status: 400 });
    }
    const carpeta = path.join(process.cwd(), 'data', 'subidas');
    await fs.mkdir(carpeta, { recursive: true });
    await fs.writeFile(path.join(carpeta, nombre), Buffer.from(await archivo.arrayBuffer()));
    return NextResponse.json({ url: `/subidas/${nombre}` });
  } catch (e) {
    console.error('Error al subir la foto:', e);
    return NextResponse.json({ error: 'No se pudo guardar la foto. Inténtalo de nuevo.' }, { status: 500 });
  }
}
