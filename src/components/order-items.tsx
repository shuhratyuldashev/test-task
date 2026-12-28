import { useId, useMemo, useState } from 'react'
import { ArrowDownRight, Check, Clock3, PackageSearch, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatMoney, type OrderItem } from '@/lib/order'

type Filter = 'all' | 'matched' | 'pending'

function ProductName({ item }: { item: OrderItem }) {
  return (
    <div className="min-w-0">
      <p className="break-words text-xs leading-relaxed text-slate-500">
        <span className="text-slate-500">В заявке: </span>
        {item.clientName}
      </p>
      <div className="mt-2 flex items-start gap-2">
        <ArrowDownRight className="mt-0.5 size-3.5 shrink-0 text-slate-300" aria-hidden="true" />
        <div className="min-w-0">
          <p
            className={`break-words text-sm font-medium leading-relaxed ${item.supplierName ? 'text-slate-800' : 'text-amber-800'}`}
          >
            {item.supplierName || 'Подбираем товар'}
          </p>
          {item.supplierSku ? (
            <p className="mt-1 text-[11px] tracking-wide text-slate-500">
              Артикул: {item.supplierSku}
            </p>
          ) : (
            <p className="mt-1 text-xs font-normal leading-relaxed text-slate-500">
              Предложение появится после подбора
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

function Shipping({ item }: { item: OrderItem }) {
  return (
    <div className="flex items-start gap-1.5 text-xs leading-relaxed text-slate-500">
      <Clock3 className="mt-0.5 size-3 shrink-0 text-slate-500" aria-hidden="true" />
      <span>{item.shippingEta || 'Срок уточняется'}</span>
    </div>
  )
}

function Price({ value }: { value: number | null }) {
  return (
    <span className="whitespace-nowrap tabular-nums">
      {value == null ? '—' : formatMoney(value)}
    </span>
  )
}

export function OrderItems({ items }: { items: OrderItem[] }) {
  const searchId = useId()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const matchedCount = items.filter((item) => item.status === 'matched').length
  const pendingCount = items.length - matchedCount
  const visibleItems = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('ru')
    return items.filter(
      (item) =>
        (filter === 'all' || item.status === filter) &&
        [item.clientName, item.supplierName, item.supplierSku].some((value) =>
          value?.toLocaleLowerCase('ru').includes(normalizedQuery),
        ),
    )
  }, [items, filter, query])
  const filters: { value: Filter; label: string; count: number }[] = [
    { value: 'all', label: 'Все', count: items.length },
    { value: 'matched', label: 'Подобраны', count: matchedCount },
    { value: 'pending', label: 'Ожидают подбора', count: pendingCount },
  ]

  function resetFilters() {
    setQuery('')
    setFilter('all')
  }

  return (
    <section
      aria-labelledby="order-items-title"
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
    >
      <div className="p-5 pb-0 sm:p-6 sm:pb-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2
              id="order-items-title"
              className="text-lg font-semibold tracking-tight text-slate-900"
            >
              Состав заявки
            </h2>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium tabular-nums text-slate-500">
              {items.length}
            </span>
          </div>
          <span className="flex items-center gap-1.5 text-xs text-slate-500">
            <Check className="size-3.5 text-[#087f70]" aria-hidden="true" />
            Подобрано {matchedCount} из {items.length}
          </span>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
          Ваши позиции и подобранные товары поставщиков
        </p>
        <div className="mt-5 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap gap-1" role="group" aria-label="Фильтр позиций">
            {filters.map(({ value, label, count }) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className={`min-h-9 rounded-lg px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087f70] ${filter === value ? 'bg-[#eaf5f1] text-[#087f70]' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}
              >
                {label}{' '}
                <span
                  className={`ml-1.5 tabular-nums ${filter === value ? 'text-[#087f70]/70' : 'text-slate-500'}`}
                >
                  {count}
                </span>
              </button>
            ))}
          </div>
          <div className="relative w-full xl:w-64">
            <label htmlFor={searchId} className="sr-only">
              Поиск по названию или артикулу
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
            <Input
              id={searchId}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Название или артикул"
              className="h-10 rounded-lg border-slate-200 bg-white pl-9 pr-9 text-xs shadow-none"
            />
            {query && (
              <button
                type="button"
                aria-label="Очистить поиск"
                onClick={() => setQuery('')}
                className="absolute right-1 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-[#087f70]"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
      <p className="sr-only" role="status">
        Показано позиций: {visibleItems.length}
      </p>
      {visibleItems.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-14 text-center">
          <div className="mb-4 rounded-full bg-slate-50 p-4">
            <PackageSearch className="size-7 text-slate-500" aria-hidden="true" />
          </div>
          <h3 className="text-sm font-semibold text-slate-800">
            {items.length === 0 ? 'В заявке пока нет позиций' : 'Позиции не найдены'}
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
            {items.length === 0
              ? 'Товары появятся здесь после добавления в заявку.'
              : 'Попробуйте другое название или артикул, либо измените фильтр.'}
          </p>
          {items.length > 0 && (
            <Button variant="outline" onClick={resetFilters} className="mt-5">
              Сбросить поиск и фильтр
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="mt-5 hidden lg:block">
            <table className="w-full table-fixed text-left">
              <caption className="sr-only">
                Товары в заявке: исходные названия, предложения поставщиков, количество, цены и
                сроки отгрузки
              </caption>
              <colgroup>
                <col className="w-[44%]" />
                <col className="w-[10%]" />
                <col className="w-[14%]" />
                <col className="w-[14%]" />
                <col className="w-[18%]" />
              </colgroup>
              <thead className="border-y border-slate-100 bg-slate-50/80 text-[11px] font-medium text-slate-500">
                <tr>
                  <th scope="col" className="px-6 py-3 font-medium">
                    Наименование
                  </th>
                  <th scope="col" className="px-2 py-3 font-medium">
                    Кол-во
                  </th>
                  <th scope="col" className="px-2 py-3 text-right font-medium">
                    Цена / ед.
                  </th>
                  <th scope="col" className="px-2 py-3 text-right font-medium">
                    Сумма
                  </th>
                  <th scope="col" className="py-3 pl-5 pr-6 font-medium">
                    Отгрузка
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleItems.map((item) => (
                  <tr
                    key={item.id}
                    className={
                      item.status === 'pending' ? 'bg-amber-50/40' : 'hover:bg-slate-50/40'
                    }
                  >
                    <td className="px-6 py-5 align-top">
                      <div className="flex gap-3">
                        <span className="pt-0.5 text-[11px] tabular-nums text-slate-500">
                          {String(items.indexOf(item) + 1).padStart(2, '0')}
                        </span>
                        <ProductName item={item} />
                      </div>
                    </td>
                    <td className="px-2 py-5 align-top text-sm tabular-nums text-slate-700">
                      {item.quantity} <span className="text-xs text-slate-500">{item.unit}</span>
                    </td>
                    <td className="px-2 py-5 text-right align-top text-sm text-slate-700">
                      <Price value={item.unitPriceKopecks} />
                      {item.unitPriceKopecks == null && (
                        <p className="mt-1 text-[11px] text-slate-500">Цена уточняется</p>
                      )}
                    </td>
                    <td className="px-2 py-5 text-right align-top text-sm font-semibold text-slate-800">
                      <Price value={item.lineTotalKopecks} />
                    </td>
                    <td className="py-5 pl-5 pr-6 align-top">
                      <Shipping item={item} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-5 divide-y divide-slate-100 border-t border-slate-100 lg:hidden">
            {visibleItems.map((item) => (
              <article
                key={item.id}
                aria-label={item.clientName}
                className={`p-5 sm:p-6 ${item.status === 'pending' ? 'bg-amber-50/40' : ''}`}
              >
                <ProductName item={item} />
                <dl className="mt-5 grid grid-cols-3 gap-3 text-sm">
                  <div>
                    <dt className="text-[11px] text-slate-500">Количество</dt>
                    <dd className="mt-1.5 tabular-nums text-slate-700">
                      {item.quantity} {item.unit}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-slate-500">Цена / ед.</dt>
                    <dd className="mt-1.5 text-slate-700">
                      <Price value={item.unitPriceKopecks} />
                      {item.unitPriceKopecks == null && (
                        <p className="mt-1 text-[10px] text-slate-500">Цена уточняется</p>
                      )}
                    </dd>
                  </div>
                  <div className="text-right">
                    <dt className="text-[11px] text-slate-500">Сумма</dt>
                    <dd className="mt-1.5 font-semibold text-slate-800">
                      <Price value={item.lineTotalKopecks} />
                    </dd>
                  </div>
                </dl>
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <Shipping item={item} />
                </div>
              </article>
            ))}
          </div>
          <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500 sm:px-6">
            Показано {visibleItems.length} из {items.length} позиций
          </div>
        </>
      )}
    </section>
  )
}
