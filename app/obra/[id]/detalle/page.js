import { notFound } from 'next/navigation';
import Detalle from '@/components/Detalle';
import { buscarObra } from '@/lib/almacen';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const r = await buscarObra((await params).id);
  return r ? { title: `${r.obra.titulo.es} · ${r.galeria.artista.nombre}` } : {};
}

export default async function Pagina({ params }) {
  const r = await buscarObra((await params).id);
  if (!r) notFound();
  return <Detalle galeria={r.galeria} obra={r.obra} />;
}
