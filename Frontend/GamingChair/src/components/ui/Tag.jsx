// Small colored status label: paid, pending, cancelled ...
// (full class names are written out so Tailwind can find them)
const colors = {
  paid: 'bg-[#1d4d2a]',
  delivered: 'bg-[#1d4d2a]',
  pending: 'bg-[#5a4a14]',
  unpaid: 'bg-[#5a4a14]',
  cancelled: 'bg-[#5a1d1d]',
  failed: 'bg-[#5a1d1d]',
}

export default function Tag({ status, children }) {
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs capitalize ${colors[status] ?? 'bg-[#2b3142]'}`}>
      {children}
    </span>
  )
}
