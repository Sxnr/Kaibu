// Bebidas alcohólicas por volumen: se elige la bebida (o "otra") y cuántas; las kcal del alcohol (7 por gramo)
// se suman al día aunque no sean proteína, carbos ni grasa.
import { Wine } from 'lucide-react'
import { useState } from 'react'
import { Boton } from '@/components/ui/button'
import { Campo, Entrada } from '@/components/ui/campo'
import { Hoja } from '@/components/ui/hoja'
import { Selector } from '@/components/ui/selector'
import { BEBIDAS, componentePropio, nutrientesBebida, validarBebidaPropia, type ErroresBebida } from '@/domain/calc/alcohol'
import { formatoNumero, parseDecimal } from '@/domain/format/formato'

const OTRA = 'otra'

export interface BebidaAnotada {
  nombre: string
  unidad: string
  kcal: number
  carbos: number
  kcalAlcohol: number
}

interface Props {
  abierta: boolean
  alCambiar: (v: boolean) => void
  nombreComida: string
  alGuardar: (b: BebidaAnotada) => void
}

export function AgregarAlcohol({ abierta, alCambiar, nombreComida, alGuardar }: Props) {
  const [id, setId] = useState(BEBIDAS[0]!.id)
  const [cantidadTexto, setCantidadTexto] = useState('1')
  const [propia, setPropia] = useState({ ml: '', grados: '', azucar: '' })
  const [errores, setErrores] = useState<ErroresBebida & { cantidad?: string }>({})

  const esOtra = id === OTRA
  const cantidad = parseDecimal(cantidadTexto) ?? NaN
  const datosPropios = { ml: parseDecimal(propia.ml) ?? NaN, grados: parseDecimal(propia.grados) ?? NaN, azucarG: propia.azucar.trim() ? (parseDecimal(propia.azucar) ?? NaN) : 0 }
  const bebida = BEBIDAS.find((b) => b.id === id)
  const componentes = esOtra ? [componentePropio(datosPropios)] : (bebida?.componentes ?? [])
  const valido = esOtra ? Object.keys(validarBebidaPropia(datosPropios)).length === 0 : Number.isFinite(cantidad) && cantidad > 0 && cantidad <= 20
  const n = valido ? nutrientesBebida(componentes, esOtra ? 1 : cantidad) : null

  const guardar = (e: React.FormEvent) => {
    e.preventDefault()
    const e2: ErroresBebida & { cantidad?: string } = esOtra ? validarBebidaPropia(datosPropios) : {}
    if (!esOtra && !(cantidad > 0 && cantidad <= 20)) e2.cantidad = 'Entre 0,5 y 20'
    setErrores(e2)
    if (Object.keys(e2).length > 0 || !n || n.kcal <= 0) return
    alGuardar({
      nombre: esOtra ? `Bebida con alcohol (${formatoNumero(datosPropios.grados, datosPropios.grados % 1 ? 1 : 0)} %)` : bebida!.nombre,
      unidad: esOtra ? `${formatoNumero(datosPropios.ml)} ml` : `${formatoNumero(cantidad, cantidad % 1 ? 1 : 0)} ${cantidad === 1 ? 'unidad' : 'unidades'}`,
      kcal: n.kcal,
      carbos: n.carbos,
      kcalAlcohol: n.kcalAlcohol,
    })
    setCantidadTexto('1')
    setPropia({ ml: '', grados: '', azucar: '' })
  }

  return (
    <Hoja abierta={abierta} alCambiar={alCambiar} titulo="Bebida con alcohol" descripcion={`Se agrega a ${nombreComida}.`}>
      <form onSubmit={guardar} noValidate className="flex flex-col gap-4">
        <Campo etiqueta="Bebida">
          {(a) => (
            <Selector value={id} onChange={(e) => setId(e.target.value)} {...a}>
              {BEBIDAS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nombre}
                </option>
              ))}
              <option value={OTRA}>Otra bebida (escribo ml y grados)</option>
            </Selector>
          )}
        </Campo>
        {esOtra ? (
          <div className="grid grid-cols-3 gap-3">
            <Campo etiqueta="Ml" error={errores.ml}>
              {(a) => <Entrada inputMode="decimal" value={propia.ml} onChange={(e) => setPropia((p) => ({ ...p, ml: e.target.value }))} placeholder="330" className="num" {...a} />}
            </Campo>
            <Campo etiqueta="Grados (%)" error={errores.grados}>
              {(a) => <Entrada inputMode="decimal" value={propia.grados} onChange={(e) => setPropia((p) => ({ ...p, grados: e.target.value }))} placeholder="5" className="num" {...a} />}
            </Campo>
            <Campo etiqueta="Azúcar (g)" error={errores.azucarG} ayuda="Opcional">
              {(a) => <Entrada inputMode="decimal" value={propia.azucar} onChange={(e) => setPropia((p) => ({ ...p, azucar: e.target.value }))} placeholder="0" className="num" {...a} />}
            </Campo>
          </div>
        ) : (
          <Campo etiqueta="¿Cuántas?" error={errores.cantidad}>
            {(a) => <Entrada inputMode="decimal" value={cantidadTexto} onChange={(e) => setCantidadTexto(e.target.value)} className="num w-28 text-xl" {...a} />}
          </Campo>
        )}
        <div className="flex gap-3 rounded-2xl bg-superficie-elevada p-4" aria-live="polite">
          <Wine className="size-6 shrink-0 text-texto-marca" aria-hidden />
          {n ? (
            <p className="text-sm">
              <span className="num block text-2xl font-bold">{formatoNumero(n.kcal)} kcal</span>
              {formatoNumero(n.kcalAlcohol)} kcal vienen del alcohol ({formatoNumero(n.alcoholG, 1)} g)
              {n.carbos > 0 && ` y ${formatoNumero(n.carbos, 1)} g de carbos`}.
            </p>
          ) : (
            <p className="text-sm text-texto-secundario">Completa los datos para ver las kcal.</p>
          )}
        </div>
        <p className="text-xs text-texto-secundario">El alcohol no es proteína, carbo ni grasa: sus kcal suman a tu día, pero no a los macros.</p>
        <Boton type="submit" ancho="completo">
          Agregar a {nombreComida}
        </Boton>
      </form>
    </Hoja>
  )
}
