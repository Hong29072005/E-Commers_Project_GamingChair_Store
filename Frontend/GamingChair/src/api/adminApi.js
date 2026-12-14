// Admin API client: sends the admin token with every request
const BASE = import.meta.env.VITE_API_URL ?? '/api'
export const getToken = () => localStorage.getItem('admin_token')

async function areq(path, { method = 'GET', json, form } = {}) {
  const headers = { Accept: 'application/json', Authorization: `Bearer ${getToken()}` }
  if (json) headers['Content-Type'] = 'application/json'
  const res = await fetch(`${BASE}/admin${path}`, { method, headers, body: form ?? (json ? JSON.stringify(json) : undefined) })
  const out = await res.json().catch(() => ({}))
  if (res.status === 401 && path !== '/login') {
    localStorage.removeItem('admin_token')
    window.dispatchEvent(new Event('admin-logout'))
  }
  if (!res.ok) {
    const first = out.errors && Object.values(out.errors)[0]?.[0]
    throw new Error(first || out.message || `Request failed (${res.status})`)
  }
  return out.data
}

export const adm = {
  login: (d) => areq('/login', { method: 'POST', json: d }),
  dashboard: () => areq('/dashboard'),
  products: () => areq('/products'),
  createProduct: (d) => areq('/products', { method: 'POST', json: d }),
  updateProduct: (id, d) => areq(`/products/${id}`, { method: 'PUT', json: d }),
  deleteProduct: (id) => areq(`/products/${id}`, { method: 'DELETE' }),
  createVariant: (pid, d) => areq(`/products/${pid}/variants`, { method: 'POST', json: d }),
  updateVariant: (id, d) => areq(`/variants/${id}`, { method: 'PUT', json: d }),
  deleteVariant: (id) => areq(`/variants/${id}`, { method: 'DELETE' }),
  stock: (id, d) => areq(`/variants/${id}/stock`, { method: 'POST', json: d }),
  uploadImage: (pid, form) => areq(`/products/${pid}/images`, { method: 'POST', form }),
  deleteImage: (id) => areq(`/images/${id}`, { method: 'DELETE' }),
  createCategory: (name) => areq('/categories', { method: 'POST', json: { name } }),
  createBrand: (name) => areq('/brands', { method: 'POST', json: { name } }),
  orders: () => areq('/orders'),
  setOrderStatus: (id, d) => areq(`/orders/${id}/status`, { method: 'PUT', json: d }),
}
