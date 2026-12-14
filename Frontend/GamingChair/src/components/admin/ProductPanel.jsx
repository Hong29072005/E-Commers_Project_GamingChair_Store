import { useState } from 'react'
import { imageSrc } from '../../api/api'
import { adm } from '../../api/adminApi'
import { slugify } from '../../utils/slugify'
import { emptyVariant } from '../../utils/emptyVariant'
import { MAX_UPLOAD, shrinkImage } from '../../utils/shrinkImage'
import Panel from '../ui/Panel'
import Notice from '../ui/Notice'
import Input from '../ui/Input'
import Button from '../ui/Button'
import GridRow from '../ui/GridRow'
import VariantRow from './VariantRow'
import { ImageBox, UploadBox } from './ImageBox'

// "Stock & photos" panel that opens under a product row
export default function ProductPanel({ p, reload }) {
  const [err, setErr] = useState('')
  const [nv, setNv] = useState(emptyVariant())
  const run = async (fn) => { setErr(''); try { await fn(); await reload() } catch (e) { setErr(e.message) } }

  const addVariant = (e) => {
    e.preventDefault()
    run(async () => {
      await adm.createVariant(p.id, { ...nv, sku: nv.sku || `${p.sku}-${slugify(nv.color_name).toUpperCase()}`, price_adjustment: Number(nv.price_adjustment || 0), stock_quantity: Number(nv.stock_quantity || 0) })
      setNv(emptyVariant())
    })
  }
  const upload = async (e) => {
    const file = e.target.files[0]; const variant = e.target.dataset.variant
    e.target.value = ''
    if (!file) return
    setErr('')
    try {
      const small = await shrinkImage(file)
      if (small.size > MAX_UPLOAD) { setErr('This photo is still bigger than 2 MB after resizing. Please choose another one.'); return }
      const form = new FormData(); form.append('image', small)
      if (variant) form.append('variant_id', variant)
      await run(() => adm.uploadImage(p.id, form))
    } catch { setErr('Could not read that photo. Please choose a JPG, PNG or WEBP file.') }
  }

  return (
    <Panel>
      {err && <Notice>{err}</Notice>}
      <h4 className="my-2">Colors &amp; stock</h4>
      {p.variant.length === 0 && <p className="text-muted">No colors yet. Add one below so customers can buy this chair.</p>}
      {p.variant.map((v) => <VariantRow key={v.id} v={v} run={run} />)}
      <GridRow as="form" add onSubmit={addVariant}>
        <Input compact placeholder="New color name" value={nv.color_name} onChange={(e) => setNv({ ...nv, color_name: e.target.value })} required />
        <Input compact className="p-0.5! h-[38px]!" type="color" value={nv.color_hex} onChange={(e) => setNv({ ...nv, color_hex: e.target.value })} />
        <Input compact type="number" min="0" placeholder="Stock" value={nv.stock_quantity} onChange={(e) => setNv({ ...nv, stock_quantity: e.target.value })} />
        <Input compact type="number" step="0.01" placeholder="Price +/−" value={nv.price_adjustment} onChange={(e) => setNv({ ...nv, price_adjustment: e.target.value })} />
        <Button small>+ Add color</Button>
      </GridRow>

      <h4 className="my-2">Photos</h4>
      <div className="flex gap-2.5 flex-wrap">
        {p.images.map((i) => (
          <ImageBox key={i.id} src={imageSrc(i.image_url)} onRemove={() => confirm('Delete this photo?') && run(() => adm.deleteImage(i.id))} />
        ))}
        <UploadBox>＋ Upload<input type="file" accept="image/*" hidden onChange={upload} /></UploadBox>
      </div>
      <p className="text-muted">JPG, PNG, WEBP or GIF. Big photos are resized automatically. The first photo is the cover.</p>
    </Panel>
  )
}
