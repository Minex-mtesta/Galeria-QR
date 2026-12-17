# Galería QR

Una página web para la exposición. Cada cuadro tiene su propio QR, y al escanearlo se ve la obra en digital, su precio y su historia, en español o inglés. El artista maneja todo desde un panel con contraseña: textos, precios, fotos y si la obra está disponible, reservada o vendida.

## Probar en tu computador

Necesitas [Node.js](https://nodejs.org) 20 o más reciente.

```bash
npm install
cp .env.example .env.local      # en Windows: copy .env.example .env.local
npm run dev
```

Abre http://localhost:3000. El panel está en http://localhost:3000/panel y la contraseña de prueba es `prueba-galeria-2026`.

En tu computador no hace falta configurar nada más. Lo que guardes en el panel queda en la carpeta `data/`, incluidas las fotos que subas. Para empezar de cero, borra esa carpeta.

**Para probarla en tu celular:** conecta el celular a la misma red wifi y abre `http://IP-DE-TU-COMPUTADOR:3000`. La terminal te muestra esa dirección como "Network". La cámara de "Ver en tu pared" y el giroscopio solo funcionan con `https`, así que esas dos funciones se prueban de verdad cuando la página esté en Vercel.

## Las pantallas

| Dirección | Qué es |
|---|---|
| `/obra/03` | **Llegada.** Es lo que abre el QR del cuadro 03. |
| `/obra/03/detalle` | Precio, estado e historia de la obra. |
| `/obra/03/pared` | "Ver en tu pared": la cámara con la obra encima, a escala. |
| `/` | Página de inicio: quién es el artista, su frase y biografía, la exposición actual y todas las obras, con filtros. |
| `/panel` | Panel del artista. **Pide contraseña.** |

- **Idioma:** se guarda en el navegador y se mantiene en todas las pantallas. La primera vez se elige según el idioma del celular.
- **Estado en vivo:** si el artista marca una obra como vendida, quien la esté mirando en la galería lo ve en menos de 20 segundos, sin recargar.

## El panel del artista

En `/panel`, con la contraseña, el artista puede:

- **Obras:** agregar, editar, eliminar y cambiar el orden. De cada obra edita la foto, el título, el precio, el estado, el año, las medidas, la técnica, la frase y la historia, en español y en inglés. El estado se cambia con un toque desde la lista.
- **Exposición y artista:** foto, frase y biografía del artista (lo primero que se ve en la página de inicio), nombre de la exposición, imagen de portada, galería, dirección, fechas, horario, WhatsApp, Instagram y correo.
- **Colores de las pinceladas:** en esa misma pestaña se elige la paleta de los trazos de color del sitio (Tierra, Océano, Bosque, Atardecer o Carbón). Conviene escoger la que más combine con las obras.
- **Cifras:** cuántas veces se escaneó el QR de cada obra hoy, en los últimos 7 días y en toda la exposición.

Las fotos se achican en el celular antes de subirse (máximo 2400 px), así suben rápido aunque se tomen con la cámara. De cada obra se guarda además una versión pequeña para la lista de obras, así la página de inicio carga rápido.

La sesión dura 30 días en ese celular. Para cambiar la contraseña, cámbiala en Vercel y vuelve a publicar; todas las sesiones abiertas se cierran solas.

## Publicar en Vercel

1. Sube esta carpeta a un repositorio de GitHub.
2. En [vercel.com](https://vercel.com), elige **Add New → Project**, escoge el repositorio y oprime **Deploy**.
3. **Base de datos, obligatoria.** En el proyecto, ve a **Storage**, crea una base **Upstash (Redis)** desde el Marketplace y conéctala al proyecto. Tiene un plan gratis. Vercel agrega solo las variables que necesita.
4. **Fotos desde el panel, opcional.** En **Storage**, crea un **Blob** (público) y conéctalo al proyecto, luego vuelve a publicar. También tiene un plan gratis. No hace falta marcar ni copiar ningún token: el servidor sube las fotos con la conexión que Vercel crea al conectar el Blob. Si no lo conectas, mira la sección siguiente.
5. **Contraseña.** En **Settings → Environment Variables**, agrega `PANEL_CLAVE` con una contraseña larga, de al menos 12 caracteres y difícil de adivinar. No uses la de prueba.
6. Vuelve a publicar (**Deployments → Redeploy**) para que tome todo lo anterior.

La primera vez que abras la web publicada vas a ver el contenido de ejemplo. Entra al panel y reemplázalo.

### Si prefieres poner las fotos en el código, sin Blob

1. Pon las fotos en `public/obras/`, por ejemplo `public/obras/03.jpg`, y súbelas a GitHub.
2. En el panel, en esa obra, escribe la ruta `/obras/03.jpg` en el campo de la foto y guarda.

El resto (precios, textos y estados) se sigue editando desde el panel.

## Generar los QR para las cartelas

Con la web ya publicada:

```bash
URL_BASE=https://tu-sitio.vercel.app npm run qr
```

En Windows (PowerShell): `$env:URL_BASE="https://tu-sitio.vercel.app"; npm run qr`

Se crea la carpeta `qr/` con un PNG (para imprimir) y un SVG (para diseño) por cada obra que esté en el panel. Si agregas obras después, vuelve a correrlo.

## Dónde está cada cosa en el código

| Archivo | Qué hace |
|---|---|
| `lib/semilla.js` | Contenido de ejemplo que se usa solo la primera vez. |
| `lib/textos.js` | Textos fijos de botones y etiquetas, en español e inglés. |
| `lib/almacen.js` | Guarda y lee los datos: Redis en Vercel, carpeta `data/` en tu computador. |
| `lib/sesion.js`, `proxy.js` | Contraseña y sesión del panel. |
| `app/panel/acciones.js` | Lo que hace cada botón del panel. Cada acción vuelve a revisar la sesión. |
| `app/globals.css` | Todo el estilo visual. |

## Pendiente o posible más adelante

- **"Ver en tu pared"** usa la cámara y deja arrastrar la obra y ajustar el tamaño a mano. Una versión que detecte la pared sola necesitaría modelos 3D de cada cuadro.
- Las fotos que se reemplazan en el panel no se borran de Blob. Con pocas obras no importa, pero se pueden limpiar desde Vercel.
