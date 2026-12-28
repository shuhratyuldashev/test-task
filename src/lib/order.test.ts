import { describe, expect, it } from 'vitest'
import sourceOrder from '../../materials/order.json'
import { formatMoney, getOrderTotals, getScenario, order } from './order'

describe('учебная заявка', () => {
  it('сохраняет все значения исходного файла', () => {
    expect(order).toEqual(sourceOrder)
  })

  it('суммирует девять оценённых позиций в копейках', () => {
    expect(getOrderTotals(order.items)).toEqual({
      totalKopecks: 13_178_600,
      processedCount: 9,
      totalCount: 10,
      pendingCount: 1,
      pricedCount: 9,
    })
    expect(order.totalKopecks).toBe(getOrderTotals(order.items).totalKopecks)
    for (const item of order.items.filter((item) => item.status === 'matched')) {
      expect(item.lineTotalKopecks).toBe(item.quantity * item.unitPriceKopecks!)
    }
  })

  it('не превращает отсутствующее предложение в бесплатный товар', () => {
    const pending = order.items.find((item) => item.id === 10)!
    expect(pending.quantity).toBe(4)
    expect(pending.status).toBe('pending')
    expect(pending.supplierName).toBeNull()
    expect(pending.unitPriceKopecks).toBeNull()
    expect(pending.lineTotalKopecks).toBeNull()
    expect(pending.shippingEta).toBeNull()
  })

  it('показывает рубли и сохраняет ненулевые копейки', () => {
    const normalize = (value: string) => value.replace(/\s/g, ' ')
    expect(normalize(formatMoney(13_178_600))).toBe('131 786 ₽')
    expect(normalize(formatMoney(12_345))).toBe('123,45 ₽')
    expect(normalize(formatMoney(0))).toBe('0 ₽')
  })
})

describe('демонстрационные сценарии', () => {
  it('начинает с десяти неоценённых строк без счёта', () => {
    const scenario = getScenario('received')
    expect(scenario.stageIndex).toBe(0)
    expect(scenario.invoiceAvailable).toBe(false)
    expect(getOrderTotals(scenario.items)).toMatchObject({
      totalKopecks: 0,
      pricedCount: 0,
      pendingCount: 10,
    })
    expect(
      scenario.items.every(
        (item) =>
          item.supplierName === null && item.shippingEta === null && item.unitPriceKopecks === null,
      ),
    ).toBe(true)
    expect(scenario.items.map(({ clientName, quantity }) => ({ clientName, quantity }))).toEqual(
      order.items.map(({ clientName, quantity }) => ({ clientName, quantity })),
    )
  })

  it('на этапе подбора точно отражает исходную заявку', () => {
    const scenario = getScenario('matching')
    expect(scenario.items).toEqual(order.items)
    expect(scenario.stageIndex).toBe(1)
    expect(scenario.paymentStatus).toBe(order.paymentStatus)
  })

  it.each(['ready', 'shipping'] as const)('оставляет десятую строку ожидающей в %s', (id) => {
    const scenario = getScenario(id)
    expect(scenario.partial).toBe(true)
    expect(scenario.invoiceAvailable).toBe(true)
    expect(scenario.items).toEqual(order.items)
    expect(getOrderTotals(scenario.items).pricedCount).toBe(9)
  })

  it('отделяет оплату от подбора и подготовки отгрузки', () => {
    expect(getScenario('ready').title).toBe('Предложение готово')
    expect(getScenario('ready').paymentStatus).toBe('unpaid')
    expect(getScenario('ready').stageIndex).toBe(2)
    expect(getScenario('shipping').paymentStatus).toBe('paid')
    expect(getScenario('shipping').stageIndex).toBe(3)
    expect(getScenario('shipping').nextAction).toContain('после подтверждённой оплаты')
  })

  it('не изменяет исходные данные при переключении сценариев', () => {
    const received = getScenario('received')
    received.items[0].clientName = 'Изменено'
    expect(getScenario('matching').items).toEqual(sourceOrder.items)
    expect(order).toEqual(sourceOrder)
  })
})
