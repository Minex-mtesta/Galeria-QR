'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useIdioma } from './Idioma';
import { ImagenObra } from './Comunes';

// "Ver en tu pared": abre la cámara trasera y pone la obra encima para
// arrastrarla y ajustar el tamaño. Si no hay cámara, muestra una sala de ejemplo
// donde el sofá (≈ 220 cm) sirve de referencia para la escala real.
const SOFA_CM = 220;
const SOFA_ANCHO = 0.64; // proporción del ancho de la pantalla que ocupa el sofá

export default function Pared({ obra }) {
  const { lang, t } = useIdioma();
  const escena = useRef(null);
  const video = useRef(null);
  const arrastre = useRef(null);
  const [ancho, setAncho] = useState(390);
  const [camara, setCamara] = useState('apagada'); // apagada | encendida | error
  const [medidas, setMedidas] = useState(true);
  const [escala, setEscala] = useState(1);
  const [pos, setPos] = useState(null);

  useEffect(() => {
    const medir = () => setAncho(escena.current?.clientWidth ?? 390);
    medir();
    window.addEventListener('resize', medir);
    return () => window.removeEventListener('resize', medir);
  }, []);

  useEffect(() => () => video.current?.srcObject?.getTracks().forEach((p) => p.stop()), []);

  const pxPorCm = ((ancho * SOFA_ANCHO) / SOFA_CM) * escala;
  const w = obra.ancho_cm * pxPorCm;
  const h = obra.alto_cm * pxPorCm;
  // Al inicio la obra queda centrada sobre el sofá, con 30 px de aire.
  const alto = escena.current?.clientHeight ?? 844;
  const centro = pos ?? { x: ancho * (0.08 + SOFA_ANCHO / 2), y: Math.max(h / 2 + 70, alto * 0.56 - 106 - 30 - h / 2) };

  const abrirCamara = async () => {
    try {
      const flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      video.current.srcObject = flujo;
      await video.current.play();
      setCamara('encendida');
    } catch {
      setCamara('error');
    }
  };

  const empezar = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    arrastre.current = { px: e.clientX, py: e.clientY, x: centro.x, y: centro.y };
  };
  const mover = (e) => {
    const a = arrastre.current;
    if (!a) return;
    setPos({ x: a.x + e.clientX - a.px, y: a.y + e.clientY - a.py });
  };
  const soltar = () => (arrastre.current = null);

  const tomarFoto = async () => {
    const el = escena.current;
    const dpr = window.devicePixelRatio || 1;
    const lienzo = document.createElement('canvas');
    lienzo.width = el.clientWidth * dpr;
    lienzo.height = el.clientHeight * dpr;
    const c = lienzo.getContext('2d');
    c.scale(dpr, dpr);
    const W = el.clientWidth;
    const H = el.clientHeight;

    if (camara === 'encendida') {
      const v = video.current;
      const s = Math.max(W / v.videoWidth, H / v.videoHeight);
      c.drawImage(v, (W - v.videoWidth * s) / 2, (H - v.videoHeight * s) / 2, v.videoWidth * s, v.videoHeight * s);
    } else {
      c.fillStyle = '#e9e4dc'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#c9bba6'; c.fillRect(0, H * 0.56, W, H);
    }

    const x = centro.x - w / 2;
    const y = centro.y - h / 2;
    if (obra.imagen) {
      const img = new Image();
      img.crossOrigin = 'anonymous'; // necesario para fotos guardadas en Vercel Blob
      img.src = obra.imagen;
      await img.decode();
      c.drawImage(img, x, y, w, h);
    } else {
      c.fillStyle = '#cfc6b8'; c.fillRect(x, y, w, h);
    }

    lienzo.toBlob(async (blob) => {
      const archivo = new File([blob], `obra-${obra.id}-en-mi-pared.jpg`, { type: 'image/jpeg' });
      if (navigator.canShare?.({ files: [archivo] })) {
        try { await navigator.share({ files: [archivo], title: obra.titulo[lang] }); } catch {}
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = archivo.name;
        a.click();
      }
    }, 'image/jpeg', 0.9);
  };

  return (
    <div className="pared" ref={escena}>
      <video ref={video} playsInline muted style={{ display: camara === 'encendida' ? 'block' : 'none' }} />
      {camara !== 'encendida' && (
        <div className="sala" aria-hidden="true">
          <div className="piso" />
          <div className="zocalo" />
          <div className="sofa">
            <i style={{ left: 0, right: 0, top: 0, height: 56, borderRadius: '14px 14px 6px 6px', background: '#4e5e66' }} />
            <i style={{ left: 0, right: 0, top: 46, height: 42, borderRadius: 10, background: '#5d6e77' }} />
            <i style={{ left: 14, bottom: 0, width: 6, height: 14, background: '#2e2a26' }} />
            <i style={{ right: 14, bottom: 0, width: 6, height: 14, background: '#2e2a26' }} />
          </div>
        </div>
      )}

      <div
        className={`obra-movil ${medidas ? 'medidas' : ''}`}
        style={{ left: centro.x - w / 2, top: centro.y - h / 2, width: w, height: h }}
        onPointerDown={empezar}
        onPointerMove={mover}
        onPointerUp={soltar}
        onPointerCancel={soltar}
      >
        <ImagenObra obra={obra} etiqueta="Obra" />
        {medidas && (
          <>
            <span className="cota h">{obra.ancho_cm} cm</span>
            <span className="cota v">{obra.alto_cm}</span>
          </>
        )}
      </div>

      <div className="arriba">
        <Link href={`/obra/${obra.id}/detalle`} className="boton-icono" aria-label={t.cerrar}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </Link>
        <span className="etiqueta">{t.pared.etiqueta}</span>
        <span style={{ width: 44 }} />
      </div>

      <div className="hoja">
        <span className="asa" aria-hidden="true" />
        <div>
          <h2>{t.pared.titulo}</h2>
          <p>{camara === 'error' ? t.pared.sinCamara : t.pared.texto(obra.ancho_cm, obra.alto_cm)}</p>
        </div>
        <label>
          {t.pared.tamano}
          <input type="range" min="0.4" max="2.5" step="0.05" value={escala} onChange={(e) => setEscala(Number(e.target.value))} />
        </label>
        <div className="dos">
          <button className="boton secundario" aria-pressed={medidas} onClick={() => setMedidas(!medidas)}>
            {t.pared.medidas}
          </button>
          {camara !== 'encendida' && (
            <button className="boton secundario" onClick={abrirCamara}>{t.pared.abrirCamara}</button>
          )}
        </div>
        <button className="boton primario" onClick={tomarFoto}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
          {t.pared.foto}
        </button>
      </div>
    </div>
  );
}
