import { useSyncExternalStore } from 'react'

const words = {
  en: { home: 'Home', shop: 'Shop', orders: 'Orders', login: 'Log in', logout: 'Log out', cart: 'Cart', search: 'Search chairs…', noChairs: 'No chairs found.' },
  km: { home: 'ទំព័រដើម', shop: 'ហាង', orders: 'ការបញ្ជាទិញ', login: 'ចូលគណនី', logout: 'ចាកចេញ', cart: 'កន្ត្រក', search: 'ស្វែងរកកៅអី…', noChairs: 'រកមិនឃើញកៅអីទេ។' },
}

let lang = localStorage.getItem('lang') || 'en'
const listeners = new Set()

export function setLang(next) {
  lang = next
  localStorage.setItem('lang', next)
  document.documentElement.lang = next
  listeners.forEach((fn) => fn())
}

export function useLang() {
  const current = useSyncExternalStore(
    (fn) => { listeners.add(fn); return () => listeners.delete(fn) },
    () => lang
  )
  return { lang: current, t: words[current] || words.en }
}