import { useMemo } from 'react'
import ProductCard from './ProductCard'

export default function BrandCatalogSections({
    products = [],
    brands = [],
    images = [],
    variants = [],
}) {
    const brandMap = useMemo(() => {
        const map = new Map()
        for (const b of brands) {
            map.set(Number(b.id), b.name)
        }
        return map
    }, [brands])

    const sections = useMemo(() => {
        const grouped = new Map()

        for (const p of products) {
            const key = p.brand_id != null ? String(p.brand_id) : 'other'
            const name =
                p.brand_id != null
                    ? brandMap.get(Number(p.brand_id)) || `Brand #${p.brand_id}`
                    : 'Other'

            if (!grouped.has(key)) {
                grouped.set(key, { key, name, items: [] })
            }
            grouped.get(key).items.push(p)
        }

        return Array.from(grouped.values())
    }, [products, brandMap])

    const getMainImage = (productId) =>
        images
            .filter((i) => i.product_id === productId)
            .sort((a, b) => a.sort_order - b.sort_order)[0]?.image_url

    const getActiveVariants = (productId) =>
        variants.filter((v) => v.product_id === productId && v.is_active)

    if (sections.length === 0) return null

    return (
        <div id="products" className="space-y-10 scroll-mt-28">
            {sections.map((section) => {
                const saleCount = section.items.filter((p) => p.sale_price).length

                return (
                    <section key={section.key} className="space-y-4">
                        <div className="flex flex-wrap items-center gap-3 border-l-4 border-accent pl-3">
                            <h3 className="text-xl font-bold uppercase">{section.name}</h3>
                            <span className="rounded-md bg-accent/80 px-3 py-0.5 text-xs font-semibold text-white">
                                {section.items.length} items
                            </span>
                            {saleCount > 0 && (
                                <span className="rounded-md bg-rose-500 px-3 py-0.5 text-xs font-semibold text-white">
                                    {saleCount} on sale
                                </span>
                            )}
                        </div>

                        <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5">
                            {section.items.map((p) => (
                                <ProductCard
                                    key={p.id}
                                    p={p}
                                    image={getMainImage(p.id)}
                                    variants={getActiveVariants(p.id)}
                                />
                            ))}
                        </div>
                    </section>
                )
            })}
        </div>
    )
}