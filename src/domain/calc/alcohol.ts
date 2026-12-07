// Bebidas alcohólicas por volumen: el alcohol aporta 7 kcal por gramo y no es proteína, carbo ni grasa.
// Gramos de alcohol = ml × grados / 100 × 0,789 (densidad del etanol). Valores de referencia aproximados.

const DENSIDAD_ALCOHOL = 0.789
const KCAL_G_ALCOHOL = 7
const KCAL_G_CARBO = 4

export interface Componente {
  ml: number
  /** Grados de alcohol (% vol.). */
  grados: number
  /** Azúcar o carbohidratos por cada 100 ml. */
  carbos100ml: number
}

export interface Bebida {
  id: string
  nombre: string
  componentes: Componente[]
}

const COLA: Componente = { ml: 200, grados: 0, carbos100ml: 10.6 }
const COLA_ZERO: Componente = { ml: 200, grados: 0, carbos100ml: 0 }

export const BEBIDAS: Bebida[] = [
  { id: 'cerveza', nombre: 'Cerveza (lata 350 ml)', componentes: [{ ml: 350, grados: 4.8, carbos100ml: 3.6 }] },
  { id: 'cerveza-artesanal', nombre: 'Cerveza artesanal (330 ml)', componentes: [{ ml: 330, grados: 6, carbos100ml: 4 }] },
  { id: 'cerveza-sin-alcohol', nombre: 'Cerveza sin alcohol (350 ml)', componentes: [{ ml: 350, grados: 0, carbos100ml: 5 }] },
  { id: 'vino-tinto', nombre: 'Vino tinto (copa 150 ml)', componentes: [{ ml: 150, grados: 13.5, carbos100ml: 2.7 }] },
  { id: 'vino-blanco', nombre: 'Vino blanco (copa 150 ml)', componentes: [{ ml: 150, grados: 12.5, carbos100ml: 2.6 }] },
  { id: 'espumante', nombre: 'Espumante (copa 150 ml)', componentes: [{ ml: 150, grados: 12, carbos100ml: 1.5 }] },
  { id: 'piscola', nombre: 'Piscola (60 ml + bebida)', componentes: [{ ml: 60, grados: 35, carbos100ml: 0 }, COLA] },
  { id: 'piscola-zero', nombre: 'Piscola con bebida zero', componentes: [{ ml: 60, grados: 35, carbos100ml: 0 }, COLA_ZERO] },
  { id: 'pisco-sour', nombre: 'Pisco sour (copa)', componentes: [{ ml: 60, grados: 35, carbos100ml: 0 }, { ml: 30, grados: 0, carbos100ml: 60 }] },
  { id: 'fernet', nombre: 'Fernet con bebida', componentes: [{ ml: 60, grados: 39, carbos100ml: 10 }, COLA] },
  { id: 'destilado-bebida', nombre: 'Ron o vodka con bebida', componentes: [{ ml: 60, grados: 40, carbos100ml: 0 }, COLA] },
  { id: 'destilado', nombre: 'Trago al seco (45 ml)', componentes: [{ ml: 45, grados: 40, carbos100ml: 0 }] },
  {
    id: 'terremoto',
    nombre: 'Terremoto (vaso)',
    componentes: [
      { ml: 300, grados: 12, carbos100ml: 3 },
      { ml: 100, grados: 0, carbos100ml: 23 },
      { ml: 15, grados: 0, carbos100ml: 70 },
    ],
  },
]

export interface NutrientesBebida {
  kcal: number
  alcoholG: number
  kcalAlcohol: number
  carbos: number
}

const r1 = (n: number) => Math.round(n * 10) / 10

export function nutrientesBebida(componentes: readonly Componente[], cantidad: number): NutrientesBebida {
  const alcohol = componentes.reduce((s, c) => s + ((c.ml * c.grados) / 100) * DENSIDAD_ALCOHOL, 0) * cantidad
  const carbos = componentes.reduce((s, c) => s + (c.ml * c.carbos100ml) / 100, 0) * cantidad
  return {
    kcal: Math.round(alcohol * KCAL_G_ALCOHOL + carbos * KCAL_G_CARBO),
    alcoholG: r1(alcohol),
    kcalAlcohol: Math.round(alcohol * KCAL_G_ALCOHOL),
    carbos: r1(carbos),
  }
}

export interface BebidaPropia {
  ml: number
  grados: number
  azucarG: number
}

export type ErroresBebida = Partial<Record<keyof BebidaPropia, string>>

/** "Otra bebida": volumen, grados y azúcar total (de la etiqueta). */
export function validarBebidaPropia(b: BebidaPropia): ErroresBebida {
  const e: ErroresBebida = {}
  if (!Number.isFinite(b.ml) || b.ml < 1 || b.ml > 3000) e.ml = 'Entre 1 y 3.000 ml'
  if (!Number.isFinite(b.grados) || b.grados < 0 || b.grados > 96) e.grados = 'Entre 0 y 96 %'
  if (!Number.isFinite(b.azucarG) || b.azucarG < 0 || b.azucarG > 500) e.azucarG = 'Entre 0 y 500 g'
  return e
}

/** "Otra bebida" como componente (el azúcar total se reparte por 100 ml). */
export function componentePropio(b: BebidaPropia): Componente {
  return { ml: b.ml, grados: b.grados, carbos100ml: b.ml > 0 ? (b.azucarG * 100) / b.ml : 0 }
}
