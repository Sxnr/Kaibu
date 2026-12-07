import { expect, test } from '@playwright/test'
import { captura, completarInicio, revisarAccesibilidad, sinScrollHorizontal } from './ayudas'

test('alcohol por volumen: elegir la bebida o escribir ml y grados, y sumarlo al día', async ({ page }, info) => {
  await completarInicio(page)
  await page.getByRole('button', { name: 'Empezar' }).click()
  await page.goto('/agregar?comida=cena')
  await sinScrollHorizontal(page)
  await page.getByRole('button', { name: 'Alcohol' }).click()
  const hoja = page.getByRole('dialog', { name: 'Bebida con alcohol' })
  await expect(hoja.getByLabel('Bebida')).toHaveValue('cerveza')
  await expect(hoja.getByText('143 kcal')).toBeVisible()
  await revisarAccesibilidad(page, 'Bebida con alcohol')
  await captura(page, info, '01-alcohol-sin-usar', true)

  await hoja.getByLabel('¿Cuántas?').fill('2')
  await expect(hoja.getByText('286 kcal')).toBeVisible()
  await expect(hoja.getByText(/186 kcal vienen del alcohol \(26,5 g\)/)).toBeVisible()
  await hoja.getByRole('button', { name: 'Agregar a Cena' }).click()
  await expect(page.getByText('Cerveza (lata 350 ml) agregado a Cena · 286 kcal')).toBeVisible()

  // Otra bebida: 330 ml al 6 % con 12 g de azúcar = 109 kcal de alcohol + 48 de azúcar.
  await page.getByRole('button', { name: 'Alcohol' }).click()
  await hoja.getByLabel('Bebida').selectOption('otra')
  await hoja.getByLabel('Ml').fill('330')
  await hoja.getByLabel('Grados (%)').fill('6')
  await hoja.getByLabel('Azúcar (g)').fill('12')
  await expect(hoja.getByText('157 kcal')).toBeVisible()
  await hoja.getByLabel('Grados (%)').press('Enter')
  await expect(page.getByText('Bebida con alcohol (6 %) agregado a Cena · 157 kcal')).toBeVisible()

  await page.goto('/')
  await expect(page.getByText('Cerveza (lata 350 ml)')).toBeVisible()
  await expect(page.getByText(/443/).first()).toBeVisible()
  await captura(page, info, '02-alcohol-en-hoy')
})
