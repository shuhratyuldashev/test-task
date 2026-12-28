import { useState } from 'react'
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  FileText,
  FlaskConical,
  Grid2X2,
  Info,
  Mail,
  PackageCheck,
  PackageSearch,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { OrderItems } from '@/components/order-items'
import { cn } from '@/lib/utils'
import { formatMoney, getOrderTotals, getScenario, order, type ScenarioId } from '@/lib/order'

const steps = [
  { title: 'Заявка получена', caption: 'Проверяем детали', icon: ClipboardList },
  { title: 'Подбор товаров', caption: 'Ищем предложения', icon: PackageSearch },
  { title: 'Предложение готово', caption: 'Согласуем состав', icon: FileText },
  { title: 'Подготовка к отгрузке', caption: 'Комплектуем заказ', icon: Truck },
]

function Brand() {
  return (
    <a
      href="#overview"
      className="flex w-fit items-center gap-2.5 rounded-lg"
      aria-label="Снаб — к обзору заявки"
    >
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-white">
        <Grid2X2 className="size-5" strokeWidth={2.5} />
      </span>
      <span className="font-display text-[27px] font-extrabold tracking-[-1.3px]">
        снаб<span className="text-primary">.</span>
      </span>
    </a>
  )
}

function Help({ compact = false }: { compact?: boolean }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          className={cn('gap-2 text-slate-500', compact && 'w-full justify-start px-3 text-xs')}
        >
          <CircleHelp className="size-4" /> Помощь с заявкой
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Всё о вашей заявке</DialogTitle>
          <DialogDescription>Короткие ответы о подборе, стоимости и счёте.</DialogDescription>
        </DialogHeader>
        <div className="space-y-5 py-2 text-sm leading-relaxed">
          <div>
            <h3 className="font-semibold">Почему названия товаров отличаются?</h3>
            <p className="mt-1 text-muted-foreground">
              Сверху указано название из вашей заявки, под ним — подходящий товар поставщика.
              Артикул помогает точно определить предложенный товар.
            </p>
          </div>
          <div>
            <h3 className="font-semibold">Почему сумма предварительная?</h3>
            <p className="mt-1 text-muted-foreground">
              Одна из 10 позиций ещё не подобрана. Её стоимость не входит в итог. После подбора
              менеджер уточнит сумму, либо согласует поставку 9 готовых позиций отдельно.
            </p>
          </div>
          <div>
            <h3 className="font-semibold">Нужно ли оплачивать счёт?</h3>
            <p className="mt-1 text-muted-foreground">
              Нет. Это демонстрационный кабинет, все реквизиты и PDF учебные. Счёт можно скачать,
              чтобы проверить работу прототипа.
            </p>
          </div>
          <div className="rounded-xl bg-muted p-4 text-xs text-muted-foreground">
            Переключатель «Демо-сценарий» показывает разные этапы одной заявки. Он не изменяет
            реальный заказ и не отправляет уведомления.
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function App() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>('matching')
  const scenario = getScenario(scenarioId)
  const totals = getOrderTotals(scenario.items)
  const invoiceHref = `${import.meta.env.BASE_URL}materials/${order.invoice.filename}`
  const stageProgress = `${(totals.processedCount / totals.totalCount) * 100}%`

  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only rounded-lg bg-primary px-5 py-3 text-white focus:not-sr-only focus:fixed focus:left-5 focus:top-3 focus:z-50"
      >
        Перейти к содержимому
      </a>

      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[204px] flex-col border-r bg-white xl:flex">
        <div className="px-6 pb-10 pt-7">
          <Brand />
          <p className="mt-2 text-[10px] font-medium tracking-wide text-slate-500">
            КАБИНЕТ ПОКУПАТЕЛЯ
          </p>
        </div>
        <div className="px-4">
          <p className="mb-3 px-3 text-[10px] font-medium uppercase tracking-[1.4px] text-slate-500">
            Рабочее пространство
          </p>
          <nav aria-label="Разделы заявки" className="space-y-1">
            <a
              href="#overview"
              className="flex items-center gap-3 rounded-lg bg-accent px-3 py-3 text-sm font-medium text-primary"
            >
              <ClipboardList className="size-4" />
              Моя заявка
              <span className="ml-auto size-1.5 rounded-full bg-primary" />
            </a>
            <a
              href="#invoice"
              className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-500 hover:bg-muted"
            >
              <FileText className="size-4" />
              Документы
            </a>
            <a
              href="#requisites"
              className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-500 hover:bg-muted"
            >
              <Building2 className="size-4" />
              Реквизиты
            </a>
          </nav>
        </div>
        <div className="mt-auto px-4 pb-5">
          <div className="mb-5 rounded-xl border bg-[#fafbfc] p-4">
            <span className="flex size-8 items-center justify-center rounded-lg border bg-white text-primary">
              <PackageCheck className="size-4" />
            </span>
            <p className="mt-3 text-xs font-medium">Всё по вашей заявке</p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
              От подбора товаров
              <br />
              до готовности к отгрузке.
            </p>
          </div>
          <Help compact />
          <div className="mt-4 border-t px-3 pt-4 text-[10px] text-slate-500">
            Демонстрационный кабинет
          </div>
        </div>
      </aside>

      <div className="xl:ml-[204px]">
        <header className="flex min-h-[76px] items-center justify-between gap-4 border-b bg-white px-5 sm:px-8">
          <div className="xl:hidden">
            <Brand />
          </div>
          <div className="hidden items-center gap-2 text-xs text-slate-500 xl:flex">
            <span>Кабинет покупателя</span>
            <ChevronRight className="size-3" />
            <span className="text-slate-700">Моя заявка</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-md border border-amber-200/70 bg-amber-50 px-2 py-1 text-[10px] font-medium text-amber-800 sm:inline">
              Учебные данные
            </span>
            <div className="hidden h-7 border-l sm:block" />
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#eef1f6] text-[11px] font-semibold text-slate-500">
              УП
            </span>
            <div className="hidden sm:block">
              <p className="text-xs font-medium">Учебный покупатель</p>
              <p className="mt-0.5 text-[10px] text-slate-500">Личный кабинет компании</p>
            </div>
          </div>
        </header>

        <main
          id="main"
          tabIndex={-1}
          className="mx-auto max-w-[1600px] px-4 pb-8 pt-7 sm:px-8 sm:pt-9"
        >
          <section id="overview" className="page-enter">
            <div className="flex flex-wrap items-start justify-between gap-5">
              <div>
                <div className="mb-2 flex items-center gap-2 text-[11px] font-medium text-slate-500">
                  <span className="size-1.5 rounded-full bg-primary" />
                  ЗАЯВКА НА ПОСТАВКУ
                </div>
                <h1 className="text-[30px] font-bold leading-tight tracking-[-1.4px] sm:text-[37px]">
                  Заявка № {order.number}
                </h1>
                <p className="mt-2.5 text-sm text-slate-500">
                  Подбор, стоимость и документы — всё в одном месте.
                </p>
              </div>
              <div className="flex items-center gap-2 self-start pt-1">
                <label
                  htmlFor="scenario"
                  className="flex items-center gap-1.5 text-[11px] text-slate-500"
                >
                  <FlaskConical className="size-3.5" />
                  Демо-сценарий
                </label>
                <div className="relative">
                  <select
                    id="scenario"
                    value={scenarioId}
                    onChange={(event) => setScenarioId(event.target.value as ScenarioId)}
                    className="h-9 max-w-[195px] appearance-none rounded-lg border bg-white py-1 pl-3 pr-8 text-xs font-medium shadow-xs"
                  >
                    <option value="received">1. Заявка получена</option>
                    <option value="matching">2. Подбор товаров</option>
                    <option value="ready">3. Предложение готово</option>
                    <option value="shipping">4. Готовим к отгрузке</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-3 size-3.5 text-slate-500" />
                </div>
              </div>
            </div>

            <div className="mt-7 overflow-hidden rounded-2xl border bg-white">
              <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-center">
                <div className="flex items-start gap-4">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                    <PackageSearch className="size-6" strokeWidth={1.6} />
                  </div>
                  <div aria-live="polite">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-lg font-bold tracking-tight">{scenario.title}</h2>
                      <Badge
                        variant="secondary"
                        className="border-0 bg-accent text-[10px] font-medium text-primary"
                      >
                        {scenario.partial ? 'Частичная поставка' : 'В работе'}
                      </Badge>
                    </div>
                    <p className="mt-1.5 max-w-[710px] text-[13px] leading-relaxed text-slate-500">
                      {scenario.description}
                    </p>
                  </div>
                </div>
                <div className="min-w-[168px] lg:border-l lg:pl-6">
                  <div className="mb-2 flex items-baseline justify-between gap-6">
                    <span className="text-xs text-slate-500">Подобрано товаров</span>
                    <strong className="font-display text-lg font-bold tabular-nums">
                      {totals.processedCount}
                      <span className="text-xs font-normal text-slate-500">
                        {' '}
                        / {totals.totalCount}
                      </span>
                    </strong>
                  </div>
                  <div
                    role="progressbar"
                    aria-label="Подобранные позиции"
                    aria-valuenow={totals.processedCount}
                    aria-valuemin={0}
                    aria-valuemax={totals.totalCount}
                    className="h-1.5 overflow-hidden rounded-full bg-slate-100"
                  >
                    <div
                      className="h-full rounded-full bg-primary transition-[width] duration-500"
                      style={{ width: stageProgress }}
                    />
                  </div>
                </div>
              </div>

              <ol
                aria-label="Этапы обработки заявки"
                className="grid grid-cols-2 gap-x-4 gap-y-6 border-t border-slate-100 px-5 py-6 sm:px-6 lg:grid-cols-4"
              >
                {steps.map((step, index) => {
                  const Icon = step.icon
                  const done = index < scenario.stageIndex
                  const active = index === scenario.stageIndex
                  return (
                    <li
                      key={step.title}
                      aria-current={active ? 'step' : undefined}
                      className="relative flex items-start gap-2.5"
                    >
                      <span
                        className={cn(
                          'relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border',
                          done && 'border-primary bg-primary text-white',
                          active && 'border-primary bg-accent text-primary ring-4 ring-accent/60',
                          !done && !active && 'border-slate-200 bg-white text-slate-500',
                        )}
                      >
                        {done ? <Check className="size-4" /> : <Icon className="size-3.5" />}
                      </span>
                      <div className="pt-0.5">
                        <p
                          className={cn(
                            'text-[11px] font-medium sm:text-xs',
                            !done && !active && 'text-slate-500',
                            active && 'text-primary',
                          )}
                        >
                          {step.title}
                        </p>
                        <p className="mt-1 text-[10px] text-slate-500">
                          {done ? 'Завершено' : active ? 'Текущий этап' : step.caption}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ol>
              <div className="flex items-start gap-2.5 border-t border-[#e0eee8] bg-[#f2f9f5] px-5 py-3.5 text-xs leading-relaxed text-[#357060] sm:px-6">
                <Info className="mt-0.5 size-3.5 shrink-0" />
                <p>
                  <span className="font-semibold">Что дальше. </span>
                  {scenario.nextAction}
                </p>
              </div>
            </div>
          </section>

          <div
            className="mt-5 flex items-center justify-between gap-3 rounded-xl border bg-white p-4 xl:hidden"
            aria-label="Краткая стоимость заявки"
          >
            <div>
              <p className="text-[10px] text-slate-500">
                {totals.pricedCount
                  ? `За ${totals.pricedCount} позиций · ${scenario.partial ? 'частичная поставка' : 'предварительно'}`
                  : 'Стоимость заявки'}
              </p>
              <p className="mt-1 font-display text-xl font-extrabold">
                {totals.pricedCount ? formatMoney(totals.totalKopecks) : 'Уточняется'}
              </p>
            </div>
            {scenario.invoiceAvailable ? (
              <Button asChild size="sm" className="shrink-0 text-xs">
                <a href={invoiceHref} download={order.invoice.filename}>
                  <ArrowDownToLine className="size-3.5" />
                  Счёт PDF
                </a>
              </Button>
            ) : (
              <span className="text-xs text-slate-500">Счёт готовится</span>
            )}
          </div>

          <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_280px] min-[1600px]:grid-cols-[minmax(0,1fr)_310px]">
            <div id="items">
              <OrderItems items={scenario.items} key={scenarioId} />
            </div>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-1">
              <section
                id="invoice"
                aria-labelledby="invoice-title"
                className="overflow-hidden rounded-2xl border bg-white"
              >
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 id="invoice-title" className="text-base font-bold">
                      Стоимость заявки
                    </h2>
                    <span className="flex size-7 items-center justify-center rounded-lg bg-muted">
                      <FileText className="size-3.5 text-slate-500" />
                    </span>
                  </div>
                  <p className="mt-5 text-xs text-slate-500">
                    {totals.pricedCount
                      ? `За ${totals.pricedCount} подобранных позиций`
                      : 'Товары ещё не оценены'}
                  </p>
                  <p
                    data-testid="order-total"
                    className={cn(
                      'mt-1.5 font-display font-extrabold tracking-[-1px] tabular-nums',
                      totals.pricedCount ? 'whitespace-nowrap text-[32px]' : 'text-2xl',
                    )}
                  >
                    {totals.pricedCount ? formatMoney(totals.totalKopecks) : 'Сумма уточняется'}
                  </p>
                  <Badge
                    variant="outline"
                    className="mt-3 border-amber-200/70 bg-amber-50 text-[10px] font-normal text-amber-800"
                  >
                    {scenario.partial ? 'Сумма частичной поставки' : 'Предварительная сумма'}
                  </Badge>
                  <div className="my-5 border-t" />
                  <dl className="space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <dt className="text-slate-500">В заявке</dt>
                      <dd className="font-medium">{totals.totalCount} позиций</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-slate-500">Учтено в стоимости</dt>
                      <dd className="font-medium">
                        {totals.pricedCount} из {totals.totalCount}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-slate-500">Статус оплаты</dt>
                      <dd
                        className={cn(
                          'flex items-center gap-1.5 font-medium',
                          scenario.paymentStatus === 'paid' ? 'text-primary' : 'text-slate-600',
                        )}
                      >
                        <span
                          className={cn(
                            'size-1.5 rounded-full',
                            scenario.paymentStatus === 'paid' ? 'bg-primary' : 'bg-amber-400',
                          )}
                        />
                        {scenario.paymentStatus === 'paid' ? 'Оплачено · демо' : 'Не оплачено'}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-5 rounded-lg bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500">
                    <span className="font-medium text-slate-600">
                      {totals.pendingCount === 1
                        ? '1 позиция ещё в подборе.'
                        : `${totals.pendingCount} позиций ещё в подборе.`}
                    </span>{' '}
                    {scenario.partial
                      ? 'Она не входит в частичную поставку и текущий счёт. Предложение по ней подготовим отдельно.'
                      : 'Неоценённые товары не входят в сумму. Итог изменится после уточнения их стоимости.'}
                  </div>
                  {scenario.invoiceAvailable ? (
                    <Button
                      asChild
                      className="mt-5 h-11 w-full rounded-lg text-xs font-semibold shadow-none"
                    >
                      <a href={invoiceHref} download={order.invoice.filename}>
                        <ArrowDownToLine className="size-4" />
                        Скачать счёт PDF
                        <ArrowUpRight className="ml-auto size-3.5 opacity-70" />
                      </a>
                    </Button>
                  ) : (
                    <Button disabled className="mt-5 h-11 w-full text-xs">
                      <FileText className="size-4" />
                      Счёт пока не сформирован
                    </Button>
                  )}
                  <p className="mt-2.5 text-center text-[10px] text-slate-500">
                    {scenario.invoiceAvailable
                      ? `№ ${order.invoice.number} · PDF, 78 КБ`
                      : 'Появится после подбора товаров'}
                  </p>
                </div>
                <div className="flex gap-2 border-t bg-[#fafbfc] px-5 py-3 text-[10px] leading-relaxed text-slate-500">
                  <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
                  <span>Учебный счёт. Не предназначен для реальной оплаты.</span>
                </div>
              </section>

              <section
                id="requisites"
                aria-labelledby="requisites-title"
                className="rounded-2xl border bg-white p-5"
              >
                <div className="flex items-center gap-2">
                  <Building2 className="size-4 text-slate-500" />
                  <h2 id="requisites-title" className="text-sm font-bold">
                    Покупатель и плательщик
                  </h2>
                </div>
                <p className="mt-4 text-sm font-medium leading-relaxed">{order.payer.name}</p>
                <dl className="mt-4 space-y-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">ИНН</dt>
                    <dd className="tabular-nums text-slate-600">{order.payer.inn}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">КПП</dt>
                    <dd className="tabular-nums text-slate-600">{order.payer.kpp}</dd>
                  </div>
                  <div className="pt-2">
                    <dt className="text-[11px] text-slate-500">Юридический адрес</dt>
                    <dd className="mt-1.5 leading-relaxed text-slate-600">{order.payer.address}</dd>
                  </div>
                </dl>
                <div className="mt-4 flex items-center gap-2 border-t pt-4 text-xs text-slate-500">
                  <Mail className="size-3.5" />
                  {order.payer.email}
                </div>
                <p className="mt-4 text-[10px] leading-relaxed text-slate-500">
                  {order.payer.note}
                </p>
              </section>

              <div className="rounded-2xl border border-[#dce9e4] bg-[#eef5f1] p-5 md:col-span-2 xl:col-span-1">
                <span className="text-[10px] font-medium uppercase tracking-wider text-[#526f61]">
                  Прозрачный процесс
                </span>
                <h3 className="mt-2 text-sm font-semibold text-[#315c4b]">
                  Каждая позиция под контролем
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#526f61]">
                  Следите за подбором здесь. Срок отгрузки указан у каждого предложенного товара.
                </p>
                <a
                  href="#items"
                  className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-primary"
                >
                  К составу заявки
                  <ArrowRight className="size-3.5" />
                </a>
              </div>
            </div>
          </div>

          <footer className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t pt-5 text-[10px] text-slate-500">
            <p>снаб. · Кабинет покупателя</p>
            <div className="flex items-center gap-2">
              <FlaskConical className="size-3" />
              <span>Прототип · Все данные вымышлены</span>
            </div>
            <div className="xl:hidden">
              <Help />
            </div>
          </footer>
        </main>
      </div>
    </div>
  )
}

export default App
