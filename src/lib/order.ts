import sourceOrder from '../../materials/order.json'

export interface OrderItem {
  id: number
  clientName: string
  supplierName: string | null
  supplierSku: string | null
  quantity: number
  unit: string
  unitPriceKopecks: number | null
  lineTotalKopecks: number | null
  shippingEta: string | null
  status: 'matched' | 'pending'
}

export interface Order {
  number: string
  paymentStatus: 'unpaid' | 'paid'
  processedCount: number
  totalCount: number
  currency: string
  totalKopecks: number
  payer: {
    name: string
    inn: string
    kpp: string
    address: string
    email: string
    isFictional: boolean
    note: string
  }
  invoice: {
    number: string
    filename: string
    url: string
    isTraining: boolean
    note: string
  }
  items: OrderItem[]
  processingNote: string
}

export type ScenarioId = 'received' | 'matching' | 'ready' | 'shipping'

export interface OrderScenario {
  id: ScenarioId
  title: string
  description: string
  nextAction: string
  stageIndex: 0 | 1 | 2 | 3
  paymentStatus: Order['paymentStatus']
  items: OrderItem[]
  invoiceAvailable: boolean
  partial: boolean
}

// Keep the supplied learning dataset intact; scenarios operate on copies.
export const order = sourceOrder as Order

export function formatMoney(kopecks: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: kopecks % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(kopecks / 100)
}

export function getOrderTotals(items: OrderItem[]) {
  const pricedItems = items.filter((item) => item.lineTotalKopecks !== null)
  return {
    totalKopecks: pricedItems.reduce((total, item) => total + item.lineTotalKopecks!, 0),
    processedCount: items.filter((item) => item.status === 'matched').length,
    totalCount: items.length,
    pendingCount: items.filter((item) => item.status === 'pending').length,
    pricedCount: pricedItems.length,
  }
}

export function getScenario(id: ScenarioId): OrderScenario {
  const items = order.items.map((item) => ({ ...item }))

  switch (id) {
    case 'received':
      return {
        id,
        title: 'Заявка получена',
        description:
          'Мы получили все 10 позиций. Менеджер проверит заявку и начнёт подбор товаров у поставщиков.',
        nextAction: 'От вас пока ничего не требуется. Сообщим, когда появятся предложения.',
        stageIndex: 0,
        paymentStatus: 'unpaid',
        items: items.map((item) => ({
          ...item,
          supplierName: null,
          supplierSku: null,
          unitPriceKopecks: null,
          lineTotalKopecks: null,
          shippingEta: null,
          status: 'pending',
        })),
        invoiceAvailable: false,
        partial: false,
      }
    case 'matching':
      return {
        id,
        title: 'Подбираем товары',
        description:
          'Подобрали 9 из 10 позиций. Для тройника DN160/110 ещё ищем предложение поставщика.',
        nextAction: 'Проверьте подобранные товары. Итог уточним после подбора оставшейся позиции.',
        stageIndex: 1,
        paymentStatus: 'unpaid',
        items,
        invoiceAvailable: true,
        partial: false,
      }
    case 'ready':
      return {
        id,
        title: 'Предложение готово',
        description:
          'В этом сценарии согласована частичная поставка: счёт подготовлен на 9 подобранных позиций. Десятая остаётся в подборе и в счёт не входит.',
        nextAction: 'Скачайте учебный счёт на 9 позиций. Реальная оплата в прототипе не требуется.',
        stageIndex: 2,
        paymentStatus: 'unpaid',
        items,
        invoiceAvailable: true,
        partial: true,
      }
    case 'shipping':
      return {
        id,
        title: 'Готовим к отгрузке',
        description:
          'В этом сценарии оплата 9 согласованных позиций подтверждена. Готовим частичную поставку; десятая позиция по-прежнему ожидает подбора.',
        nextAction:
          'Отгрузка — через 2–3 или 5–7 рабочих дней после подтверждённой оплаты, в зависимости от позиции. Точную дату сообщит менеджер.',
        stageIndex: 3,
        paymentStatus: 'paid',
        items,
        invoiceAvailable: true,
        partial: true,
      }
  }
}
