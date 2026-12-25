import { useEffect, useMemo, useState } from 'react'
import { money } from '../../api/api'
import { adm } from '../../api/adminApi'
import Notice from '../../components/ui/Notice'

const PAID_LIKE_STATUSES = new Set(['paid', 'processing', 'shipped', 'completed', 'delivered'])

function parseDateSafe(input) {
  if (!input) return null
  if (input instanceof Date) return Number.isNaN(input.getTime()) ? null : input
  const str = String(input).trim()
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(str) ? str.replace(' ', 'T') : str
  const dt = new Date(normalized)
  return Number.isNaN(dt.getTime()) ? null : dt
}

function isSameCalendarDay(dateInput, targetDate = new Date()) {
  const parsed = parseDateSafe(dateInput)
  if (!parsed) return false
  return (
    parsed.getFullYear() === targetDate.getFullYear() &&
    parsed.getMonth() === targetDate.getMonth() &&
    parsed.getDate() === targetDate.getDate()
  )
}

function isPaidOrder(o) {
  const st = String(o?.status ?? '').toLowerCase()
  const paySt = String(o?.payment_status ?? o?.pay_status ?? '').toLowerCase()
  if (st === 'cancelled' || st === 'canceled' || st === 'refunded' || paySt === 'failed') return false
  if (o?.paid_at) return true
  if (paySt === 'paid' || paySt === 'completed' || paySt === 'success') return true
  return PAID_LIKE_STATUSES.has(st)
}

function getOrderTotal(o) {
  return Number(
    o?.total_amount ?? o?.grand_total ?? o?.paid_amount ??
    o?.subtotal ?? o?.total ?? o?.amount ?? 0
  )
}

function getOrderItemsCount(o) {
  const list = [o?.items, o?.order_items, o?.orderItems].find(Array.isArray)
  if (list && list.length > 0) {
    return list.reduce(
      (sum, item) => sum + Number(item?.quantity ?? item?.qty ?? item?.pivot?.quantity ?? 1),
      0
    )
  }
  return Number(o?.items_count ?? o?.total_quantity ?? o?.quantity ?? 1)
}

function computeTodayMetrics(d, ordersFromApi = []) {
  const today = new Date()
  const combinedOrders = [ordersFromApi, d?.orders_list, d?.recent_orders, d?.orders]
    .filter(Array.isArray)
    .flat()

  const uniqueMap = new Map()
  for (const o of combinedOrders) {
    if (!o) continue
    const key = o.id != null
      ? String(o.id)
      : `${o.order_number ?? ''}-${o.created_at ?? o.paid_at ?? Math.random()}`
    uniqueMap.set(key, o)
  }
  const allOrders = Array.from(uniqueMap.values())

  const paidToday = allOrders
    .filter((o) => isSameCalendarDay(o?.paid_at ?? o?.created_at ?? o?.ordered_at, today))
    .filter(isPaidOrder)
  const cash = paidToday.reduce((sum, o) => sum + getOrderTotal(o), 0)
  const items = paidToday.reduce((sum, o) => sum + getOrderItemsCount(o), 0)

  return {
    todayCash: Number(d?.today_revenue ?? d?.today_sales ?? d?.today_cash ?? cash.toFixed(2)),
    todayOrdersCount: Number(d?.today_orders ?? d?.today_paid_orders ?? paidToday.length),
    todayItemsCount: Number(d?.today_items ?? d?.today_sold ?? items),
    allOrders,
  }
}

function buildOverviewSeries(d, range, allOrders = []) {
  let labels
  let bucketOf

  if (range === 'Daily') {
    labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    bucketOf = (dt) => (dt.getDay() + 6) % 7
  } else if (range === 'Weekly') {
    labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4']
    bucketOf = (dt) => Math.min(3, Math.floor((dt.getDate() - 1) / 7))
  } else {
    labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    bucketOf = (dt) => dt.getMonth()
  }

  const primary = Array(labels.length).fill(0)
  const secondary = Array(labels.length).fill(0)

  const now = new Date()
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7))
  const nextMonday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 7)
  const inPeriod = (dt) => {
    if (range === 'Daily') return dt >= monday && dt < nextMonday
    const sameYear = dt.getFullYear() === now.getFullYear()
    if (range === 'Weekly') return sameYear && dt.getMonth() === now.getMonth()
    return sameYear
  }

  for (const o of allOrders.filter(isPaidOrder)) {
    const dt = parseDateSafe(o?.paid_at ?? o?.created_at ?? o?.ordered_at)
    if (!dt || !inPeriod(dt)) continue
    const i = bucketOf(dt)
    primary[i] = Number((primary[i] + getOrderTotal(o)).toFixed(2))
    secondary[i] += getOrderItemsCount(o)
  }

  return { labels, primary, secondary, currentIndex: bucketOf(now) }
}

