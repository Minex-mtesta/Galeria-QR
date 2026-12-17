// Muestra las fotos subidas en modo local (data/subidas).
import fs from 'node:fs/promises';
import path from 'node:path';

const TIPOS = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

export async function GET(_request, { params }) {
  const { archivo } = await params;
  const m = /^[a-z0-9-]+\.(jpg|png|webp)$/.exec(archivo);
  if (!m) return new Response('No encontrado', { status: 404 });
  try {
    const datos = await fs.readFile(path.join(process.cwd(), 'data', 'subidas', archivo));
    return new Response(datos, { headers: { 'Content-Type': TIPOS[m[1]], 'Cache-Control': 'public, max-age=31536000, immutable' } });
  } catch {
    return new Response('No encontrado', { status: 404 });
  }
}
