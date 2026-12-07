// Pantalla de error de las rutas: si falta una parte de la app por una versión nueva, recarga sola;
// si es otro error, lo explica en simple, lo reporta y ofrece recargar o volver a Hoy.
import { RefreshCw, TriangleAlert } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useRouteError } from 'react-router'
import { Boton } from '@/components/ui/button'
import { esErrorDeVersionNueva } from '@/domain/app/recarga'
import { reportarError } from '@/lib/errores'
import { recargarPorVersionNueva } from '@/lib/recarga'

export function ErrorRuta() {
  const error = useRouteError()
  const versionNueva = esErrorDeVersionNueva(error)
  // Con una versión nueva se intenta recargar al tiro; mientras, se muestra "Actualizando…".
  const [recargando, setRecargando] = useState(versionNueva)

  useEffect(() => {
    if (versionNueva && recargarPorVersionNueva()) return
    setRecargando(false)
    reportarError(error)
  }, [error, versionNueva])

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
      {recargando ? (
        <>
          <RefreshCw className="size-8 text-texto-marca motion-safe:animate-spin" aria-hidden />
          <h1 className="text-3xl">Actualizando Kaibu…</h1>
          <p className="text-texto-secundario">Hay una versión nueva. Tus datos están a salvo.</p>
        </>
      ) : (
        <>
          <TriangleAlert className="size-8 text-alerta" aria-hidden />
          <h1 className="text-3xl">Algo falló</h1>
          <p className="text-texto-secundario">
            {versionNueva ? 'Kaibu se actualizó mientras la tenías abierta.' : 'Tuvimos un problema al abrir esta pantalla.'} Tus datos están a salvo: recarga para seguir.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Boton onClick={() => window.location.reload()}>
              <RefreshCw aria-hidden /> Recargar
            </Boton>
            <Boton asChild variante="contorno">
              <a href="/">Volver a Hoy</a>
            </Boton>
          </div>
        </>
      )}
    </main>
  )
}