const I = {
  wallet: 'M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2M16 14h2',
  box: 'M21 8l-9-5-9 5v8l9 5 9-5V8ZM3 8l9 5 9-5M12 13v8',
  chart: 'M5 21v-6M12 21V9M19 21V3',
  cart: 'M3 3h2l2.7 12.4a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L22 8H6M9 21h.01M18 21h.01',
  stack: 'M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0',
}
const Icon = ({ name, className = 'h-6 w-6' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
    strokeLinejoin="round" className={className} aria-hidden="true"><path d={I[name]} /></svg>
)

const DOTS = ['#0a6cff', '#12c2c2', '#6cc51d', '#ffc20a', '#ff8a1f', '#f0384a', '#8b2fe0', '#2563eb', '#3b22d6', '#b21fd6', '#0a9bff', '#0a6cff']
const panel = 'rounded-2xl border border-blue-100 bg-white shadow-sm'

function Spark({ values }) {
  const max = Math.max(...values) || 1
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 100},${28 - (v / max) * 24}`).join(' ')
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="mt-2 h-10 w-full" aria-hidden="true">
      <polygon points={`0,30 ${pts} 100,30`} fill="#9bbcf0" opacity="0.25" />
      <polyline points={pts} fill="none" stroke="#6b95de" strokeWidth="1.5" />
    </svg>
  )
}

function SalesUpdateChart({ data, allOrders }) {
  const [range, setRange] = useState('Daily')
  const series = useMemo(() => buildOverviewSeries(data, range, allOrders), [data, range, allOrders])
  const sum = (list) => list.reduce((a, b) => a + b, 0)
  const now = series.currentIndex
  const top = Math.max(...series.primary)
  // round the axis up to a tidy number
  const step = 10 ** Math.floor(Math.log10(top || 100))
  const max = Math.ceil((top || 100) / (step / 2)) * (step / 2)
  const current = { Daily: 'Today', Weekly: 'This week', Monthly: 'This month' }[range]
  const period = { Daily: 'This week', Weekly: 'This month', Monthly: 'This year' }[range]
  const stats = [
    [current, series.primary[now], series.secondary[now]],
    [period, sum(series.primary), sum(series.secondary)],
  ]

  return (
    <div className={`${panel} mb-6 p-5`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Icon name="chart" className="h-7 w-7 text-[#0a6cff]" />
          <div>
            <h2 className="text-xl font-bold text-[#0b1b4d]">Sales Update</h2>
            <p className="text-sm text-slate-500">Track your sales performance over time</p>
          </div>
        </div>
        <div className="inline-flex rounded-xl border border-blue-200 text-sm font-semibold">
          {['Daily', 'Weekly', 'Monthly'].map((tab) => (
            <button key={tab} type="button" onClick={() => setRange(tab)} aria-pressed={range === tab}
              className={`rounded-xl px-5 py-2 ${range === tab ? 'bg-[#0a6cff] text-white' : 'text-[#0b1b4d]'}`}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-5 lg:flex-row">
        <div className="grid grid-cols-2 content-start gap-3 lg:w-[380px]">
          {stats.map(([label, cash, items]) => (
            <div key={label} className="rounded-xl border border-blue-100 bg-blue-50 p-4">
              <p className="text-sm text-slate-600">{label}</p>
              <p className="text-2xl font-bold text-[#0b1b4d]">{money(cash)}</p>
              <p className="text-sm text-emerald-600">{items} items</p>
              <Spark values={series.primary} />
            </div>
          ))}
        </div>

        <div className="min-w-0 flex-1 overflow-x-auto">
          <div className="flex min-w-[520px] pt-8">
            <div className="flex h-56 w-14 flex-col justify-between text-right text-xs text-slate-500">
              {[1, 0.8, 0.6, 0.4, 0.2, 0].map((r) => <span key={r} className="h-0 -translate-y-2 pr-2">{Math.round(max * r).toLocaleString()}</span>)}
            </div>
            {series.labels.map((name, i) => {
              const value = series.primary[i]
              const height = (value / max) * 100
              return (
                <div key={name} className="flex-1 text-center" title={`${name}: ${money(value)}`}>
                  <div className="relative h-56 border-b-2 border-l border-l-slate-200" style={{ borderBottomColor: DOTS[i % DOTS.length] }}>
                    <span className="absolute -bottom-[7px] left-1/2 z-10 h-3 w-3 -translate-x-1/2 rounded-full" style={{ background: DOTS[i % DOTS.length] }} />
                    {value > 0 && (
                      <>
                        <div className={`absolute inset-x-1 bottom-0 mx-auto max-w-12 rounded-t-lg ${i === now ? 'bg-gradient-to-t from-[#0057f0] to-[#0a96ff]' : 'bg-[#8fb8ff]'}`} style={{ height: `${height}%` }} />
                        <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-[#0842a8] bg-[#0842a8] px-2 py-0.5 text-xs font-bold text-white" style={{ bottom: `calc(${height}% + 6px)` }}>{money(value)}</span>
                      </>
                    )}
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[#0b1b4d]">{name}</p>
                  <p className={`text-xs ${i === now ? 'font-bold text-[#0a6cff]' : 'text-slate-500'}`}>{series.secondary[i]} items</p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [d, setD] = useState(null)
  const [ordersList, setOrdersList] = useState([])
  const [err, setErr] = useState('')

  useEffect(() => {
    adm.dashboard().then(setD).catch((e) => setErr(e.message))
    if (typeof adm.orders === 'function') {
      adm.orders()
        .then((res) => {
          if (Array.isArray(res)) setOrdersList(res)
          else if (Array.isArray(res?.data)) setOrdersList(res.data)
        })
        .catch(() => {})
    }
  }, [])

  const today = useMemo(() => computeTodayMetrics(d, ordersList), [d, ordersList])

  if (err) return <Notice>{err}</Notice>
  if (!d) return <p className="text-muted">Loading…</p>

  const date = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  const cards = [
    ['Today sale (cash)', money(today.todayCash), `${today.todayOrdersCount} paid orders`, 'wallet', 'to-blue-100 border-r-blue-600', 'bg-blue-600'],
    ['Today sold (items)', `${today.todayItemsCount} items`, date, 'box', 'to-indigo-100 border-r-indigo-600', 'bg-indigo-600'],
    ['All-time revenue', money(d.revenue), `${d.orders} orders`, 'chart', 'to-amber-100 border-r-amber-500', 'bg-amber-600'],
    ['Pending orders', d.pending_orders, `${d.total_stock} stock`, 'cart', 'to-emerald-100 border-r-emerald-600', 'bg-emerald-600'],
  ]
  const small = [
    ['Today orders', today.todayOrdersCount, 'cart'],
    ['Today items', today.todayItemsCount, 'box'],
    ['Products', d.products, 'box'],
    ['Total stock', d.total_stock, 'stack'],
  ]

  return (
    <div className="relative isolate overflow-hidden rounded-3xl bg-[#eef3ff] p-5 text-[#0b1b4d]">
      {/* decorative blue ribbons behind the header */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 right-24 -z-10 h-96 w-40 rotate-45 bg-gradient-to-b from-[#0057e6] to-[#3f9bff]/20" />
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 right-72 -z-10 h-96 w-20 rotate-45 bg-gradient-to-b from-[#3f8cff]/60 to-transparent" />
      <div className="absolute right-5 top-5 hidden flex-col items-end gap-3 md:flex">
        <span className="rounded-full border border-blue-200 bg-white px-5 py-2 text-sm font-semibold">{date}</span>
        {/* <span aria-hidden="true" className="text-4xl font-black italic text-[#7ea6ee]"></span> */}
      </div>
      <div className="mb-5">
        <h1 className="flex items-center gap-3 text-3xl font-extrabold text-[#0b1b4d]">
          <Icon name="chart" className="h-9 w-9 text-[#0a6cff]" /> Dashboard
        </h1>
        <p className="font-medium">Daily Sales & Store Overview</p>
        <p className="mt-2 text-sm font-medium">
          Today ({date}) • Paid orders: {today.todayOrdersCount} • {money(today.todayCash)} cash
        </p>
      </div>

      <div className="mb-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value, badge, icon, tone, circle]) => (
          <div key={label} className={`flex items-center gap-4 rounded-2xl border border-blue-100 border-r-4 bg-gradient-to-br from-white p-5 shadow-sm ${tone}`}>
            <span className={`grid h-16 w-16 shrink-0 place-items-center rounded-full text-white ${circle}`}><Icon name={icon} className="h-8 w-8" /></span>
            <div>
              <p className="text-sm text-slate-600">{label}</p>
              <p className="text-3xl font-bold">{value}</p>
              <span className="mt-1 inline-block rounded-lg bg-white/70 px-2 py-0.5 text-xs">{badge}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mb-5 grid grid-cols-2 gap-5 xl:grid-cols-4">
        {small.map(([label, value, icon]) => (
          <div key={label} className={`${panel} flex items-center gap-3 px-4 py-4`}>
            <Icon name={icon} className="h-7 w-7 text-[#0a6cff]" />
            <span className="flex-1 text-sm text-slate-600">{label}</span>
            <b className="text-xl">{value}</b>
          </div>
        ))}
      </div>

      <SalesUpdateChart data={d} allOrders={today.allOrders} />

      <div className={`${panel} p-5`}>
        <h3 className="mb-3 font-bold text-[#0b1b4d]">Low stock (≤ {d.low_stock_limit})</h3>
        {d.low_stock.length === 0 ? (
          <p className="text-slate-500">All variants are well stocked.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-base">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Color</th>
                  <th className="px-4 py-3">Stock</th>
                </tr>
              </thead>
              <tbody>
                {d.low_stock.map((v) => (
                  <tr key={v.variant_id} className="border-b border-slate-200">
                    <td className="px-4 py-3 font-medium">{v.product_name}</td>
                    <td className="px-4 py-3">{v.color_name}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block rounded-full px-3 py-1 text-sm font-bold ${
                        v.stock_quantity === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {v.stock_quantity === 0 ? 'Out of stock' : `${v.stock_quantity} left`}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}