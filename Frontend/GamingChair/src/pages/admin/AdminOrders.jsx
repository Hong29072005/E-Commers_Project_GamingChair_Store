import { useCallback, useEffect, useMemo, useState } from 'react'
import { adm } from '../../api/adminApi'
import Notice from '../../components/ui/Notice'
import Table from '../../components/ui/Table'
import OrderRow from '../../components/admin/OrderRow'

const normalizeDigits = (val) => String(val ?? '').replace(/\D+/g, '')

export default function AdminOrders() {
  const [list, setList] = useState(null)
  const [err, setErr] = useState('')
  const [search, setSearch] = useState('')

  const reload = useCallback(
    () => adm.orders().then(setList).catch((e) => setErr(e.message)),
    []
  )

  useEffect(() => {
    reload()
  }, [reload])

  const filteredList = useMemo(() => {
    if (!Array.isArray(list)) return []
    const rawQ = search.trim()
    const q = rawQ.toLowerCase()
    const qDigits = normalizeDigits(rawQ)
    if (!q) return list

    return list.filter((o) => {
      const orderNumber = String(o.order_number ?? '').toLowerCase()
      const customerFullName = o.customer
        ? `${o.customer.first_name ?? ''} ${o.customer.last_name ?? ''}`.trim().toLowerCase()
        : ''
      const shippingName = String(o.shipping_address?.full_name ?? '').toLowerCase()

      const phoneFields = [
        o.shipping_address?.phone,
        o.shipping_address?.phone_number,
        o.customer?.phone,
        o.customer?.phone_number,
        o.phone,
        o.phone_number,
        o.customer_phone,
        o.shipping_phone,
      ]

      const matchesTextPhone = phoneFields.some((p) =>
        String(p ?? '').toLowerCase().includes(q)
      )
      const matchesDigitsPhone =
        qDigits.length > 0 &&
        phoneFields.some((p) => normalizeDigits(p).includes(qDigits))

      const paymentMethod = String(o.payment_method ?? '').replaceAll('_', ' ').toLowerCase()
      const paymentStatus = String(o.payment_status ?? '').toLowerCase()
      const status = String(o.status ?? '').toLowerCase()
      const tracking = String(o.tracking_number ?? '').toLowerCase()
      const itemsText = Array.isArray(o.items)
        ? o.items
          .map((i) => `${i.product_name ?? ''} ${i.variant_color ?? ''}`)
          .join(' ')
          .toLowerCase()
        : ''

      return (
        orderNumber.includes(q) ||
        customerFullName.includes(q) ||
        shippingName.includes(q) ||
        matchesTextPhone ||
        matchesDigitsPhone ||
        paymentMethod.includes(q) ||
        paymentStatus.includes(q) ||
        status.includes(q) ||
        tracking.includes(q) ||
        itemsText.includes(q)
      )
    })
  }, [list, search])

  if (err) return <Notice>{err}</Notice>
  if (!list) return <p className="text-muted">Loading…</p>

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-white/45"
          >
            🔍
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setSearch('')
            }}
            placeholder="Search order, name, phone..."
            aria-label="Search order, name, phone"
            className="w-full rounded-lg border border-white/15 bg-[#161928] py-2 pl-8 pr-8 text-sm text-white placeholder:text-white/45 focus:border-indigo-500 focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-white/60 hover:text-white cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        <span className="text-xs text-muted">
          {filteredList.length} / {list.length} orders
        </span>
      </div>

      <Table>
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Total</th>
            <th>Payment</th>
            <th>Status</th>
            <th>Receipt</th>
          </tr>
        </thead>
        <tbody>
          {filteredList.length === 0 && (
            <tr>
              <td colSpan="6" className="text-muted">
                {search.trim()
                  ? `No orders found for "${search.trim()}".`
                  : 'No orders yet.'}
              </td>
            </tr>
          )}
          {filteredList.map((o) => (
            <OrderRow key={o.id} o={o} reload={reload} />
          ))}
        </tbody>
      </Table>
    </div>
  )
}