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
