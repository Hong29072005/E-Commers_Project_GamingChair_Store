// Small square button (− + ✕ 🗑). overlay = floats on the top-right corner of an image.
export default function IconButton({ overlay = false, className = '', ...props }) {
  const look = overlay ? 'absolute top-1 right-1 w-6 h-6 bg-black/65' : 'w-[30px] h-[30px] bg-surface'
  return <button className={`border border-line rounded-lg cursor-pointer text-inherit ${look} ${className}`} {...props} />
}
