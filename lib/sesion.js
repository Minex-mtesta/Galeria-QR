// Sesión del panel del artista.
// La contraseña vive en la variable de entorno PANEL_CLAVE (nunca en el código).
// Al entrar se guarda una cookie firmada que dura 30 días. Si cambias la
// contraseña en Vercel, todas las sesiones abiertas dejan de servir.

export const COOKIE_SESION = 'panel_sesion';
// La cookie va en todo el sitio porque las subidas de fotos pasan por /api.
export const DURACION_SEG = 60 * 60 * 24 * 30;

const codificador = new TextEncoder();

async function hmac(texto) {
  const llave = await crypto.subtle.importKey(
    'raw',
    codificador.encode(process.env.PANEL_CLAVE),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const firma = await crypto.subtle.sign('HMAC', llave, codificador.encode(texto));
  return Array.from(new Uint8Array(firma), (b) => b.toString(16).padStart(2, '0')).join('');
}

// Compara sin revelar por el tiempo de respuesta cuántos caracteres coinciden.
function iguales(a, b) {
  if (a.length !== b.length) return false;
  let diferencia = 0;
  for (let i = 0; i < a.length; i++) diferencia |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diferencia === 0;
}

export function claveConfigurada() {
  return Boolean(process.env.PANEL_CLAVE);
}

export async function claveCorrecta(intento) {
  if (!claveConfigurada() || typeof intento !== 'string') return false;
  // Se comparan las firmas de ambos textos para que la longitud no importe.
  return iguales(await hmac('clave:' + intento), await hmac('clave:' + process.env.PANEL_CLAVE));
}

export async function crearSesion() {
  const vence = Math.floor(Date.now() / 1000) + DURACION_SEG;
  return `${vence}.${await hmac('sesion:' + vence)}`;
}

export async function sesionValida(valor) {
  if (!claveConfigurada() || !valor) return false;
  const [vence, firma] = valor.split('.');
  if (!vence || !firma || Number(vence) < Date.now() / 1000) return false;
  return iguales(firma, await hmac('sesion:' + vence));
}
