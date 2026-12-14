import { useEffect, useState } from 'react'
import { money } from '../../api/api'
import { adm } from '../../api/adminApi'
import Notice from '../../components/ui/Notice'
import Table from '../../components/ui/Table'
import Tag from '../../components/ui/Tag'

export default function Dashboard() {
  const [d, setD] = useState(null)
  const [err, setErr] = useState('')
  useEffect(() => { adm.dashboard().then(setD).catch((e) => setErr(e.message)) }, [])
  if (err) return <Notice>{err}</Notice>
  if (!d) return <p className="text-muted">Loading…</p>

  // third value = color classes. Empty string = normal (no color) box.
  const plain = 'bg-surface border-line text-inherit'
  const cards = [
    ['Revenue (paid)', money(d.revenue), 'bg-emerald-600 border-emerald-600 text-white'],
    ['Orders', d.orders, 'bg-blue-600 border-blue-600 text-white'],
    ['Pending orders', d.pending_orders, 'bg-orange-500 border-orange-500 text-white'],
    ['Products', d.products, plain],
    ['Total stock', d.total_stock, plain],
    ['Customers', d.customers, plain],
  ]

  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-3.5 mb-6">
        {cards.map(([k, v, color]) => (
          <div className={`border rounded-xl p-4 flex flex-col gap-1.5 ${color}`} key={k}>
            <span className={color === plain ? 'text-muted' : 'text-white/90'}>{k}</span>
            <b className="text-2xl">{v}</b>
          </div>
        ))}
      </div>
      <h3>Low stock (≤ {d.low_stock_limit})</h3>
      {d.low_stock.length === 0 ? <p className="text-muted">All variants are well stocked.</p> : (
        <Table>
          <thead><tr><th>Product</th><th>Color</th><th>Stock</th></tr></thead>
          <tbody>{d.low_stock.map((v) => (
            <tr key={v.variant_id}><td>{v.product_name}</td><td>{v.color_name}</td>
              <td><Tag status={v.stock_quantity === 0 ? 'cancelled' : 'pending'}>{v.stock_quantity}</Tag></td></tr>
          ))}</tbody>
        </Table>
      )}
    </>
  )
}