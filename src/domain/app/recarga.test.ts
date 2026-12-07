import { describe, expect, it } from 'vitest'
import { debeRecargar, esErrorDeVersionNueva } from './recarga'

describe('error por versión nueva', () => {
  it('reconoce cuando falta una parte de la app tras una actualización (Chrome, Safari y Firefox)', () => {
    expect(esErrorDeVersionNueva(new TypeError('Failed to fetch dynamically imported module: https://kaibu-nine.vercel.app/assets/Ajustes-dzwPUpBh.js'))).toBe(true)
    expect(esErrorDeVersionNueva(new TypeError('Importing a module script failed.'))).toBe(true)
    expect(esErrorDeVersionNueva(new TypeError('error loading dynamically imported module'))).toBe(true)
    expect(esErrorDeVersionNueva(new Error('Unable to preload CSS for /assets/index.css'))).toBe(true)
  })
  it('no confunde otros errores', () => {
    expect(esErrorDeVersionNueva(new Error('Cannot read properties of undefined'))).toBe(false)
    expect(esErrorDeVersionNueva('texto')).toBe(false)
    expect(esErrorDeVersionNueva(null)).toBe(false)
  })
})

describe('debeRecargar', () => {
  it('recarga si nunca se recargó o si pasaron más de 10 segundos (cada versión nueva)', () => {
    expect(debeRecargar(null, 1_000_000)).toBe(true)
    expect(debeRecargar(1_000_000 - 11_000, 1_000_000)).toBe(true)
  })
  it('no recarga dos veces seguidas: así nunca queda en un ciclo', () => {
    expect(debeRecargar(1_000_000 - 3_000, 1_000_000)).toBe(false)
  })
})
