import { NextResponse } from 'next/server';
import { COOKIE_SESION, sesionValida } from './lib/sesion';

// Antes de mostrar cualquier página de /panel, revisa que haya una sesión
// válida. Si no la hay, manda a la pantalla de contraseña.
export async function proxy(request) {
  if (request.nextUrl.pathname.startsWith('/panel/entrar')) return NextResponse.next();
  const sesion = request.cookies.get(COOKIE_SESION)?.value;
  if (await sesionValida(sesion)) return NextResponse.next();
  return NextResponse.redirect(new URL('/panel/entrar', request.url));
}

export const config = {
  matcher: ['/panel', '/panel/:path*'],
};
