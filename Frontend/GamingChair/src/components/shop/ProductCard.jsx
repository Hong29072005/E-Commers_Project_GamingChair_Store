import { imageSrc, money } from '../../api/api'
import Price from '../ui/Price'

export default function ProductCard({ p, image, variants }) {
  return (
    <a className="block bg-gray-100 border border-blue-500 rounded-[14px] p-3.5 transition duration-150 hover:-translate-y-[3px] hover:border-[#0741ab]"
      href={`#/product/${p.id}`}>
      <div className="aspect-square grid place-items-center bg-white rounded-[10px] overflow-hidden text-[60px]">
        {image ? <img className="w-full h-full object-cover" src={imageSrc(image)} alt={p.name} /> : <span>🪑</span>}
      </div>
      <h3 className="mt-3 mb-1.5 text-base text-black">{p.name}</h3>
      <div className="flex gap-[5px] min-h-3.5">
        {variants.slice(0, 5).map((v) => (
          <i key={v.id} title={v.color_name} className="w-3.5 h-3.5 rounded-full border border-white/20"
            style={{ background: v.color_hex || '#888' }} />
        ))}
      </div>
      
      <Price  current={money(p.sale_price ?? p.base_price)} original={p.sale_price && money(p.base_price)} />
    </a>
  )
}
