import { useEffect, useState } from 'react'
import { money } from '../../api/api'
import { adm } from '../../api/adminApi'
import IconButton from '../ui/IconButton'
import StockControl from './StockControl'

export default function VariantRow({ v, run }) {
  const [qty, setQty] = useState(v.stock_quantity)
  useEffect(() => setQty(v.stock_quantity), [v.stock_quantity])
  return (
    <div className="flex gap-3 items-center py-2 border-b border-line flex-wrap">
      <i className="w-[18px] h-[18px] rounded-full border border-white/20 inline-block" style={{ background: v.color_hex || '#888' }} />
      <span className="flex-1 min-w-[140px]"><b>{v.color_name}</b> <span className="text-muted">{v.sku}{Number(v.price_adjustment) ? ` · ${Number(v.price_adjustment) > 0 ? '+' : ''}${money(v.price_adjustment)}` : ''}</span></span>
      <StockControl v={v} qty={qty} setQty={setQty} run={run} />
      <label className="text-muted"><input type="checkbox" checked={!!v.is_active} onChange={(e) => run(() => adm.updateVariant(v.id, { is_active: e.target.checked }))} /> Active</label>
      <IconButton title="Delete color" onClick={() => confirm(`Delete color "${v.color_name}"?`) && run(() => adm.deleteVariant(v.id))}>🗑</IconButton>
    </div>
  )
}
