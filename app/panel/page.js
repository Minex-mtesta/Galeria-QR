import { redirect } from 'next/navigation';
import PanelEditor from '@/components/PanelEditor';
import { haySesion } from '@/lib/sesion-servidor';
import { leerEscaneos, leerGaleria, modoAlmacen } from '@/lib/almacen';

export const metadata = { title: 'Panel del artista', robots: { index: false, follow: false } };

export default async function PaginaPanel() {
  // Segunda revisión en el servidor, además de la de proxy.js.
  if (!(await haySesion())) redirect('/panel/entrar');
  const [galeria, escaneos] = await Promise.all([leerGaleria(), leerEscaneos()]);
  return (
    <PanelEditor
      galeriaInicial={galeria}
      escaneos={escaneos}
      modoAlmacen={modoAlmacen}
      fotosEnNube={Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN)}
    />
  );
}
