// [value, label, logo]
const METHODS = [
  ['cash_on_delivery', 'Cash on delivery', '/delivery.png'],
  ['khqr', 'KHQR (Bakong)', '/khqr.png'],
]

export default function PaymentMethods({ method, setMethod }) {
  return (
    <>
      {METHODS.map(([v, label, logo]) => (
        <label key={v} className="flex gap-2 items-center px-3.5 py-2.5 border border-line rounded-[10px] bg-surface cursor-pointer">
          <input type="radio" name="pm" checked={method === v} onChange={() => setMethod(v)} />
          <img src={logo} alt="" className="h-7 w-auto" />
          {label}
        </label>
      ))}
    </>
  )
}