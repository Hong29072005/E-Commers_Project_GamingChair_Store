import { useState } from 'react'
import { api, money } from '../api/api'
import Page from '../components/ui/Page'
import Form from '../components/ui/Form'
import FieldRow from '../components/ui/FieldRow'
import Input from '../components/ui/Input'
import Textarea from '../components/ui/Textarea'
import Button from '../components/ui/Button'
import Notice from '../components/ui/Notice'
import SplitLayout from '../components/ui/SplitLayout'
import PaymentMethods from '../components/checkout/PaymentMethods'
import OrderSummary from '../components/checkout/OrderSummary'
import KhqrPayment from '../components/checkout/KhqrPayment'

export default function Checkout({ cart, customer, onPlaced }) {
  const [a, setA] = useState({
    full_name: `${customer.first_name} ${customer.last_name}`, phone: customer.phone || '',
    address_line1: '', address_line2: '', city: '', state: '', postal_code: '', country: 'Cambodia',
  })
  const [method, setMethod] = useState('cash_on_delivery')
  const [notes, setNotes] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [pending, setPending] = useState(null) // the order waiting for the KHQR payment
  const set = (k) => (e) => setA({ ...a, [k]: e.target.value })

  // order created and waiting for payment → show the QR next to the summary
  if (pending) {
    const editOrder = async () => {
      try { await api.cancelUnpaid(pending.id, customer.id); setPending(null) } catch (ex) { setErr(ex.message) }
    }
    return (
      <Page>
        <h1>Pay for your order</h1>
        {err && <Notice>{err}</Notice>}
        <SplitLayout>
          <KhqrPayment order={pending} customer={customer} onPaid={() => onPlaced(pending)} onEdit={editOrder} />
          <OrderSummary cart={cart} />
        </SplitLayout>
      </Page>
    )
  }

  if (cart.items.length === 0) return <Page><p className="text-muted">Your cart is empty. <a href="#/">Keep shopping</a></p></Page>

  const place = async (e) => {
    e.preventDefault()
    setErr(''); setBusy(true)
    try {
      const order = await api.checkout({
        customer_id: customer.id, cart_id: Number(localStorage.getItem('cart_id')),
        payment_method: method, notes: notes || null, address: a,
      })
      if (method === 'khqr') setPending(order) // KHQR → show the QR here
      else onPlaced(order)
    } catch (ex) { setErr(ex.message) } finally { setBusy(false) }
  }

  return (
    <Page>
      <h1>Checkout</h1>
      <SplitLayout>
        <Form onSubmit={place}>
          <h3>Shipping address</h3>
          <Input placeholder="Full name" value={a.full_name} onChange={set('full_name')} required />
          <Input placeholder="Phone" value={a.phone} onChange={set('phone')} required />
          <Input placeholder="Address line 1 (house, street)" value={a.address_line1} onChange={set('address_line1')} required />
          <Input placeholder="Address line 2 (optional)" value={a.address_line2} onChange={set('address_line2')} />
          <FieldRow>
            <Input placeholder="City" value={a.city} onChange={set('city')} required />
            <Input placeholder="Province / State" value={a.state} onChange={set('state')} />
          </FieldRow>
          <FieldRow>
            <Input placeholder="Postal code" value={a.postal_code} onChange={set('postal_code')} required />
            <Input placeholder="Country" value={a.country} onChange={set('country')} />
          </FieldRow>
          <PaymentMethods method={method} setMethod={setMethod} />
          <Textarea placeholder="Notes for the seller (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
          {err && <Notice>{err}</Notice>}
          <Button disabled={busy}>
            {busy ? 'Placing order…' : method === 'khqr' ? `Pay with KHQR · ${money(cart.total)}` : `Place order · ${money(cart.total)}`}
          </Button>
        </Form>
        <OrderSummary cart={cart} editable />
      </SplitLayout>
    </Page>
  )
}
