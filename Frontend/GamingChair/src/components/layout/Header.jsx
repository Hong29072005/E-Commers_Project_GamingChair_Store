import SearchInput from '../ui/SearchInput'

// small helper so each icon doesn't repeat the same SVG attributes
function Icon({ children, className = 'w-5 h-5' }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {children}
    </svg>
  )
}

const ShopIcon = (props) => (
  <Icon {...props}>
    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
    <path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" />
  </Icon>
)
const UserIcon = (props) => (
  <Icon {...props}><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></Icon>
)
const LogInIcon = (props) => (
  <Icon {...props}><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" x2="3" y1="12" y2="12" /></Icon>
)
const LogOutIcon = (props) => (
  <Icon {...props}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" x2="9" y1="12" y2="12" /></Icon>
)
const PackageIcon = (props) => (
  <Icon {...props}>
    <path d="m7.5 4.27 9 5.15" />
    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
    <path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" />
  </Icon>
)

const link = 'flex items-center gap-2 uppercase text-sm font-medium'
// text labels are hidden on phones and tablets (icons only), shown on large screens
const lbl = 'hidden lg:inline'

export default function Header({ count, go, search, setSearch, customer, logout }) {
  return (
    <header className="sticky top-0 z-[5] flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-surface px-4 py-2 sm:px-8 md:gap-4">
      <a href="#/" onClick={() => go('/')} className="shrink-0">
        <img src="/LOGO ERGO LAB.png" alt="GamingChair" className="h-12 w-auto sm:h-16 lg:h-24" />
      </a>

      {/* phone: full-width second row. tablet and up: sits between logo and nav */}
      <div className="order-last w-full md:order-none md:w-auto md:flex-1 md:max-w-xl [&_input]:w-full">
        <SearchInput placeholder="Search chairs…" value={search}
          onChange={(e) => { setSearch(e.target.value); go('/') }} />
      </div>

      <nav className="ml-auto flex items-center gap-3 sm:gap-4">
        <a href="#/" onClick={() => { setSearch(''); go('/') }} className={link} aria-label="Shop">
          <ShopIcon className="w-6 h-6 text-sky-500 lg:w-5 lg:h-5" /> <span className={lbl}>Shop</span>
        </a>

        {customer ? (<>
          <a href="#/orders" className={link} aria-label="Orders">
            <PackageIcon className="w-6 h-6 text-amber-500 lg:w-5 lg:h-5" /> <span className={lbl}>Orders</span>
          </a>
          <a href="#/" onClick={logout} className={link} aria-label="Log out">
            <LogOutIcon className="w-6 h-6 text-rose-500 lg:w-5 lg:h-5" /> <span className={lbl}>Log out</span>
          </a>
        </>) : (
          <a href="#/login" className={link} aria-label="Log in">
            <LogInIcon className="w-6 h-6 text-emerald-500 lg:w-5 lg:h-5" /> <span className={lbl}>Log in</span>
          </a>
        )}

        <a href="#/cart" className="flex items-center gap-2" aria-label={`Cart, ${count} items`}>
          <span className="relative">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
              <circle cx="8" cy="21" r="1" />
              <circle cx="19" cy="21" r="1" />
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            </svg>
            {count > 0 && (
              <b className="absolute -top-2 -right-2 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-bold text-white">
                {count > 99 ? '99+' : count}
              </b>
            )}
          </span>
          <span className={lbl}>Cart</span>
        </a>

        {customer && (
          <span className="flex items-center gap-2 text-muted">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-white">
              <UserIcon className="w-4 h-4" />
            </span>
            <span className="hidden xl:inline">{customer.first_name}</span>
          </span>
        )}
      </nav>
    </header>
  )
}