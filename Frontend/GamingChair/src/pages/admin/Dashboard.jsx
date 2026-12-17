import { useEffect, useMemo, useState } from 'react'
import { money } from '../../api/api'
import { adm } from '../../api/adminApi'
import Notice from '../../components/ui/Notice'
import Table from '../../components/ui/Table'
import Tag from '../../components/ui/Tag'

const PAID_LIKE_STATUSES = new Set(['paid', 'processing', 'shipped', 'completed', 'delivered'])

function parseDateSafe(input) {
  if (!input) return null
  if (input instanceof Date) return Number.isNaN(input.getTime()) ? null : input
  const str = String(input).trim()
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(str)
    ? str.replace(' ', 'T')
    : str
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
  if (st === 'cancelled' || st === 'canceled' || st === 'refunded' || paySt === 'failed') {
    return false
  }
  if (o?.paid_at) return true
  if (paySt === 'paid' || paySt === 'completed' || paySt === 'success') return true
  return PAID_LIKE_STATUSES.has(st)
}

function getOrderTotal(o) {
  return Number(
    o?.total_amount ??
    o?.grand_total ??
    o?.paid_amount ??
    o?.subtotal ??
    o?.total ??
    o?.amount ??
    0
  )
}

function getOrderItemsCount(o) {
  const list = Array.isArray(o?.items)
    ? o.items
    : Array.isArray(o?.order_items)
      ? o.order_items
      : Array.isArray(o?.orderItems)
        ? o.orderItems
        : null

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

  const combinedOrders = [
    ...(Array.isArray(ordersFromApi) ? ordersFromApi : []),
    ...(Array.isArray(d?.orders_list) ? d.orders_list : []),
    ...(Array.isArray(d?.recent_orders) ? d.recent_orders : []),
    ...(Array.isArray(d?.orders) ? d.orders : []),
  ]

  const uniqueMap = new Map()
  for (const o of combinedOrders) {
    if (!o) continue
    const key =
      o.id != null
        ? String(o.id)
        : `${o.order_number ?? ''}-${o.created_at ?? o.paid_at ?? Math.random()}`
    uniqueMap.set(key, o)
  }
  const allOrders = Array.from(uniqueMap.values())

  const todayOrdersAll = allOrders.filter((o) =>
    isSameCalendarDay(o?.paid_at ?? o?.created_at ?? o?.ordered_at, today)
  )

  const todayPaidOrders = todayOrdersAll.filter(isPaidOrder)

  const computedTodayCash = todayPaidOrders.reduce((sum, o) => sum + getOrderTotal(o), 0)

  const computedTodayItems = todayPaidOrders.reduce(
    (sum, o) => sum + getOrderItemsCount(o),
    0
  )

  const todayCash =
    d?.today_revenue != null || d?.today_sales != null || d?.today_cash != null
      ? Number(d?.today_revenue ?? d?.today_sales ?? d?.today_cash ?? 0)
      : Number(computedTodayCash.toFixed(2))

  const todayOrdersCount =
    d?.today_orders != null || d?.today_paid_orders != null
      ? Number(d?.today_orders ?? d?.today_paid_orders ?? 0)
      : todayPaidOrders.length

  const todayItemsCount =
    d?.today_items != null || d?.today_sold != null
      ? Number(d?.today_items ?? d?.today_sold ?? 0)
      : computedTodayItems

  return { todayCash, todayOrdersCount, todayItemsCount, allOrders }
}

function buildOverviewSeries(d, range, allOrders = []) {
  const paidOrders = allOrders.filter(isPaidOrder)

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
  const monday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - ((now.getDay() + 6) % 7)
  )
  const nextMonday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 7)
  const inPeriod = (dt) => {
    if (range === 'Daily') return dt >= monday && dt < nextMonday
    const sameYear = dt.getFullYear() === now.getFullYear()
    if (range === 'Weekly') return sameYear && dt.getMonth() === now.getMonth()
    return sameYear
  }

  for (const o of paidOrders) {
    const dt = parseDateSafe(o?.paid_at ?? o?.created_at ?? o?.ordered_at)
    if (!dt || !inPeriod(dt)) continue
    const i = bucketOf(dt)
    primary[i] = Number((primary[i] + getOrderTotal(o)).toFixed(2))
    secondary[i] += getOrderItemsCount(o)
  }

  return {
    labels,
    primary,
    secondary,
    currentIndex: bucketOf(now),
    primaryLabel: 'Paid Cash ($)',
    secondaryLabel: 'Items sold',
  }
}

