'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { numeroObra } from '@/lib/formato';
import { useIdioma } from './Idioma';
import { Encabezado, Flecha, IconoPared, ImagenObra } from './Comunes';
import Pincelada from './Pincelada';

// Inclina el cuadro según cómo se mueve el celular (giroscopio).
// En iPhone el navegador pide permiso, por eso aparece un botón.
function useInclinacion() {
  const [giro, setGiro] = useState(null);
  const [pidePermiso, setPidePermiso] = useState(false);
  const base = useRef(null);

  const escuchar = () => {
    const alMover = (e) => {
      if (e.beta == null || e.gamma == null) return;
      if (!base.current) base.current = { beta: e.beta, gamma: e.gamma };
      const limitar = (v) => Math.max(-10, Math.min(10, v));
      setGiro({ x: limitar((base.current.beta - e.beta) * 0.4), y: limitar((e.gamma - base.current.gamma) * 0.4) });
    };
    window.addEventListener('deviceorientation', alMover);
    return () => window.removeEventListener('deviceorientation', alMover);
  };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (typeof DeviceOrientationEvent === 'undefined') return;
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      setPidePermiso(true);
      return;
    }
    return escuchar();
  }, []);

  const activar = async () => {
    try {
      if ((await DeviceOrientationEvent.requestPermission()) === 'granted') escuchar();
    } finally {
      setPidePermiso(false);
    }
  };

  return { giro, pidePermiso, activar };
}

export default function Llegada({ galeria, obra }) {
  const { lang, t } = useIdioma();
  const { giro, pidePermiso, activar } = useInclinacion();

  // Cuenta un escaneo por obra y por visita (no cada vez que se recarga).
  useEffect(() => {
    localStorage.setItem('galeria-ultima', obra.id);
    const clave = `escaneo-${obra.id}`;
    if (sessionStorage.getItem(clave)) return;
    sessionStorage.setItem(clave, '1');
    fetch('/api/escaneo', { method: 'POST', body: JSON.stringify({ id: obra.id }) }).catch(() => {});
  }, [obra.id]);

  return (
    <div className="llegada">
      <Encabezado artista={galeria.artista} />

      <div className="marco">
        <Pincelada forma="toque" color="var(--p1)" semilla={5} className="trazo-cuadro arriba" />
        <Pincelada forma="barrido" color="var(--p2)" semilla={12} className="trazo-cuadro abajo" />
        <ImagenObra
          obra={obra}
          className={`cuadro ${giro ? '' : 'respira'}`}
          style={giro ? { transform: `rotateX(${giro.x}deg) rotateY(${giro.y}deg)` } : undefined}
        />
      </div>
      <p className="pista">
        {t.muevete}
        {pidePermiso && <button onClick={activar}>{t.activarMovimiento}</button>}
      </p>

      <div className="info">
        <p className="antetitulo subir d1">
          {galeria.exposicion.nombre[lang]} · {t.obraDe(numeroObra(galeria.obras, obra.id), galeria.obras.length)}
        </p>
        <h1 className="titulo subir d2">{obra.titulo[lang]}</h1>
        <p className="meta subir d2">
          {[obra.anio, obra.tecnica[lang], `${obra.ancho_cm} × ${obra.alto_cm} cm`].filter(Boolean).join(' · ')}
        </p>
        <div className="acciones subir d3">
          <Link href={`/obra/${obra.id}/detalle`} className="boton primario entre">
            {t.descubrir}
            <Flecha />
          </Link>
          <Link href={`/obra/${obra.id}/pared`} className="boton secundario">
            <IconoPared />
            {t.enTuPared}
          </Link>
          <Link href="/" className="enlace-suave">{t.verExpo}</Link>
        </div>
      </div>
    </div>
  );
}
