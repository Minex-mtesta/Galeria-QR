// Limpia lo que llega desde el panel antes de guardarlo, para que nunca
// entren datos con una forma inesperada.
import { ESTADOS, PALETAS } from './formato';

function texto(v, max = 400) {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

function bilingue(v, max) {
  return { es: texto(v?.es, max), en: texto(v?.en, max) };
}

function numero(v, min, max) {
  const n = Number(v);
  if (v === '' || v == null || !Number.isFinite(n)) return null;
  return Math.min(max, Math.max(min, Math.round(n)));
}

// Se aceptan: fotos subidas desde el panel (Vercel Blob o modo local)
// y fotos puestas en el código, en public/obras (ej. /obras/03.jpg).
export function urlArchivo(v) {
  if (typeof v !== 'string' || !v) return null;
  v = v.trim();
  if (/^\/subidas\/[a-z0-9-]+\.(jpg|png|webp)$/.test(v)) return v;
  if (/^\/obras\/[A-Za-z0-9._-]+\.(jpe?g|png|webp)$/i.test(v) && !v.includes('..')) return v;
  try {
    const u = new URL(v);
    if (u.protocol === 'https:' && u.hostname.endsWith('.blob.vercel-storage.com')) return v;
  } catch {}
  return null;
}

export function limpiarObra(o) {
  return {
    id: texto(o.id, 8).replace(/[^0-9a-z-]/gi, ''),
    titulo: bilingue(o.titulo, 160),
    anio: texto(o.anio, 20),
    tecnica: bilingue(o.tecnica, 160),
    ancho_cm: numero(o.ancho_cm, 1, 2000) ?? 100,
    alto_cm: numero(o.alto_cm, 1, 2000) ?? 80,
    precio: numero(o.precio, 0, 1e12),
    estado: ESTADOS.includes(o.estado) ? o.estado : 'disponible',
    imagen: urlArchivo(o.imagen),
    miniatura: urlArchivo(o.miniatura),
    frase: bilingue(o.frase, 300),
    historia: bilingue(o.historia, 6000),
    proceso: bilingue(o.proceso, 4000),
  };
}

export function limpiarGeneral({ artista = {}, exposicion = {} }) {
  const ig = texto(artista.instagram, 200);
  return {
    artista: {
      nombre: texto(artista.nombre, 120),
      bio: bilingue(artista.bio, 4000),
      whatsapp: texto(artista.whatsapp, 20).replace(/\D/g, ''),
      instagram: /^https:\/\//.test(ig) ? ig : '',
      correo: texto(artista.correo, 160),
      foto: urlArchivo(artista.foto),
      frase: bilingue(artista.frase, 300),
    },
    exposicion: {
      nombre: bilingue(exposicion.nombre, 160),
      galeria: texto(exposicion.galeria, 160),
      direccion: texto(exposicion.direccion, 240),
      fechas: bilingue(exposicion.fechas, 120),
      horario: bilingue(exposicion.horario, 300),
      portada: urlArchivo(exposicion.portada),
      paleta: PALETAS[exposicion.paleta] ? exposicion.paleta : 'tierra',
    },
  };
}
