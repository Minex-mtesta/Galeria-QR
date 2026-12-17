import 'server-only';
import { cookies } from 'next/headers';
import { COOKIE_SESION, sesionValida } from './sesion';

export async function haySesion() {
  return sesionValida((await cookies()).get(COOKIE_SESION)?.value);
}
