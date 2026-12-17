// Dónde se guarda la información.
// · En Vercel: una base de datos Upstash Redis (se conecta desde el Marketplace de Vercel).
// · En tu computador, sin configurar nada: un archivo en la carpeta /data.
import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Redis } from '@upstash/redis';
import { galeriaInicial } from './semilla';
import { fechaHoy } from './formato';

const CLAVE = 'galeria:v1';
const CARPETA = path.join(process.cwd(), 'data');
const ARCHIVO = path.join(CARPETA, 'galeria.json');
const ARCHIVO_ESCANEOS = path.join(CARPETA, 'escaneos.json');

const urlRedis = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const redis = urlRedis ? Redis.fromEnv() : null;

export const modoAlmacen = redis ? 'redis' : process.env.VERCEL ? 'sin-configurar' : 'local';

async function leerJson(archivo, siNoExiste) {
  try {
    return JSON.parse(await fs.readFile(archivo, 'utf8'));
  } catch {
    return siNoExiste;
  }
}

async function escribirJson(archivo, datos) {
  await fs.mkdir(CARPETA, { recursive: true });
  await fs.writeFile(archivo, JSON.stringify(datos, null, 2));
}

export async function leerGaleria() {
  const guardada = redis ? await redis.get(CLAVE) : modoAlmacen === 'local' ? await leerJson(ARCHIVO, null) : null;
  return completar(guardada ?? structuredClone(galeriaInicial));
}

// Los datos guardados con una versión anterior no tienen los campos nuevos:
// se completan aquí (vacíos, para no mostrar textos de ejemplo).
function completar(g) {
  g.artista.foto ??= null;
  g.artista.frase ??= { es: '', en: '' };
  g.exposicion.paleta ??= 'tierra';
  for (const o of g.obras) o.miniatura ??= null;
  return g;
}

export async function guardarGaleria(galeria) {
  if (redis) return void (await redis.set(CLAVE, galeria));
  if (modoAlmacen === 'local') return escribirJson(ARCHIVO, galeria);
  throw new Error('Falta conectar la base de datos en Vercel (ver README).');
}

export async function buscarObra(id) {
  const galeria = await leerGaleria();
  const obra = galeria.obras.find((o) => o.id === id);
  return obra ? { galeria, obra } : null;
}

// ── Escaneos de QR ─────────────────────────────────
export async function contarEscaneo(id) {
  const hoy = fechaHoy();
  if (redis) {
    await Promise.all([redis.hincrby(`escaneos:${hoy}`, id, 1), redis.hincrby('escaneos:total', id, 1)]);
    return;
  }
  if (modoAlmacen !== 'local') return;
  const datos = await leerJson(ARCHIVO_ESCANEOS, { total: {}, dias: {} });
  datos.total[id] = (datos.total[id] ?? 0) + 1;
  datos.dias[hoy] ??= {};
  datos.dias[hoy][id] = (datos.dias[hoy][id] ?? 0) + 1;
  await escribirJson(ARCHIVO_ESCANEOS, datos);
}

function sumar(listas) {
  const total = {};
  for (const l of listas) for (const [id, n] of Object.entries(l ?? {})) total[id] = (total[id] ?? 0) + Number(n);
  return total;
}

// Devuelve { hoy, semana, total }, cada uno con { idObra: cantidad }.
export async function leerEscaneos() {
  const semana = Array.from({ length: 7 }, (_, i) => fechaHoy(i));
  if (redis) {
    const [total, ...dias] = await Promise.all([
      redis.hgetall('escaneos:total'),
      ...semana.map((f) => redis.hgetall(`escaneos:${f}`)),
    ]);
    return { hoy: sumar([dias[0]]), semana: sumar(dias), total: sumar([total]) };
  }
  const datos = await leerJson(ARCHIVO_ESCANEOS, { total: {}, dias: {} });
  return {
    hoy: sumar([datos.dias[semana[0]]]),
    semana: sumar(semana.map((f) => datos.dias[f])),
    total: sumar([datos.total]),
  };
}
