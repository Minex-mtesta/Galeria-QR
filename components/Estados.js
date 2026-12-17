'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { COLOR_ESTADO } from '@/lib/formato';

// Vuelve a pedir los datos cada 20 s mientras la página está a la vista:
// si el artista marca una obra como vendida, el visitante lo ve sin recargar.
export function useEnVivo(segundos = 20) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === 'visible') router.refresh();
    }, segundos * 1000);
    return () => clearInterval(t);
  }, [router, segundos]);
}

export function PuntoEstado({ estado, tamano = 10 }) {
  const color = COLOR_ESTADO[estado];
  const style =
    estado === 'reservada'
      ? { width: tamano, height: tamano, borderRadius: '50%', border: `2px solid ${color}`, boxSizing: 'border-box' }
      : { width: tamano, height: tamano, borderRadius: '50%', background: color };
  return <span aria-hidden="true" style={{ flex: 'none', ...style }} />;
}