const CASH_COLOR = '#6366f1'
const ITEMS_COLOR = '#f59e0b'

function SalesUpdateChart({ data, allOrders }) {
  const [range, setRange] = useState('Daily')
  const series = useMemo(
    () => buildOverviewSeries(data, range, allOrders),
    [data, range, allOrders]
  )

  const width = 760
  const height = 220
  const padX = 46
  const padY = 24
  const plotW = width - padX * 2
  const plotH = height - padY * 2
  const maxVal = Math.max(1, ...series.primary, ...series.secondary)

  const toPoints = (arr) =>
    arr.map((val, i) => [
      Number((padX + (i / (arr.length - 1)) * plotW).toFixed(1)),
      Number((padY + plotH - (Number(val || 0) / maxVal) * plotH).toFixed(1)),
    ])

  const linePath = (pts) =>
    pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ')
  const areaPath = (pts) =>
    `${linePath(pts)} L ${pts[pts.length - 1][0]} ${padY + plotH} L ${pts[0][0]} ${padY + plotH} Z`

  const lines = [
    [toPoints(series.secondary), ITEMS_COLOR, 'dashSoftSecondary', '2'],
    [toPoints(series.primary), CASH_COLOR, 'dashSoftPrimary', '2.2'],
  ]

  return (
    <div className="mb-6 rounded-xl border border-line bg-surface p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold sm:text-lg">Sales Update</h2>
          <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
              {series.primaryLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              {series.secondaryLabel}
            </span>
          </div>
        </div>
        <div className="inline-flex rounded-lg border border-line p-0.5 text-xs font-medium">
          {['Daily', 'Weekly', 'Monthly'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setRange(tab)}
              className={`rounded-md px-3 py-1.5 transition ${range === tab
                  ? 'bg-indigo-600 text-white'
                  : 'text-muted hover:text-inherit'
                }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <p className="text-sm text-muted">
          {{ Daily: 'Revenue today', Weekly: 'Revenue this week', Monthly: 'Revenue this month' }[range]}
        </p>
        <p className="text-3xl font-bold tracking-tight">
          {money(series.primary[series.currentIndex])}
        </p>
        <p className="text-xs text-muted">{series.secondary[series.currentIndex]} items sold</p>
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-52 w-full min-w-[520px]"
          role="img"
          aria-label="Sales update chart"
        >
          <defs>
            {lines.map(([, color, id]) => (
              <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity="0.16" />
                <stop offset="100%" stopColor={color} stopOpacity="0.01" />
              </linearGradient>
            ))}
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padY + plotH - ratio * plotH
            return (
              <g key={ratio}>
                <line
                  x1={padX}
                  y1={y}
                  x2={width - padX}
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity="0.08"
                  strokeDasharray="3 3"
                />
                <text
                  x={padX - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-current text-[10px] opacity-50"
                >
                  {Math.round(maxVal * ratio)}
                </text>
              </g>
            )
          })}

          {lines.map(([pts, color, id, stroke]) => (
            <g key={id}>
              <path d={areaPath(pts)} fill={`url(#${id})`} />
              <path
                d={linePath(pts)}
                fill="none"
                stroke={color}
                strokeWidth={stroke}
                strokeLinecap="round"
              />
            </g>
          ))}

          {lines[1][0].map(([x], i) => (
            <text
              key={series.labels[i]}
              x={x}
              y={height - 4}
              textAnchor="middle"
              className="fill-current text-[10px] opacity-50"
            >
              {series.labels[i]}
            </text>
          ))}
        </svg>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [d, setD] = useState(null)
  const [ordersList, setOrdersList] = useState([])
  const [err, setErr] = useState('')

  useEffect(() => {
    adm
      .dashboard()
      .then(setD)
      .catch((e) => setErr(e.message))

    if (typeof adm.orders === 'function') {
      adm
        .orders()
        .then((res) => {
          if (Array.isArray(res)) setOrdersList(res)
          else if (Array.isArray(res?.data)) setOrdersList(res.data)
        })
        .catch(() => { })
    }
  }, [])

  const todayMetrics = useMemo(() => computeTodayMetrics(d, ordersList), [d, ordersList])

  if (err) return <Notice>{err}</Notice>
  if (!d) return <p className="text-muted">Loading…</p>

  const todayDateLabel = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

  const topCards = [
    [
      'Today sale (cash)',
      money(todayMetrics.todayCash),
      `${todayMetrics.todayOrdersCount} paid orders`,
      'border-t-emerald-500',
      'bg-emerald-500/15 text-emerald-500',
    ],
    [
      'Today sold (items)',
      `${todayMetrics.todayItemsCount} items`,
      todayDateLabel,
      'border-t-sky-500',
      'bg-sky-500/15 text-sky-500',
    ],
    [
      'All-time revenue',
      money(d.revenue),
      `${d.orders} total orders`,
      'border-t-indigo-500',
      'bg-indigo-500/15 text-indigo-500',
    ],
    [
      'Pending orders',
      d.pending_orders,
      `${d.total_stock} stock`,
      'border-t-amber-500',
      'bg-amber-500/15 text-amber-500',
    ],
  ]

  const extraStats = [
    ['Today orders', todayMetrics.todayOrdersCount],
    ['Today items', todayMetrics.todayItemsCount],
    ['Products', d.products],
    ['Total stock', d.total_stock],
  ]

  return (
    <>
      <div className="mb-4">
        <h2 className="text-lg font-bold">Daily Sales & Store Overview</h2>
        <p className="text-xs text-muted">
          Today ({todayDateLabel}): {todayMetrics.todayOrdersCount} paid orders ·{' '}
          {todayMetrics.todayItemsCount} items · {money(todayMetrics.todayCash)} cash
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {topCards.map(([label, val, badge, tone, pillTone]) => (
          <div
            key={label}
            className={`flex min-h-[124px] flex-col justify-between rounded-xl border border-line border-t-4 bg-surface px-6 py-5 ${tone}`}
          >
            <div className="flex items-start justify-between gap-3">
              <span className="text-sm font-medium text-muted">{label}</span>
              <span className={`rounded px-2.5 py-0.5 text-xs font-medium ${pillTone}`}>
                {badge}
              </span>
            </div>
            <div className="mt-3 text-3xl font-bold leading-none tracking-tight sm:text-[34px]">
              {val}
            </div>
          </div>
        ))}
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        {extraStats.map(([k, v]) => (
          <div
            key={k}
            className="flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-3"
          >
            <span className="text-sm text-muted">{k}</span>
            <b className="text-lg">{v}</b>
          </div>
        ))}
      </div>

      <SalesUpdateChart data={d} allOrders={todayMetrics.allOrders} />

      <div className="rounded-xl border border-line bg-surface p-5">
        <h3 className="mb-3 text-base font-bold">Low stock (≤ {d.low_stock_limit})</h3>
        {d.low_stock.length === 0 ? (
          <p className="text-muted">All variants are well stocked.</p>
        ) : (
          <Table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Color</th>
                <th>Stock</th>
              </tr>
            </thead>
            <tbody>
              {d.low_stock.map((v) => (
                <tr key={v.variant_id}>
                  <td>{v.product_name}</td>
                  <td>{v.color_name}</td>
                  <td>
                    <Tag status={v.stock_quantity === 0 ? 'cancelled' : 'pending'}>
                      {v.stock_quantity}
                    </Tag>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </div>
    </>
  )
}