// One line "name ........ price". total = bigger last line without border
export default function SummaryRow({ total = false, children }) {
  return (
    <div className={`flex justify-between gap-3 py-1.5 ${total ? 'text-lg mt-1.5' : 'border-b border-line'}`}>
      {children}
    </div>
  )
}
