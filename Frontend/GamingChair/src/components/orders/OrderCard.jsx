import { useEffect, useState } from 'react'
import { money } from '../../api/api'
import { PAYMENT_QR } from '../../data/paymentQr'
import Button from '../ui/Button'
import Card from '../ui/Card'
import Notice from '../ui/Notice'
import SummaryRow from '../ui/SummaryRow'
import Tag from '../ui/Tag'

const isKhqr = (order) =>
  String(order?.payment_method || '').toLowerCase() === 'khqr'

export default function OrderCard({ o, pay, refresh }) {
  const [showQr, setShowQr] = useState(false)
  const [justPaid, setJustPaid] = useState(false)
  const qr = PAYMENT_QR[o.payment_method]
  const waitingPayment = o.payment_status === 'unpaid' && o.payment_method !== 'cash_on_delivery'
  const khqrOrder = isKhqr(o)

  // while the QR is open, ask the server every 4 seconds: "is it paid yet?"
  useEffect(() => {
    if (!showQr) return
    const t = setInterval(refresh, 4000)
    return () => clearInterval(t)
  }, [showQr, refresh])

  // when the order becomes "paid": close the QR and show success
  useEffect(() => {
    if (showQr && o.payment_status === 'paid') { setShowQr(false); setJustPaid(true) }
  }, [showQr, o.payment_status])

  return (
    <Card className="mb-4">
      <div className="flex gap-2.5 items-center flex-wrap mb-2">
        <b>{o.order_number}</b>
        <Tag status={o.status}>{o.status}</Tag>
        <Tag status={o.payment_status}>{o.payment_status}</Tag>
        <span className="text-muted">{new Date(o.created_at).toLocaleDateString()}</span>
      </div>
      {o.items.map((i) => (
        <SummaryRow key={i.id}>
          <span>{i.product_name}{i.variant_color ? ` (${i.variant_color})` : ''} × {i.quantity}</span>
          <span>{money(i.line_total)}</span>
        </SummaryRow>
      ))}
      <SummaryRow total><span>Total · {String(o.payment_method).replaceAll('_', ' ')}</span><b>{money(o.total_amount)}</b></SummaryRow>
      <p className="text-muted">Ship to: {o.shipping_address?.full_name}, {o.shipping_address?.address_line1}, {o.shipping_address?.city}</p>

      {justPaid && <Notice type="success">✓ Payment successful! Your order is confirmed. Thank you.</Notice>}

      {waitingPayment && !showQr && (
        <Button small onClick={() => (qr ? setShowQr(true) : !khqrOrder && pay(o.id))}>Pay now</Button>
      )}

      {waitingPayment && showQr && qr && (
        <div className="my-3 p-4 bg-page border border-line rounded-[10px] text-center">
          <img src={qr} alt="Payment QR" className="w-56 max-w-full mx-auto rounded-lg bg-white p-2" />
          <p className="mt-3 mb-0">Scan to pay <b className="text-[#9fe870]">{money(o.total_amount)}</b></p>
          <p className="text-muted text-sm mt-1 mb-0">⏳ Waiting for payment… this page updates automatically.</p>
          {khqrOrder && (
            <div className="mt-3 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-2 text-xs text-amber-200">
              KHQR orders are confirmed automatically by the bank.
            </div>
          )}
          <div className="flex gap-2 justify-center mt-2">
            {!khqrOrder && (
              <Button small onClick={() => pay(o.id)}>I have paid (demo)</Button>
            )}
            <Button small variant="ghost" onClick={() => setShowQr(false)}>Close</Button>
          </div>
        </div>
      )}
    </Card>
  )
}