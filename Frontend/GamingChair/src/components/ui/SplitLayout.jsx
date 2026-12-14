// Two equal columns on desktop, one column on mobile (product page + checkout)
export default function SplitLayout({ children }) {
  return <div className="grid grid-cols-2 max-[760px]:grid-cols-1 gap-9 mt-3">{children}</div>
}
