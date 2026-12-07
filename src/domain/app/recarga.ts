// Tras publicar una versión nueva, una pestaña abierta con la anterior puede pedir partes que ya no existen.
// Se reconoce ese error y se recarga sola, sin entrar nunca en un ciclo.

const MENSAJES_VERSION_NUEVA = [
  /Failed to fetch dynamically imported module/i, // Chrome
  /Importing a module script failed/i, // Safari
  /error loading dynamically imported module/i, // Firefox
  /Unable to preload CSS/i, // Vite
]

export function esErrorDeVersionNueva(error: unknown): boolean {
  const mensaje = error instanceof Error ? error.message : ''
  return MENSAJES_VERSION_NUEVA.some((r) => r.test(mensaje))
}

/** Espera mínima entre recargas automáticas: si vuelve a fallar enseguida, se muestra la pantalla de error. */
export const ESPERA_ENTRE_RECARGAS_MS = 10_000

export function debeRecargar(ultimaRecarga: number | null, ahora: number): boolean {
  return ultimaRecarga === null || ahora - ultimaRecarga > ESPERA_ENTRE_RECARGAS_MS
}
