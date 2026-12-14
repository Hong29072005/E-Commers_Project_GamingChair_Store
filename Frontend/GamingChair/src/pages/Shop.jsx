import { useMemo, useState } from 'react'
import Page from '../components/ui/Page'
import ProductCard from '../components/shop/ProductCard'
import ShopFilters from '../components/shop/ShopFilters'
import HeroSlider from '../components/Home/HeroSlider'
import Footer from '../components/layout/Footer'

export default function Shop({ data, search }) {
  const [cat, setCat] = useState('')
  const [brand, setBrand] = useState('')
  const [sort, setSort] = useState('')

  const list = useMemo(() => {
    let r = data.products.filter((p) =>
      (!cat || p.category_id === Number(cat)) &&
      (!brand || p.brand_id === Number(brand)) &&
      p.name.toLowerCase().includes(search.toLowerCase()))
    const price = (p) => Number(p.sale_price ?? p.base_price)
    if (sort === 'asc') r = [...r].sort((a, b) => price(a) - price(b))
    if (sort === 'desc') r = [...r].sort((a, b) => price(b) - price(a))
    return r
  }, [data.products, cat, brand, sort, search])

  const onSale = list.filter((p) => p.sale_price).length

  return (
    <>
      <Page title="Shop">
        {/* filters in a tinted panel */}
        <div className="rounded-xl border border-accent/30 bg-accent/10 p-4 mb-5">
          <ShopFilters categories={data.categories} brands={data.brands}
            cat={cat} setCat={setCat} brand={brand} setBrand={setBrand} sort={sort} setSort={setSort} />
        </div>

        <HeroSlider />

        {/* result bar with colored badges */}
        <div className="flex flex-wrap items-center gap-3 my-6 border-l-4 border-accent pl-3">
          <h2 className="text-2xl font-bold uppercase">Gaming chairs</h2>
          <span className="rounded-md bg-accent px-6 py-1 text-sm font-semibold text-white">{list.length} items</span>
          {onSale > 0 && (
            <span className="rounded-md bg-rose-500 px-6 py-1 text-sm font-semibold text-white">{onSale} on sale</span>
          )}
        </div>

        {list.length === 0 && (
          <p className="rounded-lg border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-amber-300">
            No chairs found. Try a different search or clear the filters.
          </p>
        )}

        <div id="products" className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5 scroll-mt-28">
          {list.map((p) => (
            <ProductCard key={p.id} p={p}
              image={data.images.filter((i) => i.product_id === p.id).sort((a, b) => a.sort_order - b.sort_order)[0]?.image_url}
              variants={data.variants.filter((v) => v.product_id === p.id && v.is_active)} />
          ))}
        </div>
      </Page>
      <Footer />
    </>
  )
}