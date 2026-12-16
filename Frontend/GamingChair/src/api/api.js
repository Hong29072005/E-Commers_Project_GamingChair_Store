const API_BASE = import.meta.env.VITE_API_URL ?? '/api'
// យកតែ Origin/Domain របស់ Backend (ឧ. https://...up.railway.app) ដោយដក /api ចេញ
const BACKEND_ORIGIN = /^https?:/.test(API_BASE)
  ? API_BASE.replace(/\/api\/?$/, '')
  : ''

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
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

export const imageSrc = (url) => {
  if (!url) return ''
  if (/^https?:/.test(url)) return url

  const clean = url.replace(/^\//, '')

  // រូបដែលមកពី Backend storage/uploads/products (បើមាន Backend origin)
  if (BACKEND_ORIGIN && (clean.startsWith('products/') || clean.startsWith('storage/') || clean.startsWith('uploads/'))) {
    return `${BACKEND_ORIGIN}/${clean}`
  }

  // រូប static ក្នុង Frontend /public (ដូចជា /slides/... ឬ /LOGO ERGO LAB.png) ឱ្យ Load ពី Vercel
  return `/${clean}`
}

export const money = (n) => `$${Number(n || 0).toFixed(2)}`