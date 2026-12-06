import { CalendarClock, Search, UtensilsCrossed } from 'lucide-react'
import { m } from 'motion/react'
import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { useSesion, useUsuario } from '@/app/useSesion'
import { ComoSeUsa } from '@/components/ComoSeUsa'
import { EstadoVacio } from '@/components/EstadoVacio'
import { IconoKaibu } from '@/components/Logo'
import { Racha } from '@/components/Racha'
import { Boton } from '@/components/ui/button'
import { Entrada } from '@/components/ui/campo'
import { PantallaCargando } from '@/components/ui/esqueleto'
import { Tarjeta } from '@/components/ui/tarjeta'
import { useDia, useEventos, usePesos, useRegistrosRango } from '@/data/consultas'
import type { RegistroComida } from '@/data/db'
import { avisosSeguridad, metaAlcanzada, type AvisoSeguridad as TipoAviso } from '@/domain/calc/ajustes'
import { sumarNutrientes } from '@/domain/calc/dia'
import { promedioMovil7, ritmoReal } from '@/domain/calc/peso'
import { fechaLarga, hoyISO, sumarDias } from '@/domain/format/formato'
import { FECHA_MAX_DIAS, fechaElegida } from '@/domain/plan/calendario'
import { usePlan } from '@/features/plan/usePlan'
import { RegistrarPeso } from '@/features/peso/RegistrarPeso'
import { AvisoDescargaApp } from './AvisoDescargaApp'
import { AvisoLegal } from './AvisoLegal'
import { CalendarioMes } from './CalendarioMes'
import { Tutorial } from './Tutorial'
import { tutorialVisto } from './tutorialEstado'
import { AvisoDescanso } from './AvisoDescanso'
import { AvisoSeguridad } from './AvisoSeguridad'
import { EditarRegistro } from './EditarRegistro'
import { NotaDia } from './NotaDia'
import { estadosPorFecha, rachaActual, resumenPorComida } from './resumenDia'
import { useInformarRacha } from '@/features/comunidad/useInformarRacha'
import { debeInvitarEnHoy } from '@/domain/comunidad/descubrir'
import { useDescubrirComunidad } from '@/features/comunidad/descubrirEstado'
import { INVITACION_DISCORD } from '@/features/comunidad/discord'
import { InvitacionComunidad } from '@/features/comunidad/InvitacionComunidad'
import { SuplementosHoy } from '@/features/seguimiento/SuplementosHoy'
import { TarjetaAgua } from './TarjetaAgua'
import { TarjetaAjusteSemanal } from './TarjetaAjusteSemanal'
import { TarjetaComida } from './TarjetaComida'
import { TarjetaKcal } from './TarjetaKcal'
import { TarjetaPeso } from './TarjetaPeso'
import { TerminarDia } from './TerminarDia'
import { TiraSemana } from './TiraSemana'

const aparecer = {
  oculto: { opacity: 0, y: 12 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.3 } }),
}

const sexoValido = (s: 'hombre' | 'mujer' | null): s is 'hombre' | 'mujer' => s !== null

