'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { COOKIE_SESION, DURACION_SEG, claveConfigurada, claveCorrecta, crearSesion, sesionValida } from '@/lib/sesion';
import { guardarGaleria, leerGaleria } from '@/lib/almacen';
import { limpiarGeneral, limpiarObra } from '@/lib/validar';
import { ESTADOS } from '@/lib/formato';

export async function entrar(_estadoAnterior, datos) {
  if (!claveConfigurada()) return { error: 'sin-clave' };

  if (!(await claveCorrecta(datos.get('clave')))) {
    // Una pequeña espera hace muy lento probar contraseñas al azar.
    await new Promise((r) => setTimeout(r, 1200));
    return { error: 'clave' };
  }

  (await cookies()).set(COOKIE_SESION, await crearSesion(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: DURACION_SEG,
  });
  redirect('/panel');
}

export async function salir() {
  (await cookies()).delete({ name: COOKIE_SESION, path: '/' });
  redirect('/panel/entrar');
}

// ── Edición desde el panel ─────────────────────────
// Cada acción vuelve a comprobar la sesión: no basta con que la página esté protegida.
async function exigirSesion() {
  const valor = (await cookies()).get(COOKIE_SESION)?.value;
  if (!(await sesionValida(valor))) throw new Error('Tu sesión terminó. Vuelve a entrar al panel.');
}

// Devuelve { galeria } si salió bien o { error } con un mensaje para el artista.
async function editar(cambio) {
  try {
    await exigirSesion();
    const galeria = await leerGaleria();
    cambio(galeria);
    await guardarGaleria(galeria);
    revalidatePath('/', 'layout');
    return { galeria };
  } catch (e) {
    return { error: e.message || 'No se pudo guardar. Inténtalo de nuevo.' };
  }
}

export async function guardarObra(datos) {
  const obra = limpiarObra(datos);
  return editar((g) => {
    const i = g.obras.findIndex((o) => o.id === obra.id);
    if (i >= 0) {
      g.obras[i] = obra;
    } else {
      const mayor = Math.max(0, ...g.obras.map((o) => parseInt(o.id, 10) || 0));
      obra.id = String(mayor + 1).padStart(2, '0');
      g.obras.push(obra);
    }
  });
}

export async function eliminarObra(id) {
  return editar((g) => {
    g.obras = g.obras.filter((o) => o.id !== id);
  });
}

export async function moverObra(id, direccion) {
  return editar((g) => {
    const i = g.obras.findIndex((o) => o.id === id);
    const j = i + (direccion === 'arriba' ? -1 : 1);
    if (i < 0 || j < 0 || j >= g.obras.length) return;
    [g.obras[i], g.obras[j]] = [g.obras[j], g.obras[i]];
  });
}

export async function cambiarEstado(id, estado) {
  return editar((g) => {
    const obra = g.obras.find((o) => o.id === id);
    if (obra && ESTADOS.includes(estado)) obra.estado = estado;
  });
}

export async function guardarGeneral(datos) {
  const limpio = limpiarGeneral(datos);
  return editar((g) => {
    g.artista = limpio.artista;
    g.exposicion = limpio.exposicion;
  });
}
