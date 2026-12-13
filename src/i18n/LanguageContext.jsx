
/* =====================================================
   QA TESTER HUB
   CONTEXTO GLOBAL DE IDIOMAS
   ===================================================== */

// Importamos las herramientas necesarias de React.
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'

// Importamos las traducciones de español e inglés.
import translations from './translations'

// Creamos el contexto que compartirá el idioma
// seleccionado con toda la aplicación.
const LanguageContext = createContext(null)

// Componente encargado de administrar los idiomas.
export function LanguageProvider({ children }) {

  // Inicializamos el idioma seleccionado.
  // Primero buscamos si existe uno guardado en el navegador.
  // Si no existe, utilizamos español como idioma predeterminado.
  const [language, setLanguage] = useState(() => {
    try {
      const savedLanguage = localStorage.getItem(
        'qa-tester-hub-language'
      )

      // Solo aceptamos los idiomas que nuestra aplicación soporta.
      if (savedLanguage === 'es' || savedLanguage === 'en') {
        return savedLanguage
      }

      return 'es'
    } catch (error) {
      // Si el navegador no permite acceder al almacenamiento,
      // utilizamos español para que la aplicación pueda funcionar.
      console.error('Error al recuperar el idioma:', error)
      return 'es'
    }
  })

  // Guardamos el idioma cada vez que el usuario lo cambia.
  useEffect(() => {
    try {
      localStorage.setItem('qa-tester-hub-language', language)
    } catch (error) {
      // Informamos si ocurre un problema al guardar el idioma.
      console.error('Error al guardar el idioma:', error)
    }
  }, [language])

  // Preparamos los datos que estarán disponibles
  // para los componentes de toda la aplicación.
  const value = {
    language,
    setLanguage,
    translations: translations[language],
  }

  // Compartimos el idioma y sus traducciones
  // con todos los componentes hijos.
  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}

// Hook personalizado para acceder al idioma
// desde cualquier componente de React.
export function useLanguage() {
  const context = useContext(LanguageContext)

  // Evitamos utilizar el contexto fuera de su proveedor.
  if (!context) {
    throw new Error(
      'useLanguage debe utilizarse dentro de LanguageProvider'
    )
  }

  return context
}
