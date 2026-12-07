// Recarga automática cuando una pestaña abierta quedó con la versión anterior de la app.
import { debeRecargar } from '@/domain/app/recarga'

const CLAVE = 'kaibu:ultima-recarga'

/** Recarga la página si no se recargó hace poco. Devuelve false si no lo hizo (para mostrar el error). */
export function recargarPorVersionNueva(): boolean {
  try {
    const ultima = Number(sessionStorage.getItem(CLAVE)) || null
    if (!debeRecargar(ultima, Date.now())) return false
    sessionStorage.setItem(CLAVE, String(Date.now()))
  } catch {
    return false
  }
  window.location.reload()
  return true
}
