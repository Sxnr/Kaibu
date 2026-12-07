import { expect, test } from '@playwright/test'
import { captura, completarInicio, revisarAccesibilidad } from './ayudas'

// Simula una pestaña con la versión anterior: la parte "Ajustes" ya no existe en el servidor.
// Sin service worker: si no, sirve el archivo desde su copia y la simulación no ocurre.
test.use({ serviceWorkers: 'block' })

test('si falta una parte de la app por una versión nueva, recarga sola y abre la pantalla', async ({ page }) => {
  await completarInicio(page)
  await page.getByRole('button', { name: 'Empezar' }).click()
  let fallos = 0
  await page.route('**/assets/Ajustes-*.js', (ruta) => {
    if (fallos++ === 0) return ruta.fulfill({ status: 404, body: '' })
    return ruta.fallback()
  })
  await page.goto('/mas')
  await page.getByRole('link', { name: /^Ajustes/ }).first().click()
  // Recarga sola y la segunda vez sí carga: nunca se ve la pantalla técnica.
  await expect(page.getByRole('heading', { name: 'Ajustes' })).toBeVisible()
  await expect(page.getByText('Unexpected Application Error')).toHaveCount(0)
  expect(fallos).toBe(2)
})

test('si sigue fallando, muestra un error en simple con "Recargar" (sin quedar en un ciclo)', async ({ page }, info) => {
  await completarInicio(page)
  await page.getByRole('button', { name: 'Empezar' }).click()
  await page.route('**/assets/Ajustes-*.js', (ruta) => ruta.fulfill({ status: 404, body: '' }))
  await page.goto('/ajustes')
  // Recarga una vez; como vuelve a fallar al tiro, ya no recarga más y explica qué pasó.
  await expect(page.getByRole('heading', { name: 'Algo falló' })).toBeVisible({ timeout: 15_000 })
  await expect(page.getByText('Kaibu se actualizó mientras la tenías abierta')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Recargar' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Volver a Hoy' })).toHaveAttribute('href', '/')
  await revisarAccesibilidad(page, 'Pantalla de error')
  await captura(page, info, '01-error-version')
})
