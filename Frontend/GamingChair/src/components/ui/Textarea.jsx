export default function Textarea({ className = '', ...props }) {
  return <textarea className={`px-3.5 py-[11px] rounded-[10px] border border-line bg-surface text-inherit font-[inherit] min-h-[70px] resize-y ${className}`} {...props} />
}
