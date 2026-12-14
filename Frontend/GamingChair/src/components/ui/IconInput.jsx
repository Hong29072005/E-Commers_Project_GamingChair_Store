// Input with an icon on the left and an optional button on the right (e.g. show/hide password)
export default function IconInput({ icon, right, className = '', ...props }) {
    return (
        <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none">{icon}</span>
            <input
                className={`w-full pl-11 ${right ? 'pr-12' : 'pr-4'} py-3 rounded-xl border border-line bg-page text-inherit placeholder:text-muted
          focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/30 transition ${className}`}
                {...props}
            />
            {right && <span className="absolute right-2 top-1/2 -translate-y-1/2">{right}</span>}
        </div>
    )
}