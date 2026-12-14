function Icon({ children }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 shrink-0" aria-hidden="true">
      {children}
    </svg>
  )
}

const ICONS = {
  dashboard: (
    <Icon>
      <rect width="7" height="9" x="3" y="3" rx="1" /><rect width="7" height="5" x="14" y="3" rx="1" />
      <rect width="7" height="9" x="14" y="12" rx="1" /><rect width="7" height="5" x="3" y="16" rx="1" />
    </Icon>
  ),
  products: (
    <Icon>
      <path d="m7.5 4.27 9 5.15" />
      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
      <path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" />
    </Icon>
  ),
  orders: (
    <Icon>
      <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="M12 11h4" /><path d="M12 16h4" /><path d="M8 11h.01" /><path d="M8 16h.01" />
    </Icon>
  ),
  shop: (
    <Icon><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></Icon>
  ),
  logout: (
    <Icon><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" x2="9" y1="12" y2="12" /></Icon>
  ),
  admin: (
    <Icon>
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="m9 12 2 2 4-4" />
    </Icon>
  ),
}

// [key, label, icon color, active background]
const TABS = [
  ['dashboard', 'Dashboard', 'text-sky-400', 'bg-sky-400/15'],
  ['products', 'Products & stock', 'text-amber-400', 'bg-amber-400/15'],
  ['orders', 'Orders', 'text-emerald-400', 'bg-emerald-400/15'],
]
const item = 'flex items-center gap-2.5 text-left bg-transparent border-0 text-inherit px-3 py-2.5 rounded-lg cursor-pointer font-[inherit] hover:bg-[#232a3a]'

export default function AdminSidebar({ tab, setTab, onLogout }) {
  return (
    <aside className="bg-surface border-r border-line px-3.5 py-5 flex flex-col gap-1.5 sticky top-0 h-screen
      max-[760px]:static max-[760px]:h-auto max-[760px]:flex-row max-[760px]:flex-wrap">
      <div className="flex items-center gap-2.5 font-extrabold text-xl mb-3.5">
        <span className="text-violet-400">{ICONS.admin}</span> Admin
      </div>

      {TABS.map(([k, label, iconColor, activeBg]) => (
        <button key={k} onClick={() => setTab(k)}
          className={`${item} ${tab === k ? `${activeBg} text-white font-semibold` : ''}`}>
          <span className={iconColor}>{ICONS[k]}</span> {label}
        </button>
      ))}

      <a href="#/" className={item}><span className="text-cyan-400">{ICONS.shop}</span> View shop</a>
      <button className={item} onClick={onLogout}><span className="text-rose-400">{ICONS.logout}</span> Log out</button>
    </aside>
  )
}