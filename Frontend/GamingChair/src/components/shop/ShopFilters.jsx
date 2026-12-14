import Select from '../ui/Select'

export default function ShopFilters({ categories, brands, cat, setCat, brand, setBrand, sort, setSort }) {
  return (
    <div className="flex gap-2.5 flex-wrap mb-5">
      <Select value={cat} onChange={(e) => setCat(e.target.value)}>
        <option value="">All categories</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </Select>
      <Select value={brand} onChange={(e) => setBrand(e.target.value)}>
        <option value="">All brands</option>
        {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
      </Select>
      <Select value={sort} onChange={(e) => setSort(e.target.value)}>
        <option value="">Sort: default</option>
        <option value="asc">Price: low → high</option>
        <option value="desc">Price: high → low</option>
      </Select>
    </div>
  )
}
