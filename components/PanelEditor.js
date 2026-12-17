'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  cambiarEstado, eliminarObra, guardarGeneral, guardarObra, moverObra, salir,
} from '@/app/panel/acciones';
import { COLOR_ESTADO, ESTADOS, PALETAS, precioTexto } from '@/lib/formato';
import Pincelada from './Pincelada';
import { PuntoEstado } from './Estados';

const NOMBRE_ESTADO = { disponible: 'Disponible', reservada: 'Reservada', vendida: 'Vendida' };

const OBRA_NUEVA = {
  id: '',
  titulo: { es: '', en: '' },
  anio: '',
  tecnica: { es: '', en: '' },
  ancho_cm: 100,
  alto_cm: 80,
  precio: null,
  estado: 'disponible',
  imagen: null,
  miniatura: null,
  frase: { es: '', en: '' },
  historia: { es: '', en: '' },
  proceso: { es: '', en: '' },
};

// ── Campos ─────────────────────────────────────────
function Campo({ etiqueta, ayuda, children }) {
  return (
    <label className="campo-panel">
      <span className="rotulo-campo">{etiqueta}</span>
      {children}
      {ayuda && <small>{ayuda}</small>}
    </label>
  );
}

function Bilingue({ etiqueta, valor, onCambio, largo = false }) {
  const Control = largo ? 'textarea' : 'input';
  return (
    <fieldset className="bilingue">
      <legend className="rotulo-campo">{etiqueta}</legend>
      {['es', 'en'].map((l) => (
        <label key={l}>
          <span>{l === 'es' ? 'Español' : 'English'}</span>
          <Control
            value={valor?.[l] ?? ''}
            rows={largo ? 6 : undefined}
            onChange={(e) => onCambio({ ...valor, [l]: e.target.value })}
          />
        </label>
      ))}
    </fieldset>
  );
}

