// Dark rounded box (order summary, order card)
export default function Card({ className = '', ...props }) {
  return <div className={`bg-surface border border-line rounded-[14px] p-4 h-fit ${className}`} {...props} />
}
