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

// section title with a solid colored icon badge
function SectionTitle({ color, icon, children }) {
  return (
    <h3 className="flex items-center gap-3 text-xl font-bold">
      <span className={`grid place-items-center w-9 h-9 rounded-full text-white ${color}`}>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" aria-hidden="true">
          {icon}
        </svg>
      </span>
      {children}
    </h3>
  )
}

const PIN = (<><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>)
const WALLET = (<><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" /><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" /></>)

export default function Checkout({ cart, customer, onPlaced }) {
  const [a, setA] = useState({
    full_name: `${customer.first_name} ${customer.last_name}`, phone: customer.phone || '',
    address_line1: '', address_line2: '', city: '', state: '', postal_code: '', country: 'Cambodia',
  })
  const [method, setMethod] = useState('cash_on_delivery')
  const [notes, setNotes] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setA({ ...a, [k]: e.target.value })

  if (cart.items.length === 0) return (
    <Page>
      <p className="rounded-lg border border-amber-500 bg-amber-500/15 px-4 py-3 text-amber-600">
        Your cart is empty. <a href="#/" className="font-semibold underline">Keep shopping</a>
      </p>
    </Page>
  )

  const place = async (e) => {
    e.preventDefault()
    setErr(''); setBusy(true)
    try {
      const order = await api.checkout({
        customer_id: customer.id, cart_id: Number(localStorage.getItem('cart_id')),
        payment_method: method, notes: notes || null, address: a,
      })
      onPlaced(order)
    } catch (ex) { setErr(ex.message) } finally { setBusy(false) }
  }

  return (
    <Page>
      <h1 className="border-l-4 border-accent pl-3 text-3xl font-extrabold">Checkout</h1>
      <SplitLayout>
        <Form onSubmit={place}>
          {/* address (blue) */}
          <div className="flex flex-col gap-3 rounded-xl border-2 border-sky-500 bg-sky-500/10 p-4">
            <SectionTitle color="bg-sky-500" icon={PIN}>Shipping address</SectionTitle>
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
          </div>

          {/* payment (green) */}
          <div className="flex flex-col gap-3 rounded-xl border-2 border-emerald-500 bg-emerald-500/10 p-4">
            <SectionTitle color="bg-emerald-500" icon={WALLET}>Payment method</SectionTitle>
            <PaymentMethods method={method} setMethod={setMethod} />
            <Textarea placeholder="Notes for the seller (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          {err && (
            <div className="rounded-lg border border-rose-500 bg-rose-500/15 text-rose-500">
              <Notice>{err}</Notice>
            </div>
          )}

          {/* the [&>button] classes color the Place order button without editing Button.jsx */}
          <div className="[&>button]:w-full [&>button]:bg-emerald-500 [&>button]:text-white [&>button]:font-bold [&>button:hover]:bg-emerald-600">
            <Button disabled={busy}>{busy ? 'Placing order…' : `Place order · ${money(cart.total)}`}</Button>
          </div>
        </Form>

        {/* order summary (accent) */}
        <div className="h-fit rounded-xl border-2 border-accent border-t-8 bg-accent/10 p-4">
          <OrderSummary cart={cart} />
        </div>
      </SplitLayout>
    </Page>
  )
}