'use client';

import Link from 'next/link';
import { useIdioma } from './Idioma';
import Pincelada from './Pincelada';

export function ImagenObra({ obra, className = '', etiqueta, style }) {
  const { lang } = useIdioma();
  if (obra.imagen) {
    return (
      <img className={`imagen-obra ${className}`} src={obra.imagen} alt={obra.titulo[lang]} style={style} draggable={false} />
    );
  }
  return (
    <div className={`imagen-obra vacia ${className}`} style={style} role="img" aria-label={obra.titulo[lang]}>
      {etiqueta ?? `Obra ${obra.id}`}
    </div>
  );
}

// Encabezado del sitio: volver a la izquierda, nombre del artista al centro,
// idioma a la derecha. Con una línea fina debajo, como en las galerías.
export function Encabezado({ artista, volver }) {
  const { lang, setLang, t } = useIdioma();
  return (
    <header className="encabezado">
      <div className="lado">
        {volver && (
          <Link href={volver} className="boton-icono" aria-label={t.volver}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          </Link>
        )}
      </div>
      <Link href="/" className="nombre-artista">{artista.nombre}</Link>
      <div className="lado derecha" role="group" aria-label={t.idioma}>
        {['es', 'en'].map((id, i) => (
          <span key={id} style={{ display: 'contents' }}>
            {i > 0 && <span className="separador" aria-hidden="true">|</span>}
            <button className="idioma-txt" aria-pressed={lang === id} onClick={() => setLang(id)}>{id.toUpperCase()}</button>
          </span>
        ))}
      </div>
    </header>
  );
}

export function Pie({ galeria }) {
  const { lang, t } = useIdioma();
  const { artista, exposicion } = galeria;
  return (
    <footer className="pie">
      <Pincelada forma="barrido" color="var(--p1)" semilla={21} opacidad={0.7} className="pie-trazo" />
      <div>
        <h2>{t.contacto}</h2>
        <p>{exposicion.galeria}</p>
        {exposicion.direccion && <p>{exposicion.direccion}</p>}
        {artista.correo && <p><a href={`mailto:${artista.correo}`}>{artista.correo}</a></p>}
        {artista.instagram && <p><a href={artista.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></p>}
      </div>
      <div>
        <h2>{t.horario}</h2>
        <p>{exposicion.horario?.[lang]}</p>
        <p>{exposicion.fechas?.[lang]}</p>
      </div>
      <p className="pie-firma">{artista.nombre} © {new Date().getFullYear()}</p>
    </footer>
  );
}

export function Flecha() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
  );
}

export function IconoPared() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7V4h3M21 7V4h-3M3 17v3h3M21 17v3h-3" /><rect x="8" y="8" width="8" height="8" /></svg>
  );
}

export function enlaceWhatsApp(numero, mensaje) {
  return `https://wa.me/${numero}${mensaje ? `?text=${encodeURIComponent(mensaje)}` : ''}`;
}
