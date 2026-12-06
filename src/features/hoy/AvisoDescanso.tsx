// Descanso de dieta: tras 12 semanas bajando, sugerir 1–2 semanas a mantenimiento. Se muestra una vez por fase.
import { BatteryCharging, X } from 'lucide-react'
import { toast } from 'sonner'
import { Boton } from '@/components/ui/button'
import type { Evento, Perfil } from '@/data/db'
import { debeSugerirDescanso } from '@/domain/calc/ajustes'
import { formatoNumero } from '@/domain/format/formato'
import { clavesDe, deshacerEvento, registrarEvento } from '@/features/plan/eventos'

interface Props {
  userId: string
  perfil: Perfil
  eventos: Evento[]
  hoy: string
  mantenimiento: number
}

export function AvisoDescanso({ userId, perfil, eventos, hoy, mantenimiento }: Props) {
  if (!perfil.objetivo || !debeSugerirDescanso(perfil.objetivo, perfil.faseInicio, hoy)) return null
  const clave = `descanso_dieta:${perfil.faseInicio}`
  if (clavesDe(eventos, 'aviso_seguridad').has(clave)) return null

  const entendido = async () => {
    const evento = await registrarEvento(userId, 'aviso_seguridad', clave, null, hoy)
    toast('Aviso cerrado', { action: { label: 'Deshacer', onClick: () => void deshacerEvento(evento) } })
  }

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-borde bg-superficie p-4" role="note" aria-label="Sugerencia de descanso">
      <BatteryCharging className="mt-0.5 size-5 shrink-0 text-texto-marca" aria-hidden />
      <p className="flex-1 text-sm">
        <strong>Llevas 12 semanas bajando de peso.</strong> Si notas poca energía o que dejaste de avanzar, haz 1 a 2 semanas comiendo a tu
        mantenimiento (cerca de {formatoNumero(mantenimiento)} kcal) y luego retoma. Ayuda a recuperar energía y a sostener lo que lograste.
      </p>
      <Boton tamano="icono" variante="fantasma" onClick={() => void entendido()} aria-label="Entendido, cerrar la sugerencia" className="-m-2">
        <X aria-hidden />
      </Boton>
    </div>
  )
}
