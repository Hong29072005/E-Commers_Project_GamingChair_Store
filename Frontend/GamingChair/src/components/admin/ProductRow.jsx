import { useEffect, useState } from 'react'
import { imageSrc, money } from '../../api/api'
import Button from '../ui/Button'
import Tag from '../ui/Tag'
import ProductPanel from './ProductPanel'

// One product row in the table (+ its "Stock & photos" panel when opened)
export default function ProductRow({ p, open, onToggle, onEdit, onDelete, reload }) {
  const [imgBroken, setImgBroken] = useState(false)
  const stock = p.variant.reduce((s, v) => s + v.stock_quantity, 0)
  const rawUrl = p.images?.[0]?.image_url || ''

  useEffect(() => {
    setImgBroken(false)
  }, [rawUrl])

  return (
    <>
      <tr>
        <td className="w-14 text-[28px] text-center">
          {rawUrl && !imgBroken ? (
            <img
              className="w-12 h-12 object-cover rounded-lg inline-block"
              src={imageSrc(rawUrl)}
              alt=""
              onError={() => setImgBroken(true)}
            />
          ) : (
            '🪑'
          )}
        </td>
        <td><b>{p.name}</b><div className="text-muted">{p.sku}</div></td>
        <td>{p.category?.name ?? '—'}<div className="text-muted">{p.brand?.name}</div></td>
        <td>{money(p.sale_price ?? p.base_price)}{p.sale_price && <s className="text-muted"> {money(p.base_price)}</s>}</td>
        <td><Tag status={stock === 0 ? 'cancelled' : stock <= 5 ? 'pending' : 'paid'}>{stock}</Tag></td>
        <td className="flex gap-1.5 flex-wrap justify-end">
          <Button variant="ghost" small onClick={onToggle}>{open ? 'Close' : 'Stock & photos'}</Button>
          <Button variant="ghost" small onClick={onEdit}>Edit</Button>
          <Button variant="danger" small onClick={onDelete}>Delete</Button>
        </td>
      </tr>
      {open && <tr><td colSpan="6"><ProductPanel p={p} reload={reload} /></td></tr>}
    </>
  )
}