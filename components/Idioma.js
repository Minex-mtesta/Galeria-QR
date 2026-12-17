'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { textos } from '@/lib/textos';

const CLAVE = 'galeria-idioma';
const IdiomaContexto = createContext({ lang: 'es', setLang: () => {} });

// Guarda el idioma en el navegador, así se mantiene al pasar de una
// pantalla a otra y también si la persona escanea otro QR después.
export function ProveedorIdioma({ children }) {
  const [lang, setLangState] = useState('es');

  useEffect(() => {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado === 'es' || guardado === 'en') {
      setLangState(guardado);
    } else if (!navigator.language?.toLowerCase().startsWith('es')) {
      setLangState('en');
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((nuevo) => {
    setLangState(nuevo);
    localStorage.setItem(CLAVE, nuevo);
  }, []);

  return <IdiomaContexto.Provider value={{ lang, setLang }}>{children}</IdiomaContexto.Provider>;
}

export function useIdioma() {
  const { lang, setLang } = useContext(IdiomaContexto);
  return { lang, setLang, t: textos[lang] };
}
