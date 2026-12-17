'use client';

import { useActionState, useState } from 'react';
import { entrar } from '@/app/panel/acciones';

const MENSAJES = {
  clave: 'Esa no es la contraseña. Inténtalo otra vez.',
  'sin-clave': 'Falta configurar la contraseña del panel (variable PANEL_CLAVE). Mira el README.',
};

export default function Entrar() {
  const [estado, accion, enviando] = useActionState(entrar, null);
  const [ver, setVer] = useState(false);

  return (
    <form action={accion} className="entrar">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="antetitulo">Solo para el artista</span>
        <h1 className="titulo">Panel de la exposición</h1>
        <p className="meta">Escribe la contraseña para ver los escaneos y cambiar el estado de las obras.</p>
      </div>

      <label htmlFor="clave" className="rotulo-campo">Contraseña</label>
      <div className="campo">
        <input
          id="clave"
          name="clave"
          type={ver ? 'text' : 'password'}
          autoComplete="current-password"
          required
          autoFocus
          aria-invalid={estado?.error === 'clave'}
          aria-describedby={estado?.error ? 'error-clave' : undefined}
        />
        <button type="button" onClick={() => setVer(!ver)} aria-pressed={ver}>
          {ver ? 'Ocultar' : 'Ver'}
        </button>
      </div>
      {estado?.error && (
        <p id="error-clave" role="alert" className="error-campo">{MENSAJES[estado.error]}</p>
      )}

      <button className="boton primario" type="submit" disabled={enviando}>
        {enviando ? 'Entrando…' : 'Entrar'}
      </button>
      <p className="meta" style={{ fontSize: 12 }}>La sesión se recuerda 30 días en este celular.</p>
    </form>
  );
}
