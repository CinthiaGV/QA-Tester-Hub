
/* =====================================================
   QA TESTER HUB
   PUNTO DE ENTRADA DE LA APLICACIÓN
   ===================================================== */

// Importamos las herramientas principales de React.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Importamos los estilos generales.
import './index.css'

// Importamos el componente principal de la aplicación.
import App from './App.jsx'

// Importamos el proveedor que administrará los idiomas.
import { LanguageProvider } from './i18n/LanguageContext.jsx'

// Renderizamos la aplicación dentro del elemento root.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Compartimos el idioma seleccionado con toda la aplicación. */}
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </StrictMode>,
)
