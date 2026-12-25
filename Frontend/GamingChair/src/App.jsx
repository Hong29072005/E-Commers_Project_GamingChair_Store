
import { useEffect, useState } from 'react'
import { api } from './api/api'
import { useCart } from './hooks/useCart'
import Header from './components/layout/Header'
import Page from './components/ui/Page'
import Notice from './components/ui/Notice'
import Shop from './pages/Shop'
import ProductPage from './pages/ProductPage'
import CartPage from './pages/CartPage'
import Account from './pages/Account'
import Checkout from './pages/Checkout'
import Orders from './pages/Orders'
import AdminApp from './pages/admin/AdminApp'
import ShopPage from './pages/ShopPage'

import Footer from './components/layout/Footer'
if (route.startsWith('/admin')) return <div className="admin-page"><AdminApp /></div>

export default function App() {
  const [route, setRoute] = useState(location.hash.slice(1) || '/')
  const [search, setSearch] = useState('')
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const cart = useCart()
  const [customer, setCustomer] = useState(() => JSON.parse(localStorage.getItem('customer') || 'null'))
  const [placed, setPlaced] = useState('')

  const login = (c) => { localStorage.setItem('customer', JSON.stringify(c)); setCustomer(c); go(localStorage.getItem('after_login') || '/'); localStorage.removeItem('after_login') }
  const logout = () => { localStorage.removeItem('customer'); setCustomer(null) }
  const onPlaced = (order) => { cart.reset(); setPlaced(order.order_number); go('/orders') }

  useEffect(() => {
    const on = () => setRoute(location.hash.slice(1) || '/')
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const go = (path) => { location.hash = path }

  useEffect(() => {
    Promise.all([api.products(), api.categories(), api.brands(), api.variants(), api.images(), api.reviews()])
      .then(([products, categories, brands, variants, images, reviews]) =>
        setData({ products, categories, brands, variants, images, reviews }))
      .catch((e) => setError(`Cannot reach the backend: ${e.message}. Is "php artisan serve" running?`))
  }, [])

  if (route.startsWith('/admin')) return <div className="admin-page"><AdminApp /></div>

  let page
  if (error) page = <Page><Notice>{error}</Notice></Page>
  else if (!data) page = <Page><p className="text-muted">Loading…</p></Page>
  else if (route.startsWith('/product/')) page = <ProductPage id={route.split('/')[2]} data={data} cart={cart} />
  else if (route === '/cart') page = <CartPage cart={cart} />
  else if (route === '/login') page = <Account onLogin={login} />
  else if (route === '/checkout') {
    if (!customer) { localStorage.setItem('after_login', '/checkout'); page = <Account onLogin={login} /> }
    else page = <Checkout cart={cart} customer={customer} onPlaced={onPlaced} />
  }
  else if (route === '/orders') {
    if (!customer) { localStorage.setItem('after_login', '/orders'); page = <Account onLogin={login} /> }
    else page = <Orders customer={customer} highlight={placed} />
  }
else if (route === '/shop') page = <ShopPage products={data.products} images={data.images} variants={data.variants} search={search} />
  else page = <Shop data={data} search={search} />

  return (<>
   <div className="flex min-h-screen flex-col">
      <Header
        count={cart.count} go={go} search={search} setSearch={setSearch} customer={customer} logout={logout} />
      <main className="flex-1">{page}</main>
      <Footer />
    </div>
  </>);


}

