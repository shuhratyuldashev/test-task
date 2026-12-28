import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('source order, pending row and totals are clear', async ({ page }, testInfo) => {
  await expect(page.getByRole('heading', { name: 'Заявка № 853933' })).toBeVisible()
  await expect(page.getByTestId('order-total')).toHaveText(/131\s786\s₽/)
  await expect(page.getByText('Подобрано 9 из 10')).toBeVisible()
  await expect(page.getByText('ООО Учебный покупатель', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Ожидают подбора 1', exact: true }).click()
  await expect(page.getByText('Показано 1 из 10 позиций')).toBeVisible()
  await expect(page.getByText('Цена уточняется').filter({ visible: true })).toBeVisible()
  await expect(
    page.getByText('Подбираем товар', { exact: true }).filter({ visible: true }),
  ).toBeVisible()
  await expect(page.getByTestId('order-total')).toHaveText(/131\s786\s₽/)
  await page.getByRole('button', { name: 'Все 10', exact: true }).click()
  await page.evaluate(async () => {
    await document.fonts.ready
    window.scrollTo({ top: 0, behavior: 'instant' })
  })
  await page.screenshot({
    path: `test-results/${testInfo.project.name}-overview.png`,
    fullPage: true,
  })
  await page.screenshot({ path: `test-results/${testInfo.project.name}-first-screen.png` })
})

test('keyboard users can skip navigation', async ({ page }) => {
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Перейти к содержимому' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
})

test('search finds supplier SKU and resets an empty result', async ({ page }) => {
  const search = page.getByRole('textbox', { name: 'Поиск по названию или артикулу' })
  await search.fill('DEMO-009')
  await expect(page.getByText('Показано 1 из 10 позиций')).toBeVisible()
  await expect(
    page
      .getByText('Клапан обратный канализационный DN110', { exact: true })
      .filter({ visible: true }),
  ).toBeVisible()
  await search.fill('несуществующий товар')
  await expect(page.getByRole('heading', { name: 'Позиции не найдены' })).toBeVisible()
  await page.getByRole('button', { name: 'Сбросить поиск и фильтр' }).click()
  await expect(search).toHaveValue('')
  await expect(page.getByText('Показано 10 из 10 позиций')).toBeVisible()
})

test('all scenarios separate processing, payment and unknown prices', async ({ page }) => {
  const select = page.getByLabel('Демо-сценарий')
  await select.selectOption('received')
  await expect(page.getByTestId('order-total')).toHaveText('Сумма уточняется')
  await expect(page.getByRole('button', { name: 'Счёт пока не сформирован' })).toBeDisabled()
  await expect(page.getByText('Подобрано 0 из 10')).toBeVisible()
  await expect(page.getByText('Не оплачено', { exact: true })).toBeVisible()
  await select.selectOption('ready')
  await expect(page.getByRole('heading', { name: 'Предложение готово' })).toBeVisible()
  await expect(page.getByText('Не оплачено', { exact: true })).toBeVisible()
  await expect(page.getByText('Сумма частичной поставки')).toBeVisible()
  await select.selectOption('shipping')
  await expect(page.getByRole('heading', { name: 'Готовим к отгрузке' })).toBeVisible()
  await expect(page.getByText('Оплачено · демо')).toBeVisible()
  await expect(page.getByTestId('order-total')).toHaveText(/131\s786\s₽/)
  await expect(page.getByRole('button', { name: 'Ожидают подбора 1' })).toBeVisible()
})

test('invoice download is byte-identical to the supplied PDF', async ({ page }) => {
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Скачать счёт PDF' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('invoice-demo.pdf')
  const file = await readFile((await download.path())!)
  const source = await readFile('materials/invoice-demo.pdf')
  expect(file.subarray(0, 5).toString()).toBe('%PDF-')
  expect(file.equals(source)).toBe(true)
})

test('help works with keyboard and returns focus', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'Помощь с заявкой' }).filter({ visible: true })
  await trigger.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Всё о вашей заявке' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(trigger).toBeFocused()
})

test('all scenarios fit narrow and wide screens without horizontal overflow', async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const scenario of ['received', 'matching', 'ready', 'shipping']) {
      await page.getByLabel('Демо-сценарий').selectOption(scenario)
      const dimensions = await page.evaluate(() => ({
        content: document.documentElement.scrollWidth,
        viewport: window.innerWidth,
      }))
      expect(dimensions.content, `${scenario}, width ${width}`).toBeLessThanOrEqual(
        dimensions.viewport,
      )
    }
  }
})
