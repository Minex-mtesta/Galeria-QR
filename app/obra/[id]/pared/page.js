import { notFound } from 'next/navigation';
import Pared from '@/components/Pared';
import { buscarObra } from '@/lib/almacen';

export const dynamic = 'force-dynamic';

export default async function Pagina({ params }) {
  const r = await buscarObra((await params).id);
  if (!r) notFound();
  return <Pared galeria={r.galeria} obra={r.obra} />;
}
