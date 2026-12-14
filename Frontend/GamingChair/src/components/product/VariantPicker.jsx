// Color circles + stock text
export default function VariantPicker({ variants, variant, onPick }) {
  return (
    <div>
      <b>Color: {variant?.color_name}</b>
      <div>{variants.map((v) => (
        <button key={v.id}
          className={`w-[30px] h-[30px] rounded-full border-2 border-white/20 my-2 mr-2 cursor-pointer ${variant?.id === v.id ? 'outline-2 outline-accent outline-offset-2' : ''}`}
          style={{ background: v.color_hex || '#888' }}
          title={`${v.color_name} (${v.stock_quantity} in stock)`} onClick={() => onPick(v)} />
      ))}</div>
      <small className="text-muted">{variant?.stock_quantity > 0 ? `${variant.stock_quantity} in stock` : 'Out of stock'}</small>
    </div>
  )
}
