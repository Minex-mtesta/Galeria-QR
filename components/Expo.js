'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { COLOR_ESTADO, precioTexto } from '@/lib/formato';
import { useIdioma } from './Idioma';
import { Encabezado, ImagenObra, Pie, enlaceWhatsApp } from './Comunes';
import { PuntoEstado, useEnVivo } from './Estados';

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

      <section className="portada">
        {exposicion.portada ? <img src={exposicion.portada} alt="" /> : <div className="portada-vacia" />}
        <div className="portada-texto">
          <p className="antetitulo">{t.laExpo}</p>
          <h1 className="titulo grande">{exposicion.nombre[lang]}</h1>
          <p className="meta">{[exposicion.galeria, exposicion.fechas[lang]].filter(Boolean).join(' · ')}</p>
        </div>
      </section>

      <div className="seccion-titulo">
        <h2>{t.obras}</h2>
        <span className="en-vivo">{t.expoEnVivo}</span>
      </div>

      <div className="chips">
        {['todas', 'disponibles', 'vendidas'].map((id) => (
          <button key={id} aria-pressed={filtro === id} onClick={() => setFiltro(id)}>{t.filtros[id]}</button>
        ))}
      </div>

      <div className="rejilla">
        {visibles.map((o) => (
          <Link key={o.id} href={`/obra/${o.id}/detalle`} className="tarjeta">
            <div className="marco">
              <ImagenObra obra={o} />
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
