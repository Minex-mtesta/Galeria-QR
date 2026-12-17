import Expo from '@/components/Expo';
import { leerGaleria } from '@/lib/almacen';

export const dynamic = 'force-dynamic';

export default async function Inicio() {
  return <Expo galeria={await leerGaleria()} />;
}
