// Subida de fotos a Vercel Blob (cuando la web ya está en Vercel).
// El celular sube la foto directo a Blob; esta ruta solo entrega el permiso,
// y únicamente si quien lo pide tiene la sesión del panel abierta.
import { handleUpload } from '@vercel/blob/client';
import { NextResponse } from 'next/server';
import { haySesion } from '@/lib/sesion-servidor';

export async function POST(request) {
  const body = await request.json();
  try {
    const respuesta = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => {
        if (!(await haySesion())) throw new Error('Sin sesión');
        return {
          allowedContentTypes: ['image/jpeg', 'image/png', 'image/webp'],
          maximumSizeInBytes: 15 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
    });
    return NextResponse.json(respuesta);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
