// Text / number / email input used inside forms. compact = smaller (used in the admin color rows)
export default function Input({ compact = false, className = '', ...props }) {
  const size = compact ? 'px-3 py-[9px] min-w-0' : 'px-3.5 py-[11px]'
  return <input className={`rounded-[10px] border border-line bg-surface text-inherit font-[inherit] ${size} ${className}`} {...props} />
}
