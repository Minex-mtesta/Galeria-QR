// Ayudas de formato que usan tanto el sitio como el panel.

export const ESTADOS = ['disponible', 'reservada', 'vendida'];

export const COLOR_ESTADO = {
  disponible: '#2E7D32',
  reservada: '#9A5B00',
  vendida: '#C62828',
};

export function precioTexto(precio, lang) {
  if (precio == null || precio === '') return lang === 'en' ? 'Price on request' : 'Precio a consultar';
  return '$ ' + Number(precio).toLocaleString('es-CO') + ' COP';
}

export function numeroObra(obras, id) {
  return String(obras.findIndex((o) => o.id === id) + 1).padStart(2, '0');
}

// Fecha de hoy en Colombia, como AAAA-MM-DD.
export function fechaHoy(desplazamientoDias = 0) {
  const d = new Date(Date.now() - desplazamientoDias * 86400000);
  return d.toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });
}

// Colores de las pinceladas. El artista elige una desde el panel.
export const PALETAS = {
  tierra: { nombre: 'Tierra', colores: ['#C8643B', '#D9A441', '#8FA382'] },
  oceano: { nombre: 'Océano', colores: ['#2F6690', '#7FB2CF', '#D8C59A'] },
  bosque: { nombre: 'Bosque', colores: ['#3F6B4F', '#9DB08A', '#C9A66B'] },
  atardecer: { nombre: 'Atardecer', colores: ['#D9583B', '#E8A15A', '#B5577A'] },
  carbon: { nombre: 'Carbón', colores: ['#3B3B3B', '#9A9A9A', '#C8643B'] },
};
