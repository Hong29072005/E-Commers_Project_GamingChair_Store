// All calls go through the Vite proxy -> Laravel (routes/api.php => /api/...)
const BASE = import.meta.env.VITE_API_URL ?? '/api'

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    ...options,
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) {
    const first = json.errors && Object.values(json.errors)[0]?.[0]
    throw new Error(first || json.message || `Request failed (${res.status})`)
  }
  return json.data
}

const body = (data) => JSON.stringify(data)

export const api = {
  products: () => request('/products'),
  product: (id) => request(`/products/${id}`),
  categories: () => request('/categories'),
  brands: () => request('/brands'),
  variants: () => request('/product-variant'),
  images: () => request('/product-images'),
  reviews: () => request('/reviews'),

  createCart: (session_id) => request('/carts', { method: 'POST', body: body({ session_id }) }),
  cart: (id) => request(`/carts/${id}`),
  addToCart: (item) => request('/cart_items', { method: 'POST', body: body(item) }),
  updateCartItem: (id, item) => request(`/cart_items/${id}`, { method: 'PUT', body: body(item) }),
  removeCartItem: (id) => request(`/cart_items/${id}`, { method: 'DELETE' }),

  register: (d) => request('/auth/register', { method: 'POST', body: body(d) }),
  login: (d) => request('/auth/login', { method: 'POST', body: body(d) }),
  checkout: (d) => request('/checkout', { method: 'POST', body: body(d) }),
  myOrders: (customerId) => request(`/customers/${customerId}/orders`),
  payOrder: (id) => request(`/orders/${id}/pay`, { method: 'POST' }),
  createKhqr: (orderId, customerId) => request(`/orders/${orderId}/khqr`, { method: 'POST', body: body({ customer_id: customerId }) }),
  paymentStatus: (orderId, customerId) => request(`/orders/${orderId}/payment-status?customer_id=${customerId}`),
  cancelUnpaid: (orderId, customerId) => request(`/orders/${orderId}/cancel-unpaid`, { method: 'POST', body: body({ customer_id: customerId }) }),
}

// image_url is stored as "products/images/xxx.jpg" -> served from Laravel /public
export const imageSrc = (url) => (!url ? '' : /^https?:/.test(url) ? url : `/${url.replace(/^\//, '')}`)
export const money = (n) => `$${Number(n || 0).toFixed(2)}`
