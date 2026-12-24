import { useEffect, useState } from 'react'
import { api } from '../api/api'
import Page from '../components/ui/Page'
import Notice from '../components/ui/Notice'
import OrderCard from '../components/orders/OrderCard'

export const isKhqrOrder = (order) =>
  String(order?.payment_method || order?.method || order?.payment?.method || '').toLowerCase() === 'khqr'

export default function Orders({ customer, highlight }) {
  const refresh = () => api.myOrders(customer.id).then(setOrders).catch(() => { })
  const [orders, setOrders] = useState(null)
  const [err, setErr] = useState('')
  const load = () => api.myOrders(customer.id).then(setOrders).catch((e) => setErr(e.message))
  useEffect(() => { load() }, [customer.id])

  const pay = async (id) => {
    const target = Array.isArray(orders) ? orders.find((item) => item.id === id) : null
    if (target && isKhqrOrder(target)) return
    try { await api.payOrder(id); await load() } catch (e) { setErr(e.message) }
  }

  if (err) return <Page><Notice>{err}</Notice></Page>
  if (!orders) return <Page><p className="text-muted">Loading…</p></Page>

  return (
    <Page>
      <h1 className='text-black'>My orders</h1>
      {highlight && <Notice type="success">✓ Order {highlight} placed. Thank you!</Notice>}
      {orders.length === 0 && <p className="text-muted">No orders yet. <a href="#/">Start shopping</a></p>}
      {orders.map((o) => <OrderCard key={o.id} o={o} pay={pay} refresh={refresh} />)}
    </Page>
  )
}