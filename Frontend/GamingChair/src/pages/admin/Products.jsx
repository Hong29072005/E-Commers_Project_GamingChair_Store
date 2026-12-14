import { useCallback, useEffect, useState } from 'react'
import { api } from '../../api/api'
import { adm } from '../../api/adminApi'
import Notice from '../../components/ui/Notice'
import Button from '../../components/ui/Button'
import SearchInput from '../../components/ui/SearchInput'
import Table from '../../components/ui/Table'
import ProductRow from '../../components/admin/ProductRow'
import ProductForm from '../../components/admin/ProductForm'

export default function Products() {
  const [list, setList] = useState(null)
  const [cats, setCats] = useState([])
  const [brands, setBrands] = useState([])
  const [open, setOpen] = useState(null)
  const [form, setForm] = useState(null) // null | {} (new) | product (edit)
  const [q, setQ] = useState('')
  const [err, setErr] = useState('')

  const reload = useCallback(async () => {
    try { const [p, c, b] = await Promise.all([adm.products(), api.categories(), api.brands()]); setList(p); setCats(c); setBrands(b) }
    catch (e) { setErr(e.message) }
  }, [])
  useEffect(() => { reload() }, [reload])

  const del = async (p) => {
    if (!confirm(`Delete "${p.name}" with all its colors and photos?`)) return
    try { await adm.deleteProduct(p.id); reload() } catch (e) { alert(e.message) }
  }
  const quickAdd = async (kind) => {
    const name = prompt(`New ${kind} name:`); if (!name) return
    try { await (kind === 'category' ? adm.createCategory(name) : adm.createBrand(name)); reload() } catch (e) { alert(e.message) }
  }

  if (err) return <Notice>{err}</Notice>
  if (!list) return <p className="text-muted">Loading…</p>
  const shown = list.filter((p) => (p.name + p.sku).toLowerCase().includes(q.toLowerCase()))

  return (
    <>
      <div className="flex gap-2.5 flex-wrap mb-4 items-center">
        <SearchInput className="min-w-[180px]" placeholder="Search products…" value={q} onChange={(e) => setQ(e.target.value)} />
        <Button variant="ghost" small onClick={() => quickAdd('category')}>+ Category</Button>
        <Button variant="ghost" small onClick={() => quickAdd('brand')}>+ Brand</Button>
        <Button small onClick={() => setForm({})}>+ Add product</Button>
      </div>
      <Table>
        <thead><tr><th></th><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr></thead>
        <tbody>
          {shown.length === 0 && <tr><td colSpan="6" className="text-muted">No products yet. Click “+ Add product”.</td></tr>}
          {shown.map((p) => (
            <ProductRow key={p.id} p={p} reload={reload} open={open === p.id}
              onToggle={() => setOpen(open === p.id ? null : p.id)}
              onEdit={() => setForm(p)} onDelete={() => del(p)} />
          ))}
        </tbody>
      </Table>
      {form && <ProductForm product={form.id ? form : null} categories={cats} brands={brands} onClose={() => setForm(null)} onSaved={() => { setForm(null); reload() }} />}
    </>
  )
}
