import { describe, expect, it } from 'vitest'
import { BEBIDAS, nutrientesBebida, validarBebidaPropia } from './alcohol'

const bebida = (id: string) => BEBIDAS.find((b) => b.id === id)!

describe('calorías de bebidas alcohólicas (por volumen)', () => {
  it('alcohol: ml × grados × 0,789 g/ml, a 7 kcal por gramo, más el azúcar a 4 kcal', () => {
    // Lata de cerveza 350 ml al 4,8 %: 13,3 g de alcohol (93 kcal) + 12,6 g de carbos (50 kcal).
    expect(nutrientesBebida(bebida('cerveza').componentes, 1)).toEqual({ kcal: 143, alcoholG: 13.3, kcalAlcohol: 93, carbos: 12.6 })
  })
  it('copa de vino tinto y un trago al seco', () => {
    expect(nutrientesBebida(bebida('vino-tinto').componentes, 1).kcal).toBe(128)
    expect(nutrientesBebida(bebida('destilado').componentes, 1).kcal).toBe(99)
  })
  it('una piscola suma el pisco y el azúcar de la bebida; light solo el pisco', () => {
    expect(nutrientesBebida(bebida('piscola').componentes, 1)).toEqual({ kcal: 201, alcoholG: 16.6, kcalAlcohol: 116, carbos: 21.2 })
    expect(nutrientesBebida(bebida('piscola-zero').componentes, 1).kcal).toBe(116)
  })
  it('la cantidad multiplica todo', () => {
    expect(nutrientesBebida(bebida('cerveza').componentes, 2).kcal).toBe(286)
    expect(nutrientesBebida(bebida('cerveza').componentes, 0.5).kcal).toBe(72)
  })
  it('todas las bebidas tienen nombre corto (cabe en el registro) y valores razonables', () => {
    for (const b of BEBIDAS) {
      expect(b.nombre.length).toBeLessThanOrEqual(40)
      const n = nutrientesBebida(b.componentes, 1)
      expect(n.kcal).toBeGreaterThan(0)
      expect(n.kcal).toBeLessThan(600)
    }
  })
})

describe('otra bebida', () => {
  it('valida ml, grados y azúcar', () => {
    expect(validarBebidaPropia({ ml: 0, grados: 120, azucarG: -1 })).toEqual({ ml: 'Entre 1 y 3.000 ml', grados: 'Entre 0 y 96 %', azucarG: 'Entre 0 y 500 g' })
    expect(validarBebidaPropia({ ml: 330, grados: 6, azucarG: 12 })).toEqual({})
  })
})
