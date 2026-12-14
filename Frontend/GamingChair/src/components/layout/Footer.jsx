// TODO: replace these three with your real shop details
const PHONE = '+855 12 345 678'
const EMAIL = 'support@gamingchair.com'
const ADDRESS = 'Phnom Penh, Cambodia'

function Icon({ children, className = 'w-5 h-5' }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
            {children}
        </svg>
    )
}

const PhoneIcon = () => (
    <Icon className="w-5 h-5 text-emerald-500 shrink-0">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
    </Icon>
)
const MailIcon = () => (
    <Icon className="w-5 h-5 text-sky-500 shrink-0">
        <rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </Icon>
)
const PinIcon = () => (
    <Icon className="w-5 h-5 text-rose-500 shrink-0">
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />
    </Icon>
)

const LINKS = [
    ['Shop', '#/'],
    ['My cart', '#/cart'],
    ['My orders', '#/orders'],
    ['Log in', '#/login'],
]
const PAYMENTS = [
    ['Cash on delivery', 'bg-emerald-500'],
    ['KHQR', 'bg-rose-500'],
    ['ABA PayWay', 'bg-sky-500'],
    ['Visa / Mastercard', 'bg-amber-500'],
]

const heading = 'mb-4 border-b-2 border-accent pb-2 text-lg font-bold uppercase inline-block'

export default function Footer() {
    return (
        <footer className="mt-12 border-t-4 border-blue-700 bg-surface">
            <div className="mx-auto grid max-w-6xl gap-10 px-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
                {/* about */}
                <div>
                    <img src="/LOGO ERGO LAB.png" alt="GamingChair" className="mb-4 h-20 w-auto" />
                    <p className="text-muted">
                        Gaming chairs for long sessions. Choose your color, check out in minutes, and pay on delivery or online.
                    </p>
                </div>

                {/* quick links */}
                <div>
                    <h4 className={heading}>Quick links</h4>
                    <ul className="flex flex-col gap-2">
                        {LINKS.map(([label, href]) => (
                            <li key={label}>
                                <a href={href} className="text-muted hover:text-accent">{label}</a>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* payments */}
                <div>
                    <h4 className={heading}>We accept</h4>
                    <ul className="flex flex-wrap gap-2">
                        {PAYMENTS.map(([label, color]) => (
                            <li key={label} className={`rounded-md px-3 py-1 text-sm font-semibold text-white ${color}`}>{label}</li>
                        ))}
                    </ul>
                </div>

                {/* contact */}
                <div>
                    <h4 className={heading}>Contact us</h4>
                    <ul className="flex flex-col gap-3 text-muted">
                        <li className="flex items-center gap-3"><PhoneIcon /> {PHONE}</li>
                        <li className="flex items-center gap-3"><MailIcon /> {EMAIL}</li>
                        <li className="flex items-center gap-3"><PinIcon /> {ADDRESS}</li>
                    </ul>
                </div>
            </div>

            <div className="border-t border-line bg-blue-700 px-8 py-3 text-center text-sm font-medium text-white">
                © {new Date().getFullYear()} GamingChair. All rights reserved.
            </div>
        </footer>
    )
}