# Galería QR: notas para Claude

Responde siempre en **español**. La persona es asistente de un artista y no es programadora: explica paso a paso, sin jerga.

## Qué es

Sitio para una exposición de pintura. Junto a cada cuadro hay un QR que abre `/obra/XX` con el cuadro en digital, precio, estado e historia. El artista edita todo desde un panel con contraseña.

- **En vivo:** https://galeria-qr-six.vercel.app
- **Repositorio que usa Vercel:** `Mtesta30/galeria-qr` (cuenta personal, rama `main`). Cada push a `main` publica solo.
- `Minex-mtesta/Galeria-QR` es un repositorio viejo de la cuenta de la empresa. **No usarlo.**
- Vercel: proyecto `galeria-qr`, plan Hobby. Variables: `PANEL_CLAVE` (contraseña real, solo en Vercel; nunca escribirla en el código), Upstash Redis (`KV_REST_API_*`) y Vercel Blob (`BLOB_STORE_ID`, `BLOB_READ_WRITE_TOKEN`).

## Tarea pendiente inmediata

Esta carpeta trae cambios que todavía **no están en GitHub**: pinceladas de color, una página de inicio sobre el artista, subida de fotos del lado del servidor y miniaturas. Hay que:

1. Revisar con `git status` que la carpeta sea un clon de `Mtesta30/galeria-qr`.
2. Borrar `app/api/subir-local/` si todavía existe (ya no se usa).
3. Correr `npm install` y `npm run build` y comprobar que compile.
4. Hacer commit y `git push origin main`.
5. Comprobar en https://galeria-qr-six.vercel.app que la portada muestre "Sobre el artista" y las pinceladas.
6. Pedirle a la persona que pruebe a subir una foto desde `/panel`. La subida a Blob en vivo todavía no se ha probado.

Después: cargar la información real del artista y las obras desde el panel. Para generar los QR: `URL_BASE=https://galeria-qr-six.vercel.app npm run qr` (en Windows PowerShell: `$env:URL_BASE="https://galeria-qr-six.vercel.app"; npm run qr`). Los QR quedan en `qr/`.

## Técnica

- Next.js 16 (App Router, JavaScript, sin TypeScript) y React 19.
  - `proxy.js` reemplaza a middleware y protege `/panel`.
  - Los `params` de las rutas son Promises.
- Páginas `force-dynamic`. El estado en vivo se refresca con `router.refresh()` cada 20 s (`useEnVivo` en `components/Estados.js`).
- Idioma ES/EN guardado en localStorage (`galeria-idioma`). Contexto en `components/Idioma.js`, textos en `lib/textos.js`. Todo contenido es bilingüe `{es, en}`.
- Datos en `lib/almacen.js`: Upstash Redis (clave `galeria:v1`, escaneos `escaneos:YYYY-MM-DD` y `escaneos:total`) o JSON local en `data/` cuando se corre en local. Los valores por defecto están en `lib/semilla.js`. `completar()` rellena los campos nuevos y `lib/validar.js` limpia lo que llega del panel.
- Sesión del panel: cookie `panel_sesion` firmada con HMAC usando `PANEL_CLAVE` (`lib/sesion.js`), 30 días. Cada server action de `app/panel/acciones.js` vuelve a revisar la sesión.
- Fotos: `app/api/subir/route.js` recibe FormData y hace `put()` a Vercel Blob (público). Si Blob no está conectado y se corre en local, guarda en `data/subidas`. El navegador achica antes de subir (2400 px, por el límite de 4,5 MB de Vercel) y crea una miniatura de 900 px.
  - Alternativa: poner fotos en `public/obras/` y escribir `/obras/01.jpg` en el panel.
- Pinceladas: `components/Pincelada.js`, SVG con filtros de turbulencia. Las paletas están en `lib/formato.js` (`PALETAS`) y se eligen en el panel ("Exposición y artista"). Se aplican como variables CSS `--p1/--p2/--p3` en `app/layout.js`.
- Estilo: minimalista tipo galería (inspirado en Casas Riegner).
  - Tipografía Mulish, fondo blanco, botones gris pizarra `#5d6770` en mayúsculas.
  - Estados: punto rojo = vendida, círculo = reservada.
  - Todo en `app/globals.css`.
- Pantallas:
  - `/`: portada del artista, exposición actual y obras.
  - `/obra/[id]`: llegada desde el QR.
  - `/obra/[id]/detalle`: precio, estado e historia.
  - `/obra/[id]/pared`: ver la obra en tu pared con la cámara.
  - `/panel`: panel del artista.

## Decisiones de la persona

- No quiere audio en las obras (se quitó).
- No le gustó la primera tipografía; se usa Mulish.
- Quiere color "natural", tipo pinceladas, no solo fondo blanco.
- Quiere usar su cuenta personal (Mtesta30), no la de la empresa.

## Probar en local

```
copy .env.example .env.local
npm install
npm run dev
```

Luego abrir http://localhost:3000. La contraseña de prueba del panel está en `.env.example`.
