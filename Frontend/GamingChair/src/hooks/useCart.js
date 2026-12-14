import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/api'
import { priceOf } from '../utils/priceOf'

export function useCart() {
  const [cart, setCart] = useState(null)

  const load = useCallback(async () => {
    const id = localStorage.getItem('cart_id')
    if (!id) return
    try { setCart(await api.cart(id)) } catch { localStorage.removeItem('cart_id'); setCart(null) }
  }, [])
  useEffect(() => { load() }, [load])

  const add = async (product_id, variant_id, quantity = 1) => {
    let id = localStorage.getItem('cart_id')
    if (!id) {
      let sid = localStorage.getItem('session_id')
      if (!sid) { sid = crypto.randomUUID(); localStorage.setItem('session_id', sid) }
      id = (await api.createCart(sid)).id
      localStorage.setItem('cart_id', id)
    }
    await api.addToCart({ cart_id: Number(id), product_id, variant_id: variant_id || null, quantity })
    await load()
  }
  const setQty = async (item, quantity) => {
    if (quantity < 1) return remove(item)
    await api.updateCartItem(item.id, { cart_id: item.cart_id, product_id: item.product_id, variant_id: item.variant_id, quantity })
    await load()
  }
  const remove = async (item) => { await api.removeCartItem(item.id); await load() }

  const reset = () => { localStorage.removeItem('cart_id'); setCart(null) }

  const items = cart?.items ?? []
  const count = items.reduce((n, i) => n + i.quantity, 0)
  const total = items.reduce((s, i) => s + i.quantity * priceOf(i.product, i.variant), 0)
  return { items, count, total, add, setQty, remove, reset }
}
