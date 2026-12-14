// The search box with a magnifier icon (shop header + admin products toolbar)
export default function SearchInput({ className = '', ...props }) {
  return (
    <div className={`relative flex-1 max-w-[520px] ${className}`}>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-muted pointer-events-none">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <input
        className="w-full pl-12 pr-4 py-3 text-lg rounded-[10px] border border-line bg-page text-inherit"
        {...props}
      />
    </div>
  )
}