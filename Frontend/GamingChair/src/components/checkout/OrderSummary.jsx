import { money } from '../../api/api'
import { priceOf } from '../../utils/priceOf'
import Card from '../ui/Card'
import SummaryRow from '../ui/SummaryRow'

export default function OrderSummary({ cart }) {
  return (
    <Card>
      <h3>Order summary</h3>
      {cart.items.map((i) => (
        <SummaryRow key={i.id}>
          <span>{i.product?.name}{i.variant ? ` (${i.variant.color_name})` : ''} × {i.quantity}</span>
          <span>{money(i.quantity * priceOf(i.product, i.variant))}</span>
        </SummaryRow>
      ))}
      <SummaryRow total><span>Total</span><b>{money(cart.total)}</b></SummaryRow>
    </Card>
  )
}
