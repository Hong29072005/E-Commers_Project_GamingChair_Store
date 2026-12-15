import { money } from '../../api/api'
import { priceOf } from '../../utils/priceOf'
import Card from '../ui/Card'
import IconButton from '../ui/IconButton'
import SummaryRow from '../ui/SummaryRow'

// editable = customer can change the quantity (− / +). The total updates immediately.
export default function OrderSummary({ cart, editable = false }) {
  return (
    <Card>
      <h3>Order summary</h3>
      {cart.items.map((i) => (
        <SummaryRow key={i.id}>
          <span>{i.product?.name}{i.variant ? ` (${i.variant.color_name})` : ''}</span>
          {editable ? (
            <span className="flex items-center gap-2">
              <IconButton type="button" onClick={() => cart.setQty(i, i.quantity - 1)}>−</IconButton>
              <b>{i.quantity}</b>
              <IconButton type="button" onClick={() => cart.setQty(i, i.quantity + 1)}>+</IconButton>
            </span>
          ) : <span>× {i.quantity}</span>}
          <span>{money(i.quantity * priceOf(i.product, i.variant))}</span>
        </SummaryRow>
      ))}
      <SummaryRow total><span>Total</span><b>{money(cart.total)}</b></SummaryRow>
    </Card>
  )
}
