import { expect, test, type Page } from '@playwright/test'
import { captura, completarInicio, revisarAccesibilidad } from './ayudas'

async function escanear(page: Page, codigo: string) {
  await page.getByRole('button', { name: 'Escanear' }).click()
  await page.getByLabel('O escribe el código').fill(codigo)
  await page.getByRole('button', { name: 'Buscar código' }).click()
}

test.describe('Kaibu · corregir productos y editar mis aportes', () => {
  test('un código de 12 dígitos encuentra el mismo producto que el de 13', async ({ page }) => {
    await completarInicio(page)
    await page.goto('/agregar')
    // Real Mayo de Kraft está en el catálogo como 0021000026968; el envase de EE. UU. trae 021000026968.
    await escanear(page, '021000026968')
    await expect(page.getByRole('dialog', { name: 'REAL MAYO' })).toBeVisible()
  })

  test('corregir un producto con datos malos, que mi corrección mande y editar mi aporte', async ({ page }, info) => {
    await completarInicio(page)
    await page.goto('/agregar')
    await escanear(page, '7802575004437')
    const ficha = page.getByRole('dialog', { name: 'Spaghetti 5' })
    await expect(ficha).toBeVisible()
    await captura(page, info, '01-ficha-con-corregir', true)
    await ficha.getByRole('link', { name: '¿No coincide con tu etiqueta? Corrígelo' }).click()

    await expect(page.getByRole('heading', { name: 'Corregir producto' })).toBeVisible()
    await expect(page.getByLabel('Código de barras (opcional)')).toHaveValue('7802575004437')
    await expect(page.getByLabel('Nombre del producto')).toHaveValue('Spaghetti 5')
    await page.getByLabel('Energía (kcal)').fill('352')
    await page.getByLabel('Proteínas (g)').fill('12')
    await page.getByLabel('Hidratos de carbono (g)').fill('72')
    await page.getByLabel('Grasas totales (g)').fill('1,5')
    await revisarAccesibilidad(page, 'Corregir producto')
    await captura(page, info, '02-corregir-producto')
    await page.getByRole('button', { name: 'Guardar corrección' }).click()
    await expect(page.getByText('Tu corrección de Spaghetti 5 ya se usa para ti')).toBeVisible()

    // Al escanear de nuevo, manda mi corrección (y puedo editarla).
    await escanear(page, '7802575004437')
    const mia = page.getByRole('dialog', { name: 'Spaghetti 5' })
    await expect(mia.getByText('352 kcal por 100 g')).toBeVisible()
    await mia.getByRole('link', { name: 'Editar mi aporte' }).click()
    await expect(page.getByRole('heading', { name: 'Editar mi aporte' })).toBeVisible()
    await expect(page.getByLabel('Energía (kcal)')).toHaveValue('352')
    await page.getByLabel('Energía (kcal)').fill('350')
    await expect(page.getByRole('button', { name: 'Guardar cambios' })).toBeVisible()
    // Enter envía el formulario (el aviso anterior puede tapar el botón unos segundos).
    await page.getByLabel('Energía (kcal)').press('Enter')
    await expect(page.getByText('Guardaste los cambios de Spaghetti 5')).toBeVisible()
    await escanear(page, '7802575004437')
    await expect(page.getByRole('dialog', { name: 'Spaghetti 5' }).getByText('350 kcal por 100 g')).toBeVisible()
    await captura(page, info, '03-mi-correccion', true)
  })
})
