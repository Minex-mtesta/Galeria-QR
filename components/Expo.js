'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { COLOR_ESTADO, precioTexto } from '@/lib/formato';
import { useIdioma } from './Idioma';
import { Encabezado, ImagenObra, Pie, enlaceWhatsApp } from './Comunes';
import { PuntoEstado, useEnVivo } from './Estados';
import Pincelada from './Pincelada';

const BIO_CORTA = 420;

function Bio({ texto }) {
  const { t } = useIdioma();
  const [abierta, setAbierta] = useState(false);
  if (!texto) return null;
  const larga = texto.length > BIO_CORTA;
  const visible = larga && !abierta ? texto.slice(0, texto.lastIndexOf(' ', BIO_CORTA)) + '…' : texto;
  return (
    <>
      <p className="bio">{visible}</p>
      {larga && (
        <button className="enlace-suave izquierda" aria-expanded={abierta} onClick={() => setAbierta(!abierta)}>
          {abierta ? t.leerMenos : t.leerMas}
        </button>
      )}
    </>
  );
}

function TituloSeccion({ children, semilla, id }) {
  return (
    <div className="seccion-titulo" id={id}>
      <h2>
        <Pincelada forma="linea" color="var(--p2)" semilla={semilla} className="subrayado" />
        <span>{children}</span>
      </h2>
    </div>
  );
}

export default function Expo({ galeria }) {
  const { lang, t } = useIdioma();
  const [filtro, setFiltro] = useState('todas');
  const [ultima, setUltima] = useState(null);
  useEnVivo();

  useEffect(() => setUltima(localStorage.getItem('galeria-ultima')), []);

  const { artista, exposicion, obras } = galeria;
  const visibles = obras.filter((o) =>
    filtro === 'disponibles' ? o.estado === 'disponible' : filtro === 'vendidas' ? o.estado === 'vendida' : true,
  );

  return (
    <div className="expo">
      <Encabezado artista={artista} volver={ultima && obras.some((o) => o.id === ultima) ? `/obra/${ultima}/detalle` : null} />

      {/* ── El artista ── */}
      <section className="heroe">
        <Pincelada forma="barrido" color="var(--p1)" semilla={4} className="heroe-trazo uno" />
        <Pincelada forma="toque" color="var(--p2)" semilla={9} opacidad={0.75} className="heroe-trazo dos" />
        <div className="heroe-texto">
          <p className="antetitulo">{t.sobreArtista}</p>
          <h1 className="titulo grande">{artista.nombre}</h1>
          {artista.frase?.[lang] && <p className="heroe-frase">{artista.frase[lang]}</p>}
        </div>
        {artista.foto && (
          <div className="heroe-foto">
            <Pincelada forma="toque" color="var(--p3)" semilla={6} className="foto-trazo" />
            <img src={artista.foto} alt={artista.nombre} />
          </div>
        )}
      </section>

      <section className="sobre">
        <Bio texto={artista.bio?.[lang]} />
      </section>

      {/* ── La exposición ── */}
      <TituloSeccion semilla={5}>{t.expoActual}</TituloSeccion>
      <section className="expo-actual">
        {exposicion.portada && (
          <div className="portada">
            <Pincelada forma="barrido" color="var(--p3)" semilla={11} className="portada-trazo" />
            <img src={exposicion.portada} alt="" />
          </div>
        )}
        <h3 className="titulo">{exposicion.nombre[lang]}</h3>
        <p className="meta">{[exposicion.galeria, exposicion.fechas[lang]].filter(Boolean).join(' · ')}</p>
        <a href="#obras" className="boton primario entre">
          {t.verObras}
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
        </a>
      </section>

      {/* ── Las obras ── */}
      <TituloSeccion semilla={8} id="obras">{t.obras}</TituloSeccion>
      <div className="obras-barra">
        <div className="chips">
          {['todas', 'disponibles', 'vendidas'].map((id) => (
            <button key={id} aria-pressed={filtro === id} onClick={() => setFiltro(id)}>{t.filtros[id]}</button>
          ))}
        </div>
        <span className="en-vivo">{t.expoEnVivo}</span>
      </div>

      <div className="rejilla">
        {visibles.map((o) => (
          <Link key={o.id} href={`/obra/${o.id}/detalle`} className="tarjeta">
            <div className="marco">
              <ImagenObra obra={o.miniatura ? { ...o, imagen: o.miniatura } : o} />
              {ultima === o.id && <span className="marca-aqui">{t.estasAqui}</span>}
            </div>
            <b>{o.titulo[lang]}</b>
            {o.estado === 'disponible' ? (
              <span className="linea-precio">{precioTexto(o.precio, lang)}</span>
            ) : (
              <span className="linea-precio" style={{ color: COLOR_ESTADO[o.estado] }}>
                <PuntoEstado estado={o.estado} tamano={8} />
                {t.estados[o.estado].etiqueta}
              </span>
            )}
          </Link>
        ))}
      </div>

      <p className="nota-punto">{t.notaPunto}</p>

      <div className="conocer">
        <Pincelada forma="toque" color="var(--p1)" semilla={14} opacidad={0.6} className="conocer-trazo" />
        <h2>{t.conocer}</h2>
        <a className="boton primario" href={enlaceWhatsApp(artista.whatsapp)} target="_blank" rel="noopener noreferrer">{t.escribir}</a>
        {artista.instagram && (
          <a className="enlace-suave" href={artista.instagram} target="_blank" rel="noopener noreferrer">{t.seguir}</a>
        )}
      </div>

      <Pie galeria={galeria} />
    </div>
  );
}
