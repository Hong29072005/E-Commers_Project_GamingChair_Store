const METHODS = [
  ['cash_on_delivery', 'Cash on delivery'],
  ['khqr', 'KHQR (Bakong)'],
  ['aba_payway', 'ABA PayWay'],
  ['visa', 'Visa / Mastercard'],
]

export default function PaymentMethods({ method, setMethod }) {
  return (
    <>
      <h3>Payment method</h3>
      {METHODS.map(([v, label]) => (
        <label key={v} className="flex gap-2 items-center px-3.5 py-2.5 border border-line rounded-[10px] bg-surface">
          <input type="radio" name="pm" checked={method === v} onChange={() => setMethod(v)} /> {label}
        </label>
      ))}
    </>
  )
}
