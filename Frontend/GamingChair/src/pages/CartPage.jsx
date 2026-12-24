import { money } from '../api/api'
import Page from '../components/ui/Page'
import Button from '../components/ui/Button'
import CartRow from '../components/cart/CartRow'

export default function CartPage({ cart }) {
  const items = Array.isArray(cart?.items) ? cart.items : []
  const itemCount = items.reduce((sum, i) => sum + Number(i.quantity || 1), 0)

  return (
    <Page>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-4">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl text-[#0741ab]">Your Cart</h1>
          {items.length > 0 && (
            <span className="text-sm text-muted">
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </span>
          )}
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-surface/60 px-6 py-14 text-center">
            <p className="text-base font-medium">Your cart is currently empty.</p>
            <p className="mt-1 text-sm text-muted">
              Explore ergonomic and gaming chairs from ERGO LAB to start your setup.
            </p>
            <div className="mt-6">
              <Button as="a" href="#/" >
                Keep shopping
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            {/* Cart Items List */}
            <div className="rounded-2xl border border-white/10 bg-surface/50 p-4 sm:p-6 lg:col-span-8">
              <div className="divide-y divide-white/10">
                {items.map((i) => (
                  <div key={i.id} className="py-4 first:pt-0 last:pb-0">
                    <CartRow item={i} cart={cart} />
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary Card */}
            <aside className="rounded-2xl border border-white/10 bg-surface/80 p-6 lg:sticky lg:top-24 lg:col-span-4">
              <h2 className="text-lg font-semibold">Order Summary</h2>

              <div className="mt-4 space-y-3 border-b border-white/10 pb-4 text-sm">
                <div className="flex justify-between text-muted">
                  <span>Items ({itemCount})</span>
                  <span>{money(cart.total)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Delivery</span>
                  <span>Calculated at checkout</span>
                </div>
              </div>

              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-base font-medium">Total</span>
                <span className="text-xl font-bold">{money(cart.total)}</span>
              </div>

              <div className="mt-6 flex flex-col gap-3">
                <Button as="a" href="#/checkout" className="w-full justify-center">
                  Proceed to checkout
                </Button>
                <a
                  href="#/"
                  className="text-center text-sm text-muted transition hover:underline"
                >
                  Continue shopping
                </a>
              </div>
            </aside>
          </div>
        )}
      </div>
    </Page>
  )
}