export default function Select({ className = '', ...props }) {
  return <select className={`px-3 py-[9px] rounded-[10px] bg-surface text-inherit border border-line ${className}`} {...props} />
}
