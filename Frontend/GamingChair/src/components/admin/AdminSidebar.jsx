const PATHS = {
  dashboard: 'm3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  products: 'M21 8l-9-5-9 5v8l9 5 9-5V8ZM3 8l9 5 9-5M12 13v8',
  orders: 'M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4ZM3 6h18M16 10a4 4 0 0 1-8 0',
  shop: 'M3 9l1-5h16l1 5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM5 12v9h14v-9',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
}

const Icon = ({ name }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
    strokeLinejoin="round" className="h-5 w-5 shrink-0" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
)

const TABS = [
  ['dashboard', 'Dashboard'],
  ['orders', 'Orders'],
  ['products', 'Products & stock'],
]

const item = 'flex items-center gap-3 rounded-xl border-0 px-4 py-3 text-left font-[inherit] cursor-pointer transition'
const idle = 'bg-transparent text-blue-100 hover:bg-white/10 hover:text-white'
const active = 'bg-[#0a6cff] text-white font-semibold shadow-lg'

export default function AdminSidebar({ tab, setTab, onLogout }) {
  return (
    <aside className="sticky top-0 flex h-screen flex-col gap-2 overflow-y-auto border-r border-blue-800 bg-gradient-to-b from-[#0842a8] via-[#0a3d9c] to-[#0a5be0] px-3.5 py-6
      max-[760px]:static max-[760px]:h-auto max-[760px]:flex-row max-[760px]:flex-wrap">
      <div className="mb-5 flex justify-center max-[760px]:mb-0 max-[760px]:w-full">
        <img src="/LOGO ERGO LAB.png" alt="ERGO LAB" className="h-20 w-auto max-[760px]:h-12" />
      </div>

      {TABS.map(([key, label]) => (
        <button key={key} type="button" onClick={() => setTab(key)}
          aria-current={tab === key ? 'page' : undefined}
          className={`${item} ${tab === key ? active : idle}`}>
          <Icon name={key} /> {label}
        </button>
      ))}

      <a href="#/" className={`${item} ${idle}`}><Icon name="shop" /> View shop</a>
      <button type="button" onClick={onLogout} className={`${item} ${idle}`}><Icon name="logout" /> Log out</button>

      <div className="mt-auto px-2 pt-4 max-[760px]:hidden">
        {/* put a transparent chair picture at public/admin-chair.png */}
        <img src="/admin-chair.png" alt="" className="mx-auto max-h-48 w-full object-contain"
          onError={(e) => { e.currentTarget.style.display = 'none' }} />
        <p className="mt-3 text-lg font-bold leading-snug text-white">Work Smarter.<br />Sit Better.</p>
        <span className="mt-2 block h-1 w-12 rounded bg-sky-300" />
      </div>
    </aside>
  )
}