export default function Hoy() {
  const userId = useUsuario()
  const { perfil } = useSesion()
  const navegar = useNavigate()
  const [params, setParams] = useSearchParams()
  const hoy = hoyISO()
  const fecha = fechaElegida(params.get('fecha'), hoy)
  const futuro = fecha > hoy
  const [calendario, setCalendario] = useState(false)
  const [pesoAbierto, setPesoAbierto] = useState(false)
  const [edicion, setEdicion] = useState<{ registro: RegistroComida | null; abierta: boolean }>({ registro: null, abierta: false })
  const [busqueda, setBusqueda] = useState('')
  // Tutorial la primera vez en este dispositivo, o cuando se pide desde Más/Ajustes ("?tutorial=1").
  const [verTutorial, setVerTutorial] = useState(() => !tutorialVisto() || params.get('tutorial') === '1')
  const cerrarTutorial = () => {
    setVerTutorial(false)
    if (params.has('tutorial')) setParams({}, { replace: true })
  }

  // Un año hacia atrás (racha e historial) y las semanas que se pueden planificar.
  const registros = useRegistrosRango(userId, sumarDias(hoy, -366), sumarDias(hoy, FECHA_MAX_DIAS))
  const pesos = usePesos(userId)
  const eventos = useEventos(userId)
  const dia = useDia(userId, fecha)
  const { plan, pesoKg } = usePlan(perfil, pesos, eventos)

  const delDia = useMemo(() => (registros ?? []).filter((r) => r.fecha === fecha).sort((a, b) => a.createdAt.localeCompare(b.createdAt)), [registros, fecha])
  const estados = useMemo(() => (plan && registros ? estadosPorFecha(registros, plan.kcal) : {}), [registros, plan])
  const racha = useMemo(() => (plan && registros ? rachaActual(registros, plan.kcal, hoy) : 0), [registros, plan, hoy])
  useInformarRacha(Boolean(plan && registros), hoy, racha)
  const descubrir = useDescubrirComunidad()
  const diasConRegistro = useMemo(() => new Set((registros ?? []).filter((r) => r.fecha <= hoy).map((r) => r.fecha)).size, [registros, hoy])
  const planificados = useMemo(() => new Set((registros ?? []).filter((r) => r.fecha > hoy).map((r) => r.fecha)), [registros, hoy])

  if (!perfil || !registros || !pesos || !plan || !eventos || !pesoKg || dia === undefined) return <PantallaCargando />

  const total = sumarNutrientes(delDia)
  const comidas = resumenPorComida(delDia, perfil.comidas)
  const metaPorComida = new Map(plan.comidas.map((c) => [c.id, c.kcal]))
  const registrosPeso = pesos.map((p) => ({ fecha: p.fecha, kg: p.kg }))
  const promedio = promedioMovil7(registrosPeso).at(-1)?.promedio ?? null
  const objetivo = perfil.objetivo!
  const kgAvanzados =
    promedio && perfil.pesoInicial && objetivo !== 'mantener' ? Math.max(0, objetivo === 'perder' ? perfil.pesoInicial - promedio : promedio - perfil.pesoInicial) : 0
  const llego = !!(promedio && perfil.pesoMeta && metaAlcanzada(objetivo, promedio, perfil.pesoMeta))
  // Avisos del plan y, si el ritmo real supera 1 % del peso por semana, también ese.
  const ritmo = ritmoReal(registrosPeso, hoy)
  const avisos: TipoAviso[] = [
    ...new Set([...plan.avisos, ...(ritmo !== null && sexoValido(perfil.sexo) ? avisosSeguridad({ sexo: perfil.sexo, kcalObjetivo: plan.kcal, ritmoKgSemana: Math.abs(ritmo), pesoKg }) : []).filter((a) => a === 'ritmo_alto')]),
  ]
  const elegirFecha = (f: string) => setParams(f === hoy ? {} : { fecha: f }, { replace: true })
  const buscar = (e: FormEvent) => {
    e.preventDefault()
    navegar(`/agregar?fecha=${fecha}${busqueda.trim() ? `&q=${encodeURIComponent(busqueda.trim())}` : ''}`)
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <IconoKaibu className="size-9 lg:hidden" />
          <div>
            <p className="hidden text-sm text-texto-secundario first-letter:uppercase lg:block">{fechaLarga(fecha)}</p>
            <h1 className="text-4xl sm:text-5xl">{fecha === hoy ? 'Hoy' : fechaLarga(fecha).split(' ')[0]}</h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ComoSeUsa guia="hoy" />
          <Racha dias={racha} />
          <form onSubmit={buscar} className="hidden items-center gap-2 lg:flex" role="search">
            <label htmlFor="buscar-hoy" className="sr-only">
              Buscar un alimento para agregar
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-texto-secundario" aria-hidden />
              <Entrada id="buscar-hoy" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Escribe: marraqueta, huevo, palta…" className="min-h-11 w-80 pl-9 text-sm" />
            </div>
            <Boton type="submit" tamano="sm">
              Agregar
            </Boton>
          </form>
        </div>
      </header>
      <p className="-mt-3 text-sm text-texto-secundario first-letter:uppercase lg:hidden">{fechaLarga(fecha)}</p>

      <TiraSemana fecha={fecha} hoy={hoy} estados={estados} planificados={planificados} alElegir={elegirFecha} alAbrirCalendario={() => setCalendario(true)} />
      <CalendarioMes
        abierta={calendario}
        alCambiar={setCalendario}
        fecha={fecha}
        hoy={hoy}
        estados={estados}
        planificados={planificados}
        alElegir={(f) => {
          setCalendario(false)
          elegirFecha(f)
        }}
      />
      {futuro && (
        <Tarjeta className="flex flex-col gap-3 sm:flex-row sm:items-center" role="note">
          <CalendarClock className="size-6 shrink-0 text-texto-marca" aria-hidden />
          <p className="flex-1 text-sm">
            <strong>Día planificado.</strong> Lo que anotes aquí se suma solo cuando llegue el día. Si cambias de idea, tócalo para cambiarlo o borrarlo.
          </p>
          <Boton asChild variante="contorno" tamano="sm">
            <Link to="/planificar">Meal prep y compras</Link>
          </Boton>
        </Tarjeta>
      )}

      <AvisoLegal userId={userId} />
      {fecha === hoy && !verTutorial && <AvisoDescargaApp hoy={hoy} />}
      {verTutorial && <Tutorial alCerrar={cerrarTutorial} />}
      <AvisoSeguridad userId={userId} perfil={perfil} avisos={avisos} eventos={eventos} hoy={hoy} />
      {fecha === hoy && <AvisoDescanso userId={userId} perfil={perfil} eventos={eventos} hoy={hoy} mantenimiento={plan.mantenimiento} />}
      {fecha === hoy && (
        <TarjetaAjusteSemanal userId={userId} perfil={perfil} pesos={pesos} eventos={eventos} pesoKg={pesoKg} kcalActual={plan.kcal} hoy={hoy} />
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <m.div className={futuro ? 'lg:col-span-3' : 'lg:col-span-2'} variants={aparecer} initial="oculto" animate="visible" custom={0}>
          <TarjetaKcal plan={plan} total={total} planificado={futuro} />
        </m.div>
        {!futuro && (
          <m.div variants={aparecer} initial="oculto" animate="visible" custom={1}>
            <TarjetaPeso pesos={pesos} fecha={fecha} pesoMeta={perfil.objetivo !== 'mantener' ? perfil.pesoMeta : null} alRegistrar={() => setPesoAbierto(true)} />
          </m.div>
        )}

        <m.div className="lg:col-span-3" variants={aparecer} initial="oculto" animate="visible" custom={2}>
          <Tarjeta>
            <h2 className="font-semibold">Comidas</h2>
            {delDia.length === 0 && (
              <EstadoVacio
                compacto
                className="mt-3"
                icono={UtensilsCrossed}
                titulo={futuro ? 'Nada planificado todavía' : fecha === hoy ? 'Tu día está en blanco' : 'Sin registros este día'}
                texto={
                  futuro
                    ? 'Toca + en una comida para planificarla, o reparte una preparación de meal prep en varios días desde Planificar.'
                    : 'Toca + en una comida para registrar lo primero. Después tendrás tus recientes y favoritos a un toque.'
                }
              />
            )}
            <ul className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {comidas.map((c) => (
                <TarjetaComida key={c.id} comida={c} fecha={fecha} metaKcal={metaPorComida.get(c.id)} alEditar={(r) => setEdicion({ registro: r, abierta: true })} />
              ))}
            </ul>
          </Tarjeta>
        </m.div>

        {!futuro && (
          <>
            <m.div variants={aparecer} initial="oculto" animate="visible" custom={3}>
              <TarjetaAgua userId={userId} fecha={fecha} dia={dia} metaMl={plan.aguaMl} vasoMl={perfil.vasoMl} />
            </m.div>
            <m.div className="lg:col-span-2" variants={aparecer} initial="oculto" animate="visible" custom={4}>
              <NotaDia userId={userId} fecha={fecha} dia={dia} />
            </m.div>
            {fecha === hoy && (
              <SuplementosHoy userId={userId} fecha={fecha} comidas={perfil.comidas.map((c) => c.id)} className="lg:col-span-3" />
            )}
          </>
        )}

        {fecha === hoy && delDia.length > 0 && (
          <div className="lg:col-span-3">
            <TerminarDia
              userId={userId}
              hoy={hoy}
              eventos={eventos}
              kcal={total.kcal}
              rango={plan.rango}
              cumplido={estados[hoy] === 'cumplido'}
              racha={racha}
              kgAvanzados={kgAvanzados}
              metaAlcanzada={llego}
              faseInicio={perfil.faseInicio}
            />
          </div>
        )}
      </div>

      {fecha === hoy &&
        debeInvitarEnHoy({ estado: descubrir, hoy, diasConRegistro, tutorialVisto: !verTutorial && tutorialVisto(), hayInvitacion: Boolean(INVITACION_DISCORD) }) && (
          <InvitacionComunidad hoy={hoy} />
        )}

      <RegistrarPeso abierta={pesoAbierto} alCambiar={setPesoAbierto} userId={userId} existente={pesos.find((p) => p.fecha === fecha)} fechaInicial={fecha} />
      <EditarRegistro registro={edicion.registro} abierta={edicion.abierta} comidas={perfil.comidas} alCerrar={() => setEdicion((e) => ({ ...e, abierta: false }))} />
    </div>
  )
}
