import { emptyVariant } from '../../utils/emptyVariant'
import Input from '../ui/Input'
import Button from '../ui/Button'
import IconButton from '../ui/IconButton'
import GridRow from '../ui/GridRow'

// "Colors & starting stock" section (only when creating a product)
export default function ColorsEditor({ variants, setVariants, setV }) {
  return (
    <>
      <h3>Colors &amp; starting stock</h3>
      <GridRow className="text-muted"><span>Color name</span><span>Swatch</span><span>Stock</span><span>Price +/−</span><span></span></GridRow>
      {variants.map((v, i) => (
        <GridRow key={i}>
          <Input compact placeholder="Color name" value={v.color_name} onChange={(e) => setV(i, 'color_name', e.target.value)} />
          <Input compact className="p-0.5! h-[38px]!" type="color" value={v.color_hex} onChange={(e) => setV(i, 'color_hex', e.target.value)} />
          <Input compact type="number" min="0" placeholder="Stock" value={v.stock_quantity} onChange={(e) => setV(i, 'stock_quantity', e.target.value)} />
          <Input compact type="number" step="0.01" placeholder="Price +/−" value={v.price_adjustment} onChange={(e) => setV(i, 'price_adjustment', e.target.value)} />
          <IconButton type="button" onClick={() => setVariants(variants.filter((_, n) => n !== i))}>✕</IconButton>
        </GridRow>
      ))}
      <Button type="button" variant="ghost" small onClick={() => setVariants([...variants, emptyVariant()])}>+ Add color</Button>
      <p className="text-muted">Variant SKU is created automatically (product SKU + color).</p>
    </>
  )
}
