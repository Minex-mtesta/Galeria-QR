// Genera un QR por cada obra, listo para imprimir en la cartela.
// Toma la lista de obras de la web publicada, así siempre coincide con el panel.
// Uso:  URL_BASE=https://tu-sitio.vercel.app npm run qr
// Los archivos quedan en la carpeta /qr (PNG para imprimir y SVG para diseño).
import fs from 'node:fs/promises';
import QRCode from 'qrcode';

const base = (process.env.URL_BASE || 'http://localhost:3000').replace(/\/$/, '');
if (!process.env.URL_BASE) {
  console.warn('Aviso: no definiste URL_BASE; se usa localhost (los QR solo sirven para probar).');
}

let obras;
try {
  obras = await (await fetch(`${base}/api/obras`)).json();
} catch {
  console.error(`No pude leer las obras de ${base}. ¿Está la web abierta (npm run dev) o publicada?`);
  process.exit(1);
}

await fs.mkdir('qr', { recursive: true });
const opciones = { errorCorrectionLevel: 'H', margin: 2, color: { dark: '#222222', light: '#ffffff' } };
for (const obra of obras) {
  const url = `${base}/obra/${obra.id}`;
  await QRCode.toFile(`qr/obra-${obra.id}.png`, url, { ...opciones, width: 1200 });
  await fs.writeFile(`qr/obra-${obra.id}.svg`, await QRCode.toString(url, { ...opciones, type: 'svg' }));
  console.log(`obra ${obra.id} (${obra.titulo}) → ${url}`);
}
