import { useEffect, useRef, useState } from 'react'
import { useLang, setLang } from '../../i18n'

function Icon({ children }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"
      strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
      {children}
    </svg>
  )
}

const icons = {
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  mic: <><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M19 10v1a7 7 0 0 1-14 0v-1" /><path d="M12 18v4" /></>,
  search: <><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></>,
  globe: <><circle cx="12" cy="12" r="10" /><path d="M2 12h20" /><path d="M12 2a15 15 0 0 1 4 10 15 15 0 0 1-4 10 15 15 0 0 1-4-10 15 15 0 0 1 4-10Z" /></>,
  user: <><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5" /><path d="M21 12H9" /></>,
  cart: <><circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" /><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" /></>,
}

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-current'
const iconBtn = `relative flex h-11 min-w-11 items-center justify-center gap-1 rounded-full px-2 hover:bg-white/15 ${focus}`

export default function Header({ count, go, search, setSearch, customer, logout }) {
  const path = window.location.hash || '#/'
  const { lang, t } = useLang()
  const [showSearch, setShowSearch] = useState(false)
  const searchRef = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => { setMenuOpen(false); setSearch('') }

  useEffect(() => {
    if (showSearch) searchRef.current?.focus()
  }, [showSearch])

  const type = (value) => { setSearch(value); go('/shop') }

  // voice search: only in browsers that support it (e.g. Chrome)
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
  const listen = () => {
    const rec = new Recognition()
    rec.lang = lang === 'km' ? 'km-KH' : 'en-US'
    rec.onresult = (e) => type(e.results[0][0].transcript.replace(/[.។]$/, ''))
    rec.start()
  }

  const toggleSearch = () => {
    setMenuOpen(false)
    if (showSearch) setSearch('')
    setShowSearch(!showSearch)
  }

  const links = [
    { href: '#/', text: t.home },
    { href: '#/shop', text: t.shop },
    { href: '#/orders', text: t.orders },
  ]

  return (
    <header className={`sticky top-0 z-[5] shadow-md ${showSearch ? 'bg-[#87ceeb] text-[#0842a8]' : 'bg-[#0842a8] text-white'}`}>
      <div className="mx-auto flex max-w-7xl items-center gap-x-2 px-2 py-2 md:gap-x-8 sm:px-8">
        {!showSearch && (
          <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu" aria-expanded={menuOpen}
            className={`${iconBtn} md:hidden`}>
            <Icon>{menuOpen ? icons.close : icons.menu}</Icon>
          </button>
        )}

        <a href="#/" onClick={closeMenu} className={`shrink-0 rounded-full ${focus}`}>
          <img src="/LOGO ERGO LAB.png" alt="ERGO LAB" className="block h-12 w-12 min-w-12 object-contain" />
        </a>

        {showSearch ? (
          <div className="flex min-w-0 flex-1 items-center gap-2 text-slate-700">
            <Icon>{icons.search}</Icon>
            <input ref={searchRef} value={search} onChange={(e) => type(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && toggleSearch()}
              placeholder={t.search} aria-label={t.search}
              className="min-w-0 flex-1 bg-transparent py-2 text-slate-900 outline-none placeholder:text-slate-600" />
            {Recognition && (
              <button type="button" onClick={listen} aria-label="Voice search" className={iconBtn}>
                <Icon>{icons.mic}</Icon>
              </button>
            )}
          </div>
        ) : (
        <nav aria-label="Main" className="hidden gap-6 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setSearch('')}
              aria-current={path === l.href ? 'page' : undefined}
              className={`py-2 font-medium underline-offset-8 decoration-2 hover:underline ${path === l.href ? 'underline' : ''} ${focus}`}>
              {l.text}
            </a>
          ))}
        </nav>
        )}

        <div className="ml-auto flex items-center gap-1">
          {!showSearch && (
          <button type="button" onClick={() => setLang(lang === 'en' ? 'km' : 'en')}
            aria-label={lang === 'en' ? 'ប្តូរជាភាសាខ្មែរ' : 'Switch to English'} className={`${iconBtn} max-md:hidden`}>
            <Icon>{icons.globe}</Icon>
            <span className="text-sm font-medium">{lang === 'en' ? 'ខ្មែរ' : 'EN'}</span>
          </button>
          )}

          <button type="button" onClick={toggleSearch} aria-label={t.search} aria-expanded={showSearch} className={iconBtn}>
            <Icon>{icons.search}</Icon>
          </button>

          <a href={customer ? '#/orders' : '#/login'} className={iconBtn}
            aria-label={customer ? customer.first_name : t.login} title={customer ? customer.first_name : t.login}>
            <Icon>{icons.user}</Icon>
          </a>

          <a href="#/cart" aria-label={`${t.cart} (${count})`} className={iconBtn}>
            <Icon>{icons.cart}</Icon>
            {count > 0 && (
              <b className="absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-xs font-bold text-[#0842a8] ring-1 ring-[#0842a8]">
                {count > 99 ? '99+' : count}
              </b>
            )}
          </a>

          {customer && !showSearch && (
            <a href="#/" onClick={logout} aria-label={t.logout} title={t.logout} className={`${iconBtn} max-md:hidden`}>
              <Icon>{icons.logout}</Icon>
            </a>
          )}
        </div>
      </div>

      {menuOpen && !showSearch && (
        <nav aria-label="Mobile" className="flex flex-col border-t border-white/20 px-4 py-2 md:hidden">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={closeMenu}
              aria-current={path === l.href ? 'page' : undefined}
              className={`rounded-lg px-3 py-3 font-medium ${path === l.href ? 'bg-white/15' : ''}`}>
              {l.text}
            </a>
          ))}
          <button type="button" onClick={() => { setLang(lang === 'en' ? 'km' : 'en'); setMenuOpen(false) }}
            className="rounded-lg px-3 py-3 text-left font-medium">
            {lang === 'en' ? 'ភាសាខ្មែរ' : 'English'}
          </button>
          {customer && (
            <a href="#/" onClick={() => { closeMenu(); logout() }} className="rounded-lg px-3 py-3 font-medium">
              {t.logout}
            </a>
          )}
        </nav>
      )}
    </header>
  )
}