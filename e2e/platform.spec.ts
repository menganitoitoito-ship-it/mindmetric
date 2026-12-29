import { expect, test } from '@playwright/test'

test('la PWA carga manifiesto, service worker y puede abrirse sin conexión', async ({ page, context }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/Mindmetric/)
  const manifestHref = await page.locator('link[rel="manifest"]').getAttribute('href')
  expect(manifestHref).toBeTruthy()
  const manifest = await page.evaluate(async (href) => await (await fetch(href!)).json(), manifestHref)
  expect(manifest.name).toContain('Mindmetric')
  expect(manifest.icons.some((icon: { sizes: string }) => icon.sizes === '192x192')).toBe(true)
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, { timeout: 15_000 })
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Tu mente, en perspectiva.' })).toBeVisible()
  await context.setOffline(false)
})

test('guarda y permite retomar una sesión', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Comenzar evaluación/ }).click()
  await expect(page.getByText('01').first()).toBeVisible()
  await page.getByRole('button', { name: /Salir y guardar/ }).click()
  await expect(page.getByText('Hay una sesión pendiente')).toBeVisible()
  await page.getByRole('button', { name: /Continuar sesión/ }).click()
  await expect(page.getByRole('button', { name: /Salir y guardar/ })).toBeVisible()
  await expect(page.locator('.question-text')).toBeVisible()
})

test('completa una prueba individual, persiste resultados y explica respuestas', async ({ page }) => {
  await page.goto('/')
  await page.locator('.domain-card').filter({ hasText: 'Comprensión verbal' }).click()
  await expect(page.locator('.question-text')).toBeVisible()
  for (let answer = 0; answer < 10; answer++) {
    await page.locator('.answer-option').first().click()
  }
  await expect(page.getByRole('heading', { name: 'Tu perfil en perspectiva.' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Revisa tus respuestas' })).toBeVisible()
  const storedSessions = await page.evaluate(() => JSON.parse(localStorage.getItem('mindmetric.sessions.v1') || '[]'))
  expect(storedSessions).toHaveLength(1)
  await page.locator('.review-item').first().locator('summary').click()
  await expect(page.locator('.review-item[open] .review-answer')).toBeVisible()
})

test('aplica la preferencia del modo oscuro', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Activar modo oscuro' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('en móvil abre la navegación y mantiene el contenido dentro del viewport', async ({ page }) => {
  await page.goto('/')
  test.skip((await page.evaluate(() => window.innerWidth)) > 760, 'Solo aplica al proyecto móvil')
  await expect(page.getByRole('button', { name: 'Abrir navegación' })).toBeVisible()
  await page.getByRole('button', { name: 'Abrir navegación' }).click()
  await page.getByRole('button', { name: 'Explorar pruebas' }).click()
  await expect(page.getByRole('heading', { name: 'Pruebas a tu medida.' })).toBeVisible()
  const widths = await page.evaluate(() => ({ viewport: window.innerWidth, document: document.documentElement.scrollWidth }))
  expect(widths.document).toBeLessThanOrEqual(widths.viewport)
})

test('la evaluación completa muestra las nueve áreas y termina con un índice', async ({ page }) => {
  const pageErrors: string[] = []
  page.on('pageerror', (error) => pageErrors.push(error.message))
  await page.goto('/')
  await page.getByRole('button', { name: /Comenzar evaluación/ }).click()
  for (let answer = 0; answer < 90; answer++) {
    await page.locator('.answer-option').first().click()
  }
  await expect(page.getByRole('heading', { name: 'Tu perfil en perspectiva.' })).toBeVisible()
  await expect(page.getByText(/Estimación de CI simulada:/)).toBeVisible()
  await expect(page.locator('.bar-row')).toHaveCount(9)
  expect(pageErrors).toEqual([])
})

test('la prueba se puede iniciar y responder con teclado, con foco visible y progreso anunciado', async ({ page }) => {
  await page.goto('/')
  const start = page.getByRole('button', { name: /Comenzar evaluación/ })
  await start.focus()
  await expect(start).toBeFocused()
  expect(await start.evaluate((element) => getComputedStyle(element).outlineStyle)).not.toBe('none')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('progressbar', { name: 'Progreso de la evaluación' })).toHaveAttribute('aria-valuenow', '0')
  const answer = page.locator('.answer-option').first()
  await answer.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('progressbar', { name: 'Progreso de la evaluación' })).toHaveAttribute('aria-valuenow', '1')
})

test('compara una sesión con la anterior al repetir una prueba', async ({ page }) => {
  await page.goto('/')
  test.skip((await page.evaluate(() => window.innerWidth)) <= 760, 'Este flujo usa la navegación lateral de escritorio')
  const completeVerbal = async () => {
    await page.locator('.domain-card').filter({ hasText: 'Comprensión verbal' }).click()
    for (let answer = 0; answer < 10; answer++) await page.locator('.answer-option').first().click()
  }
  await completeVerbal()
  await expect(page.getByRole('heading', { name: 'Tu perfil en perspectiva.' })).toBeVisible()
  await page.getByRole('button', { name: 'Resumen', exact: true }).click()
  await completeVerbal()
  await expect(page.getByRole('heading', { name: 'Respecto a la sesión anterior' })).toBeVisible()
  await expect(page.locator('.comparison-row')).toHaveCount(1)
})
