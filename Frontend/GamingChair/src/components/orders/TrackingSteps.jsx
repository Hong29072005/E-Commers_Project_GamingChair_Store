const STEPS = ['បានបញ្ជាទិញ', 'បានបញ្ជាក់', 'កំពុងរៀបចំ', 'កំពុងដឹក', 'បានដល់']

// order status -> last finished step
const STEP_OF = { pending: 0, paid: 1, processing: 2, shipped: 3, delivered: 4, completed: 4 }

export default function TrackingSteps({ order }) {
  const status = String(order?.status || 'pending').toLowerCase()

  if (status === 'cancelled') {
    return <p className="my-4 font-semibold text-red-600">ការបញ្ជាទិញនេះត្រូវបានលុបចោល</p>
  }

  const current = STEP_OF[status] ?? 0

  return (
    <div className="my-4">
      <ol className="flex">
        {STEPS.map((label, i) => {
          const done = i <= current
          return (
            <li key={label} aria-current={i === current ? 'step' : undefined} className="relative flex-1 text-center">
              {i > 0 && (
                <span className={`absolute right-1/2 top-4 h-1 w-full ${done ? 'bg-[#0842a8]' : 'bg-slate-300'}`} />
              )}
              <span className={`relative mx-auto grid h-9 w-9 place-items-center rounded-full text-sm font-bold ${
                done ? 'bg-[#0842a8] text-white' : 'bg-slate-200 text-slate-600'
              }`}>
                {done ? '✓' : i + 1}
              </span>
              <p className={`mt-2 text-xs sm:text-sm ${i === current ? 'font-bold' : ''}`}>{label}</p>
            </li>
          )
        })}
      </ol>
      {order?.tracking_number && (
        <p className="mt-3 text-sm">លេខតាមដាន៖ <b>{order.tracking_number}</b></p>
      )}
    </div>
  )
}