// Reduce la foto en el celular antes de subirla, así sube rápido.
async function reducir(archivo, lado, calidad = 0.86) {
  const imagen = await createImageBitmap(archivo);
  const escala = Math.min(1, lado / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  lienzo.getContext('2d').drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  return new Promise((r) => lienzo.toBlob(r, 'image/jpeg', calidad));
}

async function subir(foto, nombre) {
  const datos = new FormData();
  datos.append('archivo', new File([foto], nombre, { type: 'image/jpeg' }));
  const r = await fetch('/api/subir', { method: 'POST', body: datos });
  const json = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(json.error || 'No se pudo subir la foto.');
  return json.url;
}

// Sube la foto grande (2400 px) y, si se pide, una pequeña (900 px) para las
// miniaturas de la exposición: así la página carga rápido y gasta menos.
function Foto({ etiqueta, valor, onCambio, puedeSubir, conMiniatura = false, nombre }) {
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState('');

  const alElegir = async (e) => {
    const archivo = e.target.files?.[0];
    e.target.value = '';
    if (!archivo) return;
    setError('');
    setSubiendo(true);
    try {
      let grande = await reducir(archivo, 2400);
      if (grande.size > 3.8 * 1024 * 1024) grande = await reducir(archivo, 2000, 0.78);
      const url = await subir(grande, `${nombre}.jpg`);
      const mini = conMiniatura ? await subir(await reducir(archivo, 900, 0.8), `${nombre}-mini.jpg`) : null;
      onCambio(url, mini);
    } catch (err) {
      setError(err.message || 'No se pudo subir la foto.');
    } finally {
      setSubiendo(false);
    }
  };

  return (
    <div className="foto-panel">
      <span className="rotulo-campo">{etiqueta}</span>
      <div className="foto-fila">
        <div className="miniatura">
          {valor ? <img src={valor} alt="" /> : <span>Sin foto</span>}
        </div>
        <div className="foto-acciones">
          {puedeSubir ? (
            <label className="boton secundario">
              {subiendo ? 'Subiendo…' : valor ? 'Cambiar foto' : 'Subir foto'}
              <input type="file" accept="image/*" onChange={alElegir} disabled={subiendo} hidden />
            </label>
          ) : (
            <small>Para subir fotos desde aquí, conecta Vercel Blob (ver README).</small>
          )}
          {valor && (
            <button type="button" className="enlace-suave" onClick={() => onCambio(null, null)}>Quitar foto</button>
          )}
        </div>
      </div>
      <label className="ruta-foto">
        <small>O escribe la ruta de una foto guardada en el código (carpeta public/obras):</small>
        <input
          placeholder="/obras/03.jpg"
          value={valor && valor.startsWith('/obras/') ? valor : ''}
          onChange={(e) => onCambio(e.target.value || null, null)}
        />
      </label>
      {error && <p className="error-campo" role="alert">{error}</p>}
    </div>
  );
}

// ── Editor de una obra ─────────────────────────────
function EditorObra({ inicial, onGuardar, onEliminar, onCancelar, guardando, ...fotos }) {
  const [o, setO] = useState(inicial);
  const poner = (campo) => (valor) => setO((prev) => ({ ...prev, [campo]: valor }));
  const nueva = !inicial.id;

  return (
    <form className="editor" onSubmit={(e) => { e.preventDefault(); onGuardar(o); }}>
      <div className="editor-cabeza">
        <button type="button" className="enlace-suave" onClick={onCancelar}>← Todas las obras</button>
        <h2>{nueva ? 'Nueva obra' : `Obra ${o.id}`}</h2>
      </div>

      <Foto
        etiqueta="Foto del cuadro"
        valor={o.imagen}
        conMiniatura
        onCambio={(imagen, miniatura) => setO((prev) => ({ ...prev, imagen, miniatura }))}
        nombre={`obra-${o.id || 'nueva'}`}
        {...fotos}
      />

      <Bilingue etiqueta="Título" valor={o.titulo} onCambio={poner('titulo')} />

      <div className="fila-campos">
        <Campo etiqueta="Precio (COP)" ayuda={o.precio ? precioTexto(o.precio) : 'Vacío = «Precio a consultar»'}>
          <input inputMode="numeric" value={o.precio ?? ''} onChange={(e) => poner('precio')(e.target.value.replace(/\D/g, '') || null)} />
        </Campo>
        <Campo etiqueta="Estado">
          <select value={o.estado} onChange={(e) => poner('estado')(e.target.value)}>
            {ESTADOS.map((s) => <option key={s} value={s}>{NOMBRE_ESTADO[s]}</option>)}
          </select>
        </Campo>
      </div>

      <div className="fila-campos tres">
        <Campo etiqueta="Año"><input value={o.anio} onChange={(e) => poner('anio')(e.target.value)} /></Campo>
        <Campo etiqueta="Ancho (cm)"><input inputMode="numeric" value={o.ancho_cm ?? ''} onChange={(e) => poner('ancho_cm')(e.target.value)} /></Campo>
        <Campo etiqueta="Alto (cm)"><input inputMode="numeric" value={o.alto_cm ?? ''} onChange={(e) => poner('alto_cm')(e.target.value)} /></Campo>
      </div>

      <Bilingue etiqueta="Técnica" valor={o.tecnica} onCambio={poner('tecnica')} />
      <Bilingue etiqueta="Frase del artista" valor={o.frase} onCambio={poner('frase')} />
      <Bilingue etiqueta="Historia de la obra" valor={o.historia} onCambio={poner('historia')} largo />
      <Bilingue etiqueta="Técnica y proceso" valor={o.proceso} onCambio={poner('proceso')} largo />

      <div className="editor-pie">
        <button className="boton primario" type="submit" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>
        {!nueva && (
          <button
            type="button"
            className="boton secundario peligro"
            disabled={guardando}
            onClick={() => window.confirm('¿Eliminar esta obra de la web? Esto no se puede deshacer.') && onEliminar(o.id)}
          >
            Eliminar obra
          </button>
        )}
      </div>
    </form>
  );
}

// ── Datos de la exposición y el artista ────────────
function EditorGeneral({ galeria, onGuardar, guardando, ...fotos }) {
  const [a, setA] = useState(galeria.artista);
  const [x, setX] = useState(galeria.exposicion);
  const pa = (c) => (v) => setA((p) => ({ ...p, [c]: v }));
  const px = (c) => (v) => setX((p) => ({ ...p, [c]: v }));

  return (
    <form className="editor" onSubmit={(e) => { e.preventDefault(); onGuardar({ artista: a, exposicion: x }); }}>
      <h2>La exposición</h2>
      <Foto etiqueta="Imagen de portada" valor={x.portada} onCambio={(url) => px('portada')(url)} nombre="portada" {...fotos} />
      <Bilingue etiqueta="Nombre de la exposición" valor={x.nombre} onCambio={px('nombre')} />
      <Campo etiqueta="Galería"><input value={x.galeria} onChange={(e) => px('galeria')(e.target.value)} /></Campo>
      <Campo etiqueta="Dirección"><input value={x.direccion} onChange={(e) => px('direccion')(e.target.value)} /></Campo>
      <Bilingue etiqueta="Fechas" valor={x.fechas} onCambio={px('fechas')} />
      <Bilingue etiqueta="Horario" valor={x.horario} onCambio={px('horario')} />

      <fieldset className="paletas">
        <legend className="rotulo-campo">Colores de las pinceladas</legend>
        <small>Elige los que mejor acompañen las obras.</small>
        <div className="paletas-opciones">
          {Object.entries(PALETAS).map(([id, p]) => (
            <label key={id} className="paleta" data-activa={x.paleta === id}>
              <input type="radio" name="paleta" value={id} checked={x.paleta === id} onChange={() => px('paleta')(id)} />
              <span className="paleta-muestra">
                {p.colores.map((c, i) => (
                  <Pincelada key={c} forma="linea" color={c} semilla={i + 2} opacidad={0.95} />
                ))}
              </span>
              <span>{p.nombre}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <h2 style={{ marginTop: 16 }}>El artista</h2>
      <p className="meta">Esto es lo primero que se ve en la página de inicio.</p>
      <Campo etiqueta="Nombre"><input value={a.nombre} onChange={(e) => pa('nombre')(e.target.value)} /></Campo>
      <Foto etiqueta="Foto del artista" valor={a.foto} onCambio={(url) => pa('foto')(url)} nombre="artista" {...fotos} />
      <Bilingue etiqueta="Frase del artista" valor={a.frase} onCambio={pa('frase')} />
      <Bilingue etiqueta="Biografía" valor={a.bio} onCambio={pa('bio')} largo />
      <Campo etiqueta="WhatsApp" ayuda="Con código de país, solo números. Ej.: 573001234567">
        <input inputMode="tel" value={a.whatsapp} onChange={(e) => pa('whatsapp')(e.target.value)} />
      </Campo>
      <Campo etiqueta="Instagram" ayuda="Enlace completo, empieza por https://">
        <input value={a.instagram} onChange={(e) => pa('instagram')(e.target.value)} />
      </Campo>
      <Campo etiqueta="Correo"><input type="email" value={a.correo} onChange={(e) => pa('correo')(e.target.value)} /></Campo>

      <div className="editor-pie">
        <button className="boton primario" type="submit" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>
      </div>
    </form>
  );
}

// ── Cifras ─────────────────────────────────────────
function Cifras({ galeria, escaneos }) {
  const [periodo, setPeriodo] = useState('hoy');
  const datos = escaneos[periodo];
  const filas = galeria.obras.map((o) => ({ obra: o, valor: datos[o.id] ?? 0 })).sort((a, b) => b.valor - a.valor);
  const maximo = Math.max(1, ...filas.map((f) => f.valor));
  const total = filas.reduce((s, f) => s + f.valor, 0);
  const cuenta = (e) => galeria.obras.filter((o) => o.estado === e).length;

  return (
    <div className="editor">
      <div className="segmentos" role="group" aria-label="Periodo">
        {[['hoy', 'Hoy'], ['semana', 'Últimos 7 días'], ['total', 'Toda la expo']].map(([id, txt]) => (
          <button key={id} aria-pressed={periodo === id} onClick={() => setPeriodo(id)}>{txt}</button>
        ))}
      </div>
      <div className="kpis">
        <div className="kpi"><span>Escaneos del QR</span><b>{total.toLocaleString('es-CO')}</b></div>
        <div className="kpi"><span>Disponibles</span><b>{cuenta('disponible')}</b></div>
        <div className="kpi"><span>Reservadas</span><b>{cuenta('reservada')}</b></div>
        <div className="kpi"><span>Vendidas</span><b>{cuenta('vendida')}</b></div>
      </div>
      <h2>Escaneos por obra</h2>
      {total === 0 && <p className="meta">Todavía no hay escaneos en este periodo.</p>}
      {filas.map(({ obra, valor }) => (
        <div className="barra-dato" key={obra.id} title={`${obra.titulo.es}: ${valor} escaneos`}>
          <div className="fila"><span>{obra.titulo.es || `Obra ${obra.id}`}</span><b>{valor.toLocaleString('es-CO')}</b></div>
          <div className="riel"><div className="relleno" style={{ width: `${(valor / maximo) * 100}%` }} /></div>
        </div>
      ))}
    </div>
  );
}

// ── Panel ──────────────────────────────────────────
export default function PanelEditor({ galeriaInicial, escaneos, modoAlmacen, fotosEnNube }) {
  const [galeria, setGaleria] = useState(galeriaInicial);
  const [vista, setVista] = useState('obras');
  const [editando, setEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState(null);

  const fotos = { puedeSubir: fotosEnNube || modoAlmacen === 'local' };

  const ejecutar = async (accion, exito) => {
    setGuardando(true);
    setAviso(null);
    const r = await accion();
    setGuardando(false);
    if (r.error) return setAviso({ tipo: 'error', texto: r.error });
    setGaleria(r.galeria);
    if (exito) setAviso({ tipo: 'ok', texto: exito });
    return r;
  };

  return (
    <div className="panel">
      <div className="panel-cabeza">
        <div>
          <span className="antetitulo">Panel del artista</span>
          <h1 className="titulo">{galeria.exposicion.nombre.es}</h1>
        </div>
        <form action={salir}>
          <button type="submit" className="enlace-suave">Cerrar sesión</button>
        </form>
      </div>

      {modoAlmacen === 'local' && (
        <p className="aviso">Modo de prueba: los cambios se guardan en la carpeta <code>data</code> de este computador.</p>
      )}
      {modoAlmacen === 'sin-configurar' && (
        <p className="aviso error">Falta conectar la base de datos en Vercel. Por ahora los cambios no se pueden guardar (ver README).</p>
      )}
      {aviso && <p className={`aviso ${aviso.tipo}`} role="status">{aviso.texto}</p>}

      {!editando && (
        <nav className="menu-panel" aria-label="Secciones">
          {[['obras', 'Obras'], ['general', 'Exposición y artista'], ['cifras', 'Cifras']].map(([id, txt]) => (
            <button key={id} aria-pressed={vista === id} onClick={() => { setVista(id); setAviso(null); }}>{txt}</button>
          ))}
        </nav>
      )}

      {editando ? (
        <EditorObra
          key={editando.id || 'nueva'}
          inicial={editando}
          guardando={guardando}
          {...fotos}
          onCancelar={() => { setEditando(null); setAviso(null); }}
          onGuardar={async (o) => {
            const r = await ejecutar(() => guardarObra(o), 'Obra guardada. Ya se ve en la web.');
            if (r) setEditando(null);
          }}
          onEliminar={async (id) => {
            const r = await ejecutar(() => eliminarObra(id), 'Obra eliminada.');
            if (r) setEditando(null);
          }}
        />
      ) : vista === 'obras' ? (
        <section className="lista-obras">
          <button className="boton primario" onClick={() => { setAviso(null); setEditando(structuredClone(OBRA_NUEVA)); }}>
            + Agregar obra
          </button>
          {galeria.obras.map((o, i) => (
            <article key={o.id} className="fila-obra">
              <div className="miniatura">{o.imagen ? <img src={o.miniatura || o.imagen} alt="" /> : <span>{o.id}</span>}</div>
              <div className="fila-obra-info">
                <b>{o.titulo.es || `Obra ${o.id}`}</b>
                <span className="meta">{precioTexto(o.precio, 'es')}</span>
                <div className="opciones" role="group" aria-label={`Estado de ${o.titulo.es}`}>
                  {ESTADOS.map((s) => (
                    <button
                      key={s}
                      aria-pressed={o.estado === s}
                      disabled={guardando}
                      onClick={() => ejecutar(() => cambiarEstado(o.id, s), `«${o.titulo.es}» ahora está ${NOMBRE_ESTADO[s].toLowerCase()}.`)}
                      style={o.estado === s ? { background: COLOR_ESTADO[s], borderColor: COLOR_ESTADO[s], color: '#fff' } : undefined}
                    >
                      {NOMBRE_ESTADO[s]}
                    </button>
                  ))}
                </div>
                <div className="fila-obra-acciones">
                  <button className="boton secundario chico" onClick={() => { setAviso(null); setEditando(structuredClone(o)); }}>Editar</button>
                  <Link className="enlace-suave" href={`/obra/${o.id}`} target="_blank">Ver</Link>
                  <span style={{ flex: 1 }} />
                  <button className="boton-icono" aria-label="Subir en el orden" disabled={i === 0 || guardando} onClick={() => ejecutar(() => moverObra(o.id, 'arriba'))}>↑</button>
                  <button className="boton-icono" aria-label="Bajar en el orden" disabled={i === galeria.obras.length - 1 || guardando} onClick={() => ejecutar(() => moverObra(o.id, 'abajo'))}>↓</button>
                </div>
              </div>
            </article>
          ))}
        </section>
      ) : vista === 'general' ? (
        <EditorGeneral galeria={galeria} guardando={guardando} {...fotos} onGuardar={(d) => ejecutar(() => guardarGeneral(d), 'Datos guardados.')} />
      ) : (
        <Cifras galeria={galeria} escaneos={escaneos} />
      )}
    </div>
  );
}
