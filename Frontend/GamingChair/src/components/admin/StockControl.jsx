import { adm } from '../../api/adminApi'

// [−] [ 12 ] [+] [Save]
export default function StockControl({ v, qty, setQty, run }) {
  const btn = 'w-[30px] rounded-lg border border-line bg-surface cursor-pointer'
  return (
    <div className="flex gap-1">
      <button className={btn} onClick={() => run(() => adm.stock(v.id, { change: -1 }))}>−</button>
      <input className="w-[70px] text-center p-1.5 rounded-lg border border-line bg-surface text-inherit"
        type="number" min="0" value={qty} onChange={(e) => setQty(e.target.value)} />
      <button className={btn} onClick={() => run(() => adm.stock(v.id, { change: 1 }))}>+</button>
      <button className="w-auto px-3 rounded-lg border border-accent bg-accent cursor-pointer disabled:opacity-35 disabled:cursor-default"
        disabled={Number(qty) === v.stock_quantity} onClick={() => run(() => adm.stock(v.id, { set: Number(qty) }))}>Save</button>
    </div>
  )
}
