import { useMemo, useState } from 'react'
import Page from '../components/ui/Page'
import ProductCard from '../components/shop/ProductCard'
import ShopFilters from '../components/shop/ShopFilters'
import HeroSlider from '../components/Home/HeroSlider'
import Footer from '../components/layout/Footer'
import BestSellingSection from '../components/Home/BestSellingSection'

export default function Shop({ data, search = '' }) {
  const [cat, setCat] = useState('')
  const [brand, setBrand] = useState('')
  const [sort, setSort] = useState('')

  const products = Array.isArray(data?.products) ? data.products : []
  const images = Array.isArray(data?.images) ? data.images : []
  const variants = Array.isArray(data?.variants) ? data.variants : []
  const orders = Array.isArray(data?.orders) ? data.orders : []
  const query = String(search || '').toLowerCase()

  const list = useMemo(() => {
    let r = products.filter(
      (p) =>
        (!cat || p.category_id === Number(cat)) &&
        (!brand || p.brand_id === Number(brand)) &&
        String(p.name || '').toLowerCase().includes(query)
    )
    const price = (p) => Number(p.sale_price ?? p.base_price)
    if (sort === 'asc') r = [...r].sort((a, b) => price(a) - price(b))
    if (sort === 'desc') r = [...r].sort((a, b) => price(b) - price(a))
    return r
  }, [products, cat, brand, sort, query])

  const onSale = list.filter((p) => p.sale_price).length

  const getCoverImage = (productId) =>
    images
      .filter((i) => i.product_id === productId)
      .sort((a, b) => a.sort_order - b.sort_order)[0]?.image_url

  const getActiveVariants = (productId) =>
    variants.filter((v) => v.product_id === productId && v.is_active)

  return (
    <>
      <Page title="Shop">
        <div className="mb-5 rounded-xl border border-blue-500 bg-blue-400  p-4 text-white">
          <ShopFilters
            categories={data?.categories}
            brands={data?.brands}
            cat={cat}
            setCat={setCat}
            brand={brand}
            setBrand={setBrand}
            sort={sort}
            setSort={setSort}
          />
        </div>

        <HeroSlider />

        <div className="my-6 flex flex-wrap items-center gap-3 border-l-4 border-[#0741ab] pl-3">
          <h2 className="text-2xl font-bold uppercase text-black">Gaming chairs</h2>
          <span className="rounded-md bg-[#0741ab] px-6 py-1 text-sm font-semibold text-white">
            {list.length} items
          </span>
          {onSale > 0 && (
            <span className="rounded-md bg-rose-600 px-6 py-1 text-sm font-semibold text-white">
              {onSale} on sale
            </span>
          )}
        </div>

        {list.length === 0 && (
          <p className="rounded-lg border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-amber-300">
            No chairs found. Try a different search or clear the filters.
          </p>
        )}

        <div id="products" className="grid scroll-mt-28 grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5 text-black">
          {list.map((p) => (
            <ProductCard 
              key={p.id}
              p={p}
              image={getCoverImage(p.id)}
              variants={getActiveVariants(p.id)}
            />
          ))}
        </div>

        {products.length > 0 && (
          <section id="best-selling" className="mt-12 scroll-mt-28">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-l-4 border-[#0741ab] pl-3">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold uppercase text-black">Best selling</h2>
                <span className="rounded-md bg-[#0741ab] px-4 py-1 text-xs font-semibold text-white">
                  Top picks
                </span>
              </div>
              <a href="#products" className="text-xs font-medium text-white hover:text-red-600 px-4 py-2 transition bg-[#0741ab] rounded-md hover:bg-[#0741ab]/10">
                ↑ Back to all chairs
              </a>
            </div>

            <BestSellingSection
              products={products}
              orders={orders}
              images={images}
              variants={variants}
              limit={8}
            />
          </section>
        )}
      </Page>
 
    </>
  )
}