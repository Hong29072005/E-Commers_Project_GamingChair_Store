import { useState } from 'react'
import { money } from '../api/api'
import { priceOf } from '../utils/priceOf'
import Page from '../components/ui/Page'
import Button from '../components/ui/Button'
import Price from '../components/ui/Price'
import SplitLayout from '../components/ui/SplitLayout'
import ImageGallery from '../components/product/ImageGallery'
import VariantPicker from '../components/product/VariantPicker'
import SpecsTable from '../components/product/SpecsTable'
import ReviewList from '../components/product/ReviewList'

export default function ProductPage({ id, data, cart }) {
  const p = data.products.find((x) => x.id === Number(id))
  const variants = data.variants.filter((v) => v.product_id === Number(id) && v.is_active)
  const [vid, setVid] = useState(null)
  const [msg, setMsg] = useState('')
  const [imgIdx, setImgIdx] = useState(0)
  if (!p) return <Page><p className="text-muted">Product not found.</p></Page>

  const variant = variants.find((v) => v.id === vid) ?? variants[0]
  const all = data.images.filter((i) => i.product_id === p.id)
  const imgs = (variant && all.filter((i) => i.variant_id === variant.id).length ? all.filter((i) => i.variant_id === variant.id) : all)
    .sort((a, b) => a.sort_order - b.sort_order)
  const reviews = data.reviews.filter((r) => r.product_id === p.id)
  const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null
  const specs = [
    ['Material', p.material], ['Max load', p.max_load_kg && `${p.max_load_kg} kg`],
    ['Recline', p.recline_angle], ['Armrests', p.armrest_type],
    ['Footrest', p.has_footrest ? 'Yes' : 'No'], ['Lumbar pillow', p.has_lumbar_pillow ? 'Yes' : 'No'],
    ['Headrest pillow', p.has_headrest_pillow ? 'Yes' : 'No'], ['SKU', p.sku],
  ].filter(([, v]) => v)

  const addToCart = async () => {
    try { await cart.add(p.id, variant?.id); setMsg('Added to cart ✓') } catch (e) { setMsg(e.message) }
  }

  return (
    <Page>
      <a href="#/" className="text-muted px-4 py-2 bg-[#0741ab] text-white rounded-md hover:bg-[#0a5bcf]">← Back</a>
      <SplitLayout>
        <ImageGallery product={p} imgs={imgs} imgIdx={imgIdx} setImgIdx={setImgIdx} />
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl text-black">{p.name}</h1>
          {avg && <p className="text-muted">★ {avg} ({reviews.length} reviews)</p>}
          <Price big current={money(priceOf(p, variant))}
            original={p.sale_price && money(Number(p.base_price) + Number(variant?.price_adjustment ?? 0))} />
          <p className="text-black">{p.description}</p>
          <div className="text-[#0741ab]">
          {variants.length > 0 && (
            <VariantPicker variants={variants} variant={variant} onPick={(v) => { setVid(v.id); setImgIdx(0) }} />
          )}
          </div>
          <Button disabled={variant && variant.stock_quantity < 1} onClick={addToCart}>Add to cart</Button>
          {msg && <p className="text-muted">{msg}</p>}
          <SpecsTable specs={specs} />
        </div>
      </SplitLayout>
      <ReviewList reviews={reviews} />
    </Page>
  )
}
