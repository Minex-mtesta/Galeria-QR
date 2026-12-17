import { notFound } from 'next/navigation';
import Llegada from '@/components/Llegada';
import { buscarObra } from '@/lib/almacen';

// Se arma en cada visita para mostrar siempre lo último que se guardó en el panel.
export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const r = await buscarObra((await params).id);
  return r ? { title: `${r.obra.titulo.es} · ${r.galeria.artista.nombre}` } : {};
}

export default async function Pagina({ params }) {
  const r = await buscarObra((await params).id);
  if (!r) notFound();
  return <Llegada galeria={r.galeria} obra={r.obra} />;
}
