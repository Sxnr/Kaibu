// Aportar un producto a la comunidad copiando su tabla nutricional (columna "100 g").
// Queda disponible al tiro para todas las personas que usan Kaibu, y otras lo confirman con la etiqueta.
import { ArrowLeft, HeartHandshake } from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { useUsuario } from '@/app/useSesion'
import { ComoSeUsa } from '@/components/ComoSeUsa'
import { Boton } from '@/components/ui/button'
import { Campo, Entrada } from '@/components/ui/campo'
import { Tarjeta } from '@/components/ui/tarjeta'
import { PantallaCargando } from '@/components/ui/esqueleto'
import { db, nuevoId, type Aporte } from '@/data/db'
import { borrar, guardar } from '@/data/escritura'
import { limpiarCodigo, validarAporte, type DatosAporte, type ErroresAporte } from '@/domain/alimentos/comunidad'
import { parseDecimal } from '@/domain/format/formato'
import { vibrar } from '@/lib/utils'

type Textos = Record<'codigo' | 'nombre' | 'marca' | 'porcionNombre' | 'porcionG' | 'kcal' | 'proteina' | 'carbos' | 'grasas', string>

const NUTRIENTES = [
  { campo: 'kcal', etiqueta: 'Energía (kcal)' },
  { campo: 'proteina', etiqueta: 'Proteínas (g)' },
  { campo: 'carbos', etiqueta: 'Hidratos de carbono (g)' },
  { campo: 'grasas', etiqueta: 'Grasas totales (g)' },
] as const

const texto = (n: number | null | undefined) => (n === null || n === undefined ? '' : String(n).replace('.', ','))

/** Aportar un producto nuevo, corregir uno con datos malos ("?corrige=1") o editar mi aporte ("?id="). */
export default function Aportar() {
  const userId = useUsuario()
  const [params] = useSearchParams()
  const id = params.get('id')
  // Solo se puede editar un aporte propio: si no es mío (o no existe), se aporta uno nuevo.
  const existente = useLiveQuery(async () => (id ? ((await db.aportes.get(id)) ?? null) : null), [id])
  if (existente === undefined) return <PantallaCargando />
  const mio = existente && existente.userId === userId && !existente.deletedAt ? existente : null
  return <FormularioAporte key={mio?.id ?? 'nuevo'} userId={userId} existente={mio} />
}

