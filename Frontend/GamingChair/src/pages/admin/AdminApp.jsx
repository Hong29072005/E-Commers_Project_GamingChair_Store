import { useEffect, useState } from 'react'
import { getToken } from '../../api/adminApi'
import AdminSidebar from '../../components/admin/AdminSidebar'
import AdminLogin from './AdminLogin'
import Dashboard from './Dashboard'
import Products from './Products'
import AdminOrders from './AdminOrders'

export default function AdminApp() {
  const [authed, setAuthed] = useState(!!getToken())
  const [tab, setTab] = useState('dashboard')
  useEffect(() => {
    const out = () => setAuthed(false)
    window.addEventListener('admin-logout', out)
    return () => window.removeEventListener('admin-logout', out)
  }, [])

  if (!authed) return <AdminLogin onDone={() => setAuthed(true)} />
  return (
    <div className="grid grid-cols-[220px_1fr] max-[760px]:grid-cols-1 min-h-screen">
      <AdminSidebar tab={tab} setTab={setTab} onLogout={() => { localStorage.removeItem('admin_token'); setAuthed(false) }} />
      <section className="px-7 py-6 overflow-x-auto">
       {tab !== 'dashboard' && (
  <h1>{tab === 'products' ? 'Products & stock' : 'Orders'}</h1>
)}
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'products' && <Products />}
        {tab === 'orders' && <AdminOrders />}
      </section>
    </div>
  )
}
