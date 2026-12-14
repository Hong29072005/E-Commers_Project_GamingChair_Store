// type: 'error' (red box) | 'success' (green box)
const styles = {
  error: 'text-[#ff7b7b] bg-[#2a1517] p-4',
  success: 'text-[#9fe870] bg-[#12331b] px-4 py-3',
}

export default function Notice({ type = 'error', children }) {
  return <p className={`rounded-[10px] ${styles[type]}`}>{children}</p>
}
