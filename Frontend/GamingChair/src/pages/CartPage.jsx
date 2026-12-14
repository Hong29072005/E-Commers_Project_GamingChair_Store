import { money } from '../api/api'
import Page from '../components/ui/Page'
import Button from '../components/ui/Button'
import CartRow from '../components/cart/CartRow'

export default function CartPage({ cart }) {
  return (
    <Page>
      <h1>Your cart</h1>
      {cart.items.length === 0 && <p className="text-muted">Your cart is empty. <a href="#/">Keep shopping</a></p>}
      {cart.items.map((i) => <CartRow key={i.id} item={i} cart={cart} />)}
      {cart.items.length > 0 && (<>
        <div className="text-right text-xl mt-5">Total: <b>{money(cart.total)}</b></div>
        <div className="text-right text-xl mt-5"><Button as="a" href="#/checkout">Proceed to checkout</Button></div>
      </>)}
    </Page>
  )
}
