import './globals.css';
import { ProveedorIdioma } from '@/components/Idioma';
import { leerGaleria } from '@/lib/almacen';
import { PALETAS } from '@/lib/formato';

export async function generateMetadata() {
  const { artista, exposicion } = await leerGaleria();
  return {
    title: `${artista.nombre} · ${exposicion.nombre.es}`,
    description: 'Escanea el QR de cada cuadro para ver la obra, su historia y su precio.',
  };
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
};

export default async function RootLayout({ children }) {
  const { exposicion } = await leerGaleria();
  const [p1, p2, p3] = (PALETAS[exposicion.paleta] ?? PALETAS.tierra).colores;
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Mulish:wght@300;400;600;700&display=swap"
        />
      </head>
      <body>
        <ProveedorIdioma>
          <main className="pantalla" style={{ '--p1': p1, '--p2': p2, '--p3': p3 }}>{children}</main>
        </ProveedorIdioma>
      </body>
    </html>
  );
}