function FormularioAporte({ userId, existente }: { userId: string; existente: Aporte | null }) {
  const navegar = useNavigate()
  const [params] = useSearchParams()
  const corrige = params.get('corrige') === '1' && !existente
  const [t, setT] = useState<Textos>({
    codigo: limpiarCodigo(existente?.codigo ?? params.get('codigo') ?? ''),
    nombre: existente?.nombre ?? params.get('nombre') ?? '',
    marca: existente?.marca ?? params.get('marca') ?? '',
    porcionNombre: existente?.porcionNombre ?? '',
    porcionG: texto(existente?.porcionG),
    kcal: texto(existente?.kcal),
    proteina: texto(existente?.proteina),
    carbos: texto(existente?.carbos),
    grasas: texto(existente?.grasas),
  })
  const [errores, setErrores] = useState<ErroresAporte>({})
  const volver = () => (params.get('volver') === 'agregar' ? navegar('/agregar') : navegar(-1))
  // Al corregir un campo se quita su aviso (y el de calorías, que depende de los macros).
  const cambiar = (campo: keyof Textos) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setT((x) => ({ ...x, [campo]: e.target.value }))
    const afecta = new Set<string>([campo, ...(['kcal', 'proteina', 'carbos', 'grasas'].includes(campo) ? ['kcal', 'grasas'] : [])])
    setErrores((x) => Object.fromEntries(Object.entries(x).filter(([k]) => !afecta.has(k))) as ErroresAporte)
  }

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    const numero = (v: string) => parseDecimal(v) ?? NaN
    const datos: DatosAporte = {
      codigo: limpiarCodigo(t.codigo),
      nombre: t.nombre.trim(),
      marca: t.marca.trim(),
      kcal: numero(t.kcal),
      proteina: numero(t.proteina),
      carbos: numero(t.carbos),
      grasas: numero(t.grasas),
      porcionNombre: t.porcionNombre.trim(),
      porcionG: t.porcionG.trim() ? numero(t.porcionG) : null,
    }
    const e2 = validarAporte(datos)
    setErrores(e2)
    if (Object.keys(e2).length > 0) return
    const ahora = new Date().toISOString()
    const aporte = await guardar('aportes', {
      ...existente,
      id: existente?.id ?? nuevoId(),
      userId,
      codigo: datos.codigo || null,
      nombre: datos.nombre,
      marca: datos.marca || null,
      kcal: datos.kcal,
      proteina: datos.proteina,
      carbos: datos.carbos,
      grasas: datos.grasas,
      porcionNombre: datos.porcionNombre || null,
      porcionG: datos.porcionG,
      // Los conteos y el estado los recalcula el servidor (al cambiar los valores, vuelven a cero).
      confirmaciones: existente?.confirmaciones ?? 0,
      reportes: existente?.reportes ?? 0,
      estado: existente?.estado ?? ('nuevo' as const),
      createdAt: existente?.createdAt ?? ahora,
      updatedAt: '',
      deletedAt: null,
    })
    vibrar()
    if (existente)
      toast(`Guardaste los cambios de ${datos.nombre}`, {
        action: { label: 'Deshacer', onClick: () => void guardar('aportes', existente) },
      })
    else
      toast(corrige ? `¡Gracias! Tu corrección de ${datos.nombre} ya se usa para ti` : `¡Gracias! ${datos.nombre} ya está disponible para todos`, {
        action: { label: 'Deshacer', onClick: () => void borrar('aportes', aporte) },
      })
    navegar(`/agregar?q=${encodeURIComponent(datos.nombre)}`, { replace: true })
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <header className="flex items-center gap-2">
        <Boton variante="fantasma" tamano="icono" onClick={volver} aria-label="Volver">
          <ArrowLeft aria-hidden />
        </Boton>
        <div className="min-w-0 flex-1">
          <h1 className="text-4xl sm:text-5xl">{existente ? 'Editar mi aporte' : corrige ? 'Corregir producto' : 'Aportar producto'}</h1>
          <p className="text-sm text-texto-secundario">Para todas las personas que usan Kaibu</p>
        </div>
        <ComoSeUsa guia="aportar" className="self-start" />
      </header>

      <Tarjeta className="flex gap-3">
        <HeartHandshake className="size-6 shrink-0 text-texto-marca" aria-hidden />
        <p className="text-sm">
          {existente ? (
            <>
              Corrige lo que haga falta. Si cambias los valores, las confirmaciones vuelven a cero: otras personas los revisan de nuevo con su etiqueta.
            </>
          ) : corrige ? (
            <>
              Copia la <strong>tabla nutricional</strong> de tu envase, de la columna <strong>"100 g"</strong>. Tu corrección se usa para ti al tiro y, cuando 2 personas la
              confirmen con su etiqueta, reemplaza los datos para todos.
            </>
          ) : (
            <>
              Copia la <strong>tabla nutricional</strong> del envase, de la columna <strong>"100 g"</strong>. Otras personas lo confirman con su etiqueta y, con 2 confirmaciones,
              queda verificado.
            </>
          )}
        </p>
      </Tarjeta>

      <form onSubmit={(e) => void enviar(e)} noValidate className="flex flex-col gap-4">
        <Campo etiqueta="Nombre del producto" error={errores.nombre}>
          {(a) => <Entrada value={t.nombre} onChange={cambiar('nombre')} placeholder="Ej. Spaghetti 5" {...a} />}
        </Campo>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Marca (opcional)" error={errores.marca}>
            {(a) => <Entrada value={t.marca} onChange={cambiar('marca')} placeholder="Ej. Lucchetti" {...a} />}
          </Campo>
          <Campo etiqueta="Código de barras (opcional)" error={errores.codigo} ayuda="Los números bajo las barras.">
            {(a) => <Entrada inputMode="numeric" value={t.codigo} onChange={cambiar('codigo')} className="num" {...a} />}
          </Campo>
        </div>

        <fieldset className="flex flex-col gap-3 rounded-2xl border border-borde p-4">
          <legend className="px-1 text-sm font-semibold">Por 100 g (o 100 ml)</legend>
          <div className="grid grid-cols-2 gap-3">
            {NUTRIENTES.map(({ campo, etiqueta }) => (
              <Campo key={campo} etiqueta={etiqueta} error={errores[campo]}>
                {(a) => <Entrada inputMode="decimal" value={t[campo]} onChange={cambiar(campo)} className="num text-xl" {...a} />}
              </Campo>
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3 rounded-2xl border border-borde p-4">
          <legend className="px-1 text-sm font-semibold">Porción (opcional)</legend>
          <div className="grid grid-cols-2 gap-3">
            <Campo etiqueta="Nombre" error={errores.porcionNombre}>
              {(a) => <Entrada value={t.porcionNombre} onChange={cambiar('porcionNombre')} placeholder="Ej. 1 plato" {...a} />}
            </Campo>
            <Campo etiqueta="Gramos" error={errores.porcionG}>
              {(a) => <Entrada inputMode="decimal" value={t.porcionG} onChange={cambiar('porcionG')} placeholder="Ej. 80" className="num" {...a} />}
            </Campo>
          </div>
        </fieldset>

        <Boton type="submit" ancho="completo">
          {existente ? 'Guardar cambios' : corrige ? 'Guardar corrección' : 'Aportar a la comunidad'}
        </Boton>
      </form>
    </div>
  )
}
