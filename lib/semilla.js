// Contenido inicial. Solo se usa la primera vez, cuando la base de datos
// está vacía. Después, todo se edita desde el panel del artista (/panel).

function obraDeEjemplo(num) {
  const id = String(num).padStart(2, '0');
  return {
    id,
    titulo: { es: `[Título de la obra ${id}]`, en: `[Artwork title ${id}]` },
    anio: '[Año]',
    tecnica: { es: '[Técnica]', en: '[Medium]' },
    ancho_cm: 100,
    alto_cm: 80,
    precio: null,
    estado: num === 4 ? 'vendida' : num === 5 ? 'reservada' : 'disponible',
    imagen: null,
    miniatura: null,
    frase: {
      es: '“[Una frase del artista sobre esta obra]”',
      en: '“[A line from the artist about this piece]”',
    },
    historia: {
      es: '[La historia del cuadro: qué lo inspiró, dónde y cuándo se pintó, qué quiere transmitir.]',
      en: '[The story of the painting: what inspired it, where and when it was made, what it wants to say.]',
    },
    proceso: {
      es: '[Materiales, soporte, tiempo de trabajo y el proceso.]',
      en: '[Materials, support, time spent and the process.]',
    },
  };
}

export const galeriaInicial = {
  artista: {
    nombre: '[Nombre del artista]',
    bio: {
      es: '[Bio breve del artista, exposiciones anteriores y lo que lo mueve a pintar.]',
      en: '[Short artist bio, past exhibitions and what drives their work.]',
    },
    whatsapp: '570000000000',
    instagram: 'https://instagram.com/',
    correo: '',
    foto: null,
    frase: {
      es: '“[Una frase del artista sobre su manera de pintar]”',
      en: '“[A line from the artist about the way they paint]”',
    },
  },
  exposicion: {
    nombre: { es: '[Nombre de la exposición]', en: '[Exhibition name]' },
    galeria: '[Galería]',
    direccion: '[Dirección de la galería]',
    fechas: { es: '[Fechas]', en: '[Dates]' },
    horario: { es: '[Lunes a viernes de 10:00 a. m. a 6:00 p. m.]', en: '[Monday to Friday, 10 am to 6 pm]' },
    portada: null,
    paleta: 'tierra',
  },
  obras: [1, 2, 3, 4, 5, 6].map(obraDeEjemplo),
};
