import { useCallback, useEffect, useState } from 'react'
import { adm } from '../../api/adminApi'
import Notice from '../../components/ui/Notice'
import Table from '../../components/ui/Table'
import OrderRow from '../../components/admin/OrderRow'

export default function AdminOrders() {
  const [list, setList] = useState(null)
  const [err, setErr] = useState('')
  const reload = useCallback(() => adm.orders().then(setList).catch((e) => setErr(e.message)), [])
  useEffect(() => { reload() }, [reload])
  if (err) return <Notice>{err}</Notice>
  if (!list) return <p className="text-muted">Loading…</p>
  return (
    <Table>
      <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th><th>Receipt</th></tr></thead>
      <tbody>{list.length === 0 && <tr><td colSpan="6" className="text-muted">No orders yet.</td></tr>}
        {list.map((o) => <OrderRow key={o.id} o={o} reload={reload} />)}</tbody>
    </Table>
  )
}
