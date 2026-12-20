import { useState } from 'react'
import { money } from '../../api/api'
import { adm } from '../../api/adminApi'
import Panel from '../ui/Panel'
import Notice from '../ui/Notice'
import Input from '../ui/Input'
import Select from '../ui/Select'
import Button from '../ui/Button'
import GridRow from '../ui/GridRow'
import SummaryRow from '../ui/SummaryRow'
import Tag from '../ui/Tag'
import { DeliverySlipActions } from './DeliverySlipActions'

const STATUSES = ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled']

export default function OrderRow({ o, reload }) {
  const [open, setOpen] = useState(false)
  const [track, setTrack] = useState(o.tracking_number ?? '')
  const [err, setErr] = useState('')

  const phone =
    o.shipping_address?.phone ||
    o.shipping_address?.phone_number ||
    o.customer?.phone ||
    o.phone ||
    ''

  const update = async (status) => {
    setErr('')
    if (status === 'cancelled' && !confirm('Cancel this order? The items go back into stock.')) return
    try { await adm.setOrderStatus(o.id, { status, tracking_number: track || null }); reload() } catch (e) { setErr(e.message) }
  }

  return (
    <>
      <tr onClick={() => setOpen(!open)} className="cursor-pointer hover:bg-surface">
        <td><b>{o.order_number}</b><div className="text-muted">{new Date(o.created_at).toLocaleDateString()}</div></td>
        <td>
          <div>{o.customer ? `${o.customer.first_name} ${o.customer.last_name}` : '—'}</div>
          {phone && <div className="text-muted">{phone}</div>}
        </td>
        <td>{money(o.total_amount)}<div className="text-muted">{String(o.payment_method).replaceAll('_', ' ')}</div></td>
        <td><Tag status={o.payment_status}>{o.payment_status}</Tag></td>
        <td onClick={(e) => e.stopPropagation()}>
          <Select value={o.status} disabled={o.status === 'cancelled'} onChange={(e) => update(e.target.value)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </Select>
        </td>
        <td onClick={(e) => e.stopPropagation()}>
          <DeliverySlipActions order={o} />
        </td>
      </tr>
      {open && (
        <tr><td colSpan="6"><Panel>
          {o.items.map((i) => <SummaryRow key={i.id}><span>{i.product_name}{i.variant_color ? ` (${i.variant_color})` : ''} × {i.quantity}</span><span>{money(i.line_total)}</span></SummaryRow>)}
          <p className="text-muted">Ship to: {o.shipping_address?.full_name}, {phone || '—'}, {o.shipping_address?.address_line1}, {o.shipping_address?.city}</p>
          {o.notes && <p className="text-muted">Note: {o.notes}</p>}
          <GridRow add>
            <Input compact placeholder="Tracking number" value={track} onChange={(e) => setTrack(e.target.value)} />
            <Button small onClick={() => update(o.status)}>Save tracking</Button>
          </GridRow>
          {err && <Notice>{err}</Notice>}
        </Panel></td></tr>
      )}
    </>
  )
}