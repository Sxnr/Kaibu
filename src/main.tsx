import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Tipografías auto-alojadas (solo el subconjunto latino: cubre el español completo)
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/barlow-condensed/latin-800.css'
import './styles/index.css'
import { iniciarTema } from './app/tema'
import { iniciarRegistroErrores } from './lib/errores'
import App from './App'
import { recargarPorVersionNueva } from './lib/recarga'

iniciarTema()
iniciarRegistroErrores()

// Tras una actualización, una pestaña que quedó abierta puede pedir partes de la versión anterior que ya
// no existen: se recarga sola (como máximo una vez cada 10 segundos, para no quedar en un ciclo).
window.addEventListener('vite:preloadError', (e) => {
  if (recargarPorVersionNueva()) e.preventDefault()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
