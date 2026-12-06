import { expect, test, type Page } from '@playwright/test'
import { captura, completarInicio, revisarAccesibilidad } from './ayudas'

/** Mueve el inicio de la fase a hace N días, directo en la base del dispositivo (modo local). */
async function inicioFaseHace(page: Page, dias: number) {
  await page.evaluate(async (d) => {
    const fecha = new Date(Date.now() - d * 86_400_000)
    const iso = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`
    const abrir = indexedDB.open('kaibu')
    const db: IDBDatabase = await new Promise((ok, mal) => {
      abrir.onsuccess = () => ok(abrir.result)
      abrir.onerror = () => mal(abrir.error)
    })
    const tx = db.transaction('perfiles', 'readwrite')
    const tabla = tx.objectStore('perfiles')
    const perfil = await new Promise<Record<string, unknown>>((ok) => {
      const r = tabla.get('local')
      r.onsuccess = () => ok(r.result as Record<string, unknown>)
    })
    tabla.put({ ...perfil, faseInicio: iso })
    await new Promise((ok) => (tx.oncomplete = ok))
    db.close()
  }, dias)
}

test('descanso de dieta: tras 12 semanas bajando se sugiere una vez y se puede cerrar', async ({ page }, info) => {
  await completarInicio(page)
  await page.getByRole('button', { name: 'Empezar' }).click()
  // Recién empezando: no aparece.
  await expect(page.getByText('Kcal restantes')).toBeVisible()
  await expect(page.getByRole('note', { name: 'Sugerencia de descanso' })).toHaveCount(0)

  await inicioFaseHace(page, 13 * 7)
  await page.reload()
  const aviso = page.getByRole('note', { name: 'Sugerencia de descanso' })
  await expect(aviso).toContainText('Llevas 12 semanas bajando de peso')
  await expect(aviso).toContainText(/mantenimiento \(cerca de [\d.]+ kcal\)/)
  await revisarAccesibilidad(page, 'Hoy con sugerencia de descanso')
  await captura(page, info, '01-descanso-dieta')

  await aviso.getByRole('button', { name: 'Entendido, cerrar la sugerencia' }).click()
  await expect(aviso).toHaveCount(0)
  await page.reload()
  await expect(page.getByText('Kcal restantes')).toBeVisible()
  await expect(page.getByRole('note', { name: 'Sugerencia de descanso' })).toHaveCount(0)
})
