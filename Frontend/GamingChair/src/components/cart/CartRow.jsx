import { money } from '../../api/api'
import { priceOf } from '../../utils/priceOf'
import IconButton from '../ui/IconButton'

export default function CartRow({ item: i, cart }) {
  return (
    <div className="grid grid-cols-[1fr_auto_90px_30px] gap-4 items-center py-3.5 border-b border-line ">
      <div><b>{i.product?.name}</b>{i.variant && <div className="text-muted">{i.variant.color_name}</div>}</div>
      <div className="flex items-center gap-2.5">
        <IconButton onClick={() => cart.setQty(i, i.quantity - 1)}>−</IconButton>
        <span>{i.quantity}</span>
        <IconButton onClick={() => cart.setQty(i, i.quantity + 1)}>+</IconButton>
      </div>
      <div>{money(i.quantity * priceOf(i.product, i.variant))}</div>
      <IconButton onClick={() => cart.remove(i)}>✕</IconButton>
    </div>
  )
}
