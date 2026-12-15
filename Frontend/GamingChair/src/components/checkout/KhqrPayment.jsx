import { useCallback, useEffect, useRef, useState } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { api, money } from '../../api/api'
import Button from '../ui/Button'
import Card from '../ui/Card'
import Notice from '../ui/Notice'

const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

// Shows the KHQR of one order, a countdown, a download button,
// and checks every 3 seconds if the customer has paid.
//  order   = the order that was just created (unpaid)
//  onPaid  = called after the payment is confirmed
//  onEdit  = called when the customer wants to change the order
export default function KhqrPayment({ order, customer, onPaid, onEdit }) {
  const [pay, setPay] = useState(null)     // { qr, amount, ... } from the server
  const [left, setLeft] = useState(0)      // seconds left
  const [paid, setPaid] = useState(false)
  const [err, setErr] = useState('')
  const endAt = useRef(0)
  const canvas = useRef(null)

  // 1) ask the server for the QR (it is made from the amount saved in the database)
  const createQr = useCallback(async () => {
    setErr('')
    try {
      const r = await api.createKhqr(order.id, customer.id)
      endAt.current = Date.now() + r.expires_in * 1000
      setLeft(r.expires_in)
      setPay(r)
      if (r.payment_status === 'paid') setPaid(true)
    } catch (e) { setErr(e.message) }
  }, [order.id, customer.id])
  useEffect(() => { createQr() }, [createQr])

  // 2) countdown
  useEffect(() => {
    if (!pay || paid) return
    const t = setInterval(() => setLeft(Math.max(0, Math.round((endAt.current - Date.now()) / 1000))), 1000)
    return () => clearInterval(t)
  }, [pay, paid])

  // 3) every 3 seconds: "has the customer paid?"
  const expired = !!pay && left === 0
  useEffect(() => {
    if (!pay || paid || expired) return
    const t = setInterval(async () => {
      try {
        const s = await api.paymentStatus(order.id, customer.id)
        if (s.payment_status === 'paid') setPaid(true)
      } catch { /* network problem → try again in 3 seconds */ }
    }, 3000)
    return () => clearInterval(t)
  }, [pay, paid, expired, order.id, customer.id])

  // 4) paid → show success for 2 seconds → go to the confirmation page
  useEffect(() => {
    if (!paid) return
    const t = setTimeout(onPaid, 2000)
    return () => clearTimeout(t)
  }, [paid])

  const download = () => {
    const a = document.createElement('a')
    a.href = canvas.current.toDataURL('image/png')
    a.download = `${order.order_number}-khqr.png`
    a.click()
  }

  if (paid) return (
    <Card className="text-center py-10">
      <div className="text-6xl">✅</div>
      <h2 className="text-2xl font-extrabold mt-3 mb-1">Payment successful!</h2>
      <p className="text-muted mt-0">Order {order.order_number} is paid. Taking you to your order…</p>
    </Card>
  )

  return (
    <Card className="text-center">
      <h3 className="mt-0">Scan to pay with KHQR</h3>
      {err && <Notice>{err}</Notice>}
      {!pay && !err && <p className="text-muted">Creating your QR…</p>}

      {pay && (<>
        <div className="relative w-60 max-w-full mx-auto">
          <QRCodeCanvas ref={canvas} value={pay.qr} size={512} marginSize={4}
            style={{ width: '100%', height: 'auto', borderRadius: 12, opacity: expired ? 0.15 : 1 }} />
          {expired && <div className="absolute inset-0 grid place-items-center font-bold text-lg">QR expired</div>}
        </div>

        <div className="mt-3 text-3xl font-extrabold text-[#9fe870]">{money(pay.amount)}</div>
        <div className="text-muted text-sm">Order {order.order_number}</div>

        {!expired ? (
          <p className={`mt-3 mb-0 font-semibold ${left <= 60 ? 'text-[#ff7b7b]' : ''}`}>⏱ Expires in {mmss(left)}</p>
        ) : (
          <Button onClick={createQr}>Generate new QR</Button>
        )}
        {!expired && <p className="text-muted text-sm mt-1">⏳ Waiting for payment… this page updates by itself.</p>}

        <div className="flex gap-2 justify-center flex-wrap">
          <Button small variant="ghost" onClick={download} disabled={expired}>⬇ Download QR</Button>
          <Button small variant="ghost" onClick={onEdit}>← Edit order</Button>
        </div>
      </>)}
    </Card>
  )
}
