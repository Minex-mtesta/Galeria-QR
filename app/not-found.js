import Link from 'next/link';

export default function NoEncontrada() {
  return (
    <div style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h1 className="titulo">No encontramos esta obra</h1>
      <p className="meta">We couldn’t find this artwork.</p>
      <Link className="boton primario" href="/">Ver la exposición · See the exhibition</Link>
    </div>
  );
}
