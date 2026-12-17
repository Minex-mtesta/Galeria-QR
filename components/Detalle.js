'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { COLOR_ESTADO, numeroObra, precioTexto } from '@/lib/formato';
import { useIdioma } from './Idioma';
import { Encabezado, Flecha, IconoPared, ImagenObra, Pie, enlaceWhatsApp } from './Comunes';
import { PuntoEstado, useEnVivo } from './Estados';
import Pincelada from './Pincelada';

function useMeGusta(id) {
  const clave = `galeria-like-${id}`;
  const [activo, setActivo] = useState(false);
  useEffect(() => setActivo(localStorage.getItem(clave) === '1'), [clave]);
  const alternar = () => {
    localStorage.setItem(clave, activo ? '0' : '1');
    setActivo(!activo);
  };
  return [activo, alternar];
}

export default function Detalle({ galeria, obra }) {
  const { lang, t } = useIdioma();
  const [meGusta, alternarMeGusta] = useMeGusta(obra.id);
  const [pestana, setPestana] = useState('historia');
  const [zoom, setZoom] = useState(null);
  useEnVivo();

  const { artista } = galeria;
  const estado = obra.estado;
  const e = t.estados[estado];
  const titulo = obra.titulo[lang];

  useEffect(() => localStorage.setItem('galeria-ultima', obra.id), [obra.id]);

  const compartir = async () => {
    const url = window.location.origin + `/obra/${obra.id}`;
    if (navigator.share) {
      try { await navigator.share({ title: titulo, url }); } catch {}
    } else {
      await navigator.clipboard?.writeText(url);
    }
  };

  // Toca la foto para acercarte al punto que tocaste; toca otra vez para alejar.
  const alternarZoom = (ev) => {
    if (zoom) return setZoom(null);
    const r = ev.currentTarget.getBoundingClientRect();
    setZoom({ x: ((ev.clientX - r.left) / r.width) * 100, y: ((ev.clientY - r.top) / r.height) * 100 });
  };

  return (
    <div className="detalle">
      <Encabezado artista={artista} volver={`/obra/${obra.id}`} />

      <div
        className={`foto ${zoom ? 'zoom' : ''}`}
        style={zoom ? { '--ox': `${zoom.x}%`, '--oy': `${zoom.y}%` } : undefined}
        onClick={alternarZoom}
      >
        <ImagenObra obra={obra} />
        <Link href={`/obra/${obra.id}/pared`} className="flotante izq" onClick={(ev) => ev.stopPropagation()}>
          <IconoPared />
          {t.enTuParedCorto}
        </Link>
        <div className="flotante der" onClick={(ev) => ev.stopPropagation()}>
          <button className="boton-icono" aria-label={t.meGusta} aria-pressed={meGusta} onClick={alternarMeGusta}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill={meGusta ? '#C62828' : 'none'} stroke={meGusta ? '#C62828' : 'currentColor'} strokeWidth="1.5" strokeLinejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>
          </button>
          <button className="boton-icono" aria-label={t.compartir} onClick={compartir}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v13M7 8l5-5 5 5M5 14v6h14v-6" /></svg>
          </button>
        </div>
      </div>

      <div className="cabecera">
        <p className="antetitulo">{t.obraDe(numeroObra(galeria.obras, obra.id), galeria.obras.length)}</p>
        <h1 className="titulo con-trazo">
          <Pincelada forma="linea" color="var(--p1)" semilla={7} className="subrayado" />
          <span>{titulo}</span>
        </h1>
        <p className="meta">{[obra.anio, obra.tecnica[lang], `${obra.ancho_cm} × ${obra.alto_cm} cm`].filter(Boolean).join(' · ')}</p>
      </div>

      <div className="bloque con-trazo-ficha">
        <Pincelada forma="toque" color="var(--p3)" semilla={10} opacidad={0.4} className="trazo-ficha" />
        <div className="ficha">
          <div className="fila">
            <span className="rotulo">{t.precio}</span>
            <span className="estado" style={{ color: COLOR_ESTADO[estado] }}>
              <PuntoEstado estado={estado} tamano={9} />
              {e.etiqueta}
            </span>
          </div>
          <p className="precio">{estado === 'vendida' ? t.coleccionPrivada : precioTexto(obra.precio, lang)}</p>
          <p className="nota">{e.nota}</p>
          <a className="boton primario" href={enlaceWhatsApp(artista.whatsapp, e.mensaje(titulo))} target="_blank" rel="noopener noreferrer">{e.cta}</a>
          {estado === 'disponible' ? (
            <a className="boton secundario" href={enlaceWhatsApp(artista.whatsapp, t.visitaMensaje(titulo))} target="_blank" rel="noopener noreferrer">{e.cta2}</a>
          ) : (
            <Link className="boton secundario" href="/">{e.cta2}</Link>
          )}
          <p className="en-vivo">{t.enVivo}</p>
        </div>
      </div>

      <div className="pestanas" role="tablist" aria-label={t.sobreObra}>
        {['historia', 'proceso', 'artista'].map((id) => (
          <button key={id} role="tab" aria-selected={pestana === id} onClick={() => setPestana(id)}>{t.pestanas[id]}</button>
        ))}
      </div>
      <div className="contenido" role="tabpanel">
        {pestana === 'historia' && (
          <>
            {obra.frase[lang] && <p className="cita">{obra.frase[lang]}</p>}
            <p>{obra.historia[lang]}</p>
          </>
        )}
        {pestana === 'proceso' && <p>{obra.proceso[lang]}</p>}
        {pestana === 'artista' && <p>{artista.bio[lang]}</p>}
      </div>

      <Link href="/" className="siguiente">
        <span>
          <small>{t.sigue}</small>
          <b>{t.verExpo}</b>
        </span>
        <Flecha />
      </Link>

      <Pie galeria={galeria} />
    </div>
  );
}
