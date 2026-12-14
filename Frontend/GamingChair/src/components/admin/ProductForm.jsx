import { useState } from 'react'
import { adm } from '../../api/adminApi'
import { slugify } from '../../utils/slugify'
import { emptyVariant } from '../../utils/emptyVariant'
import { MAX_UPLOAD, shrinkImage } from '../../utils/shrinkImage'
import Input from '../ui/Input'
import Select from '../ui/Select'
import Textarea from '../ui/Textarea'
import Button from '../ui/Button'
import Notice from '../ui/Notice'
import FieldRow from '../ui/FieldRow'
import Modal from './Modal'
import PhotoPicker from './PhotoPicker'
import ColorsEditor from './ColorsEditor'

// Add / edit product popup
export default function ProductForm({ product, categories, brands, onSaved, onClose }) {
  const editing = !!product
  const [f, setF] = useState(() => product ? {
    name: product.name, slug: product.slug, sku: product.sku, category_id: product.category_id ?? '', brand_id: product.brand_id ?? '',
    description: product.description ?? '', material: product.material ?? '', max_load_kg: product.max_load_kg ?? '',
    recline_angle: product.recline_angle ?? '', armrest_type: product.armrest_type ?? '',
    has_footrest: !!product.has_footrest, has_lumbar_pillow: !!product.has_lumbar_pillow, has_headrest_pillow: !!product.has_headrest_pillow,
    base_price: product.base_price, sale_price: product.sale_price ?? '',
  } : {
    name: '', slug: '', sku: '', category_id: '', brand_id: '', description: '', material: '', max_load_kg: '', recline_angle: '',
    armrest_type: '', has_footrest: false, has_lumbar_pillow: false, has_headrest_pillow: false, base_price: '', sale_price: '',
  })
  const [variants, setVariants] = useState([emptyVariant()])
  const [photos, setPhotos] = useState([]) // [{ file, url }]
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const pickPhotos = async (e) => {
    const picked = [...e.target.files]; e.target.value = ''
    setErr('')
    try {
      const ready = []
      for (const f of picked) {
        const small = await shrinkImage(f)
        if (small.size > MAX_UPLOAD) { setErr(`"${f.name}" is still bigger than 2 MB after resizing. Please choose another photo.`); continue }
        ready.push({ file: small, url: URL.createObjectURL(small) })
      }
      setPhotos((p) => [...p, ...ready])
    } catch { setErr('Could not read that photo. Please choose a JPG, PNG or WEBP file.') }
  }
  const removePhoto = (i) => { URL.revokeObjectURL(photos[i].url); setPhotos(photos.filter((_, n) => n !== i)) }
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const setV = (i, k, v) => setVariants(variants.map((x, n) => (n === i ? { ...x, [k]: v } : x)))

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true)
    const nullIfEmpty = (v) => (v === '' ? null : v)
    const payload = {
      ...f, slug: f.slug || slugify(f.name),
      category_id: nullIfEmpty(f.category_id), brand_id: nullIfEmpty(f.brand_id), max_load_kg: nullIfEmpty(f.max_load_kg),
      sale_price: nullIfEmpty(f.sale_price), description: nullIfEmpty(f.description), material: nullIfEmpty(f.material),
      recline_angle: nullIfEmpty(f.recline_angle), armrest_type: nullIfEmpty(f.armrest_type),
    }
    try {
      let saved
      if (editing) saved = await adm.updateProduct(product.id, payload)
      else saved = await adm.createProduct({ ...payload, variants: variants.filter((v) => v.color_name).map((v) => ({
        ...v, sku: v.sku || `${f.sku}-${slugify(v.color_name).toUpperCase()}`, price_adjustment: Number(v.price_adjustment || 0), stock_quantity: Number(v.stock_quantity || 0),
      })) })

      // the product is saved; now upload the chosen photos (first one becomes the cover)
      const failed = []
      for (const { file } of photos) {
        const form = new FormData(); form.append('image', file)
        try { await adm.uploadImage(saved.id, form) } catch (ex) { failed.push(`${file.name}: ${ex.message}`) }
      }
      if (failed.length) alert(`Product saved, but some photos failed:\n${failed.join('\n')}\n\nYou can add them again under "Stock & photos".`)
      photos.forEach((p) => URL.revokeObjectURL(p.url))
      onSaved()
    } catch (ex) { setErr(ex.message) } finally { setBusy(false) }
  }

  return (
    <Modal onClose={onClose} onSubmit={submit}>
      <h2>{editing ? `Edit: ${product.name}` : 'Add product'}</h2>
      <FieldRow>
        <Input placeholder="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value, slug: editing ? f.slug : slugify(e.target.value) })} required />
        <Input placeholder="SKU (e.g. CHAIR-001)" value={f.sku} onChange={set('sku')} required />
      </FieldRow>
      <Input placeholder="Slug" value={f.slug} onChange={set('slug')} required />
      <FieldRow>
        <Select value={f.category_id} onChange={set('category_id')}><option value="">No category</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
        <Select value={f.brand_id} onChange={set('brand_id')}><option value="">No brand</option>{brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select>
      </FieldRow>
      <FieldRow>
        <Input type="number" step="0.01" min="0" placeholder="Base price ($)" value={f.base_price} onChange={set('base_price')} required />
        <Input type="number" step="0.01" min="0" placeholder="Sale price ($, optional)" value={f.sale_price} onChange={set('sale_price')} />
      </FieldRow>
      <FieldRow>
        <Input placeholder="Material" value={f.material} onChange={set('material')} />
        <Input type="number" placeholder="Max load (kg)" value={f.max_load_kg} onChange={set('max_load_kg')} />
      </FieldRow>
      <FieldRow>
        <Input placeholder="Recline angle (e.g. 90°–155°)" value={f.recline_angle} onChange={set('recline_angle')} />
        <Input placeholder="Armrest type (e.g. 4D)" value={f.armrest_type} onChange={set('armrest_type')} />
      </FieldRow>
      <Textarea placeholder="Description" value={f.description} onChange={set('description')} />
      <div className="flex gap-[18px] flex-wrap">
        <label><input type="checkbox" checked={f.has_footrest} onChange={set('has_footrest')} /> Footrest</label>
        <label><input type="checkbox" checked={f.has_lumbar_pillow} onChange={set('has_lumbar_pillow')} /> Lumbar pillow</label>
        <label><input type="checkbox" checked={f.has_headrest_pillow} onChange={set('has_headrest_pillow')} /> Headrest pillow</label>
      </div>

      <PhotoPicker photos={photos} onPick={pickPhotos} onRemove={removePhoto} editing={editing} />

      {!editing && <ColorsEditor variants={variants} setVariants={setVariants} setV={setV} />}

      {err && <Notice>{err}</Notice>}
      <FieldRow>
        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
        <Button disabled={busy}>{busy ? 'Saving…' : 'Save product'}</Button>
      </FieldRow>
    </Modal>
  )
}
