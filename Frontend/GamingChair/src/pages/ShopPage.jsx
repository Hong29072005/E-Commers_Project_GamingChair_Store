import ProductCard from '../components/shop/ProductCard'
import { useLang } from '../i18n'

export default function ShopPage({ products = [], images = [], variants = [], search = '' }) {
  const { t } = useLang()
  const list = products.filter((p) =>
    String(p.name || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="mx-auto max-w-6xl p-4">
      <h1 className="mb-4 text-2xl font-bold text-black">{t.shop}</h1>
      {list.length === 0 && <p>{t.noChairs}</p>}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {list.map((p) => (
          <ProductCard
            key={p.id}
            p={p}
            image={images
              .filter((i) => String(i.product_id) === String(p.id))
              .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))[0]?.image_url}
            variants={variants.filter((v) => String(v.product_id) === String(p.id) && v.is_active)}
          />
        ))}
      </div>
    </div>
  )
}