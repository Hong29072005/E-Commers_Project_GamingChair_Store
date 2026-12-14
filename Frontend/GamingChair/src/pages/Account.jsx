import { useState } from 'react'
import { api } from '../api/api'
import Form from '../components/ui/Form'
import FieldRow from '../components/ui/FieldRow'
import IconInput from '../components/ui/IconInput'
import Button from '../components/ui/Button'
import Notice from '../components/ui/Notice'

// small icons (drawn in code, nothing to install)
const Icon = ({ children }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">{children}</svg>
)
const MailIcon = () => <Icon><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></Icon>
const UserIcon = () => <Icon><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></Icon>
const PhoneIcon = () => <Icon><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></Icon>
const LockIcon = () => <Icon><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></Icon>
const EyeIcon = () => <Icon><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></Icon>
const EyeOffIcon = () => <Icon><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" /><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" /><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" /><line x1="2" x2="22" y1="2" y2="22" /></Icon>

const PERKS = ['🚚  Fast delivery across Cambodia', '🛡️  Warranty on every chair', '💳  KHQR, ABA, Visa or cash']

export default function Account({ onLogin }) {
  const [mode, setMode] = useState('login')
  const [f, setF] = useState({ first_name: '', last_name: '', email: '', phone: '', password: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [showPw, setShowPw] = useState(false) // show / hide password
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setErr(''); setBusy(true)
    try {
      if (mode === 'register') {
        await api.register(f)
      }
      const customer = await api.login({ email: f.email, password: f.password })
      onLogin(customer)
    } catch (ex) { setErr(ex.message) } finally { setBusy(false) }
  }

  const switchTo = (m) => { setMode(m); setErr('') }
  const isLogin = mode === 'login'

  return (
    <main className="min-h-[calc(100vh-80px)] grid place-items-center p-4 sm:p-6">
      <div className="w-full max-w-[940px] grid grid-cols-[1fr_1.1fr] max-[760px]:grid-cols-1 rounded-3xl overflow-hidden border border-line shadow-2xl shadow-accent/20">

        {/* ===== LEFT: colorful welcome panel ===== */}
        <div className="relative overflow-hidden p-10 max-[760px]:p-6 bg-gradient-to-br from-[#2a1b5e] via-accent to-[#4f8cff] flex flex-col justify-center">
          <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-24 -right-16 w-72 h-72 rounded-full bg-black/20 blur-2xl" />
          <div className="relative">
            <img src="/LOGO ERGO LAB.png" alt="" className="h-16 w-16 rounded-full ring-4 ring-white/30" />
            <h1 className="text-4xl max-[760px]:text-3xl font-extrabold text-white mt-6 mb-3 leading-tight">
              {isLogin ? 'Welcome !' : 'Join us today'}
            </h1>
            <p className="text-white/80 text-lg mt-0">
              {isLogin ? 'Log in to see your orders and check out faster.' : 'Create an account and start shopping for your perfect chair.'}
            </p>
            <ul className="mt-6 space-y-3 text-white/90 max-[760px]:hidden list-none p-0">
              {PERKS.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </div>
        </div>

        {/* ===== RIGHT: the form ===== */}
        <div className="bg-surface p-10 max-[760px]:p-6">
          {/* tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-page rounded-xl mb-6">
            {[['login', 'Log in'], ['register', 'Register']].map(([m, label]) => (
              <button key={m} type="button" onClick={() => switchTo(m)}
                className={`py-2.5 rounded-lg cursor-pointer font-semibold transition ${mode === m ? 'bg-gradient-to-r from-accent to-[#4f8cff] text-white shadow-lg shadow-accent/30' : 'text-muted hover:text-white'}`}>
                {label}
              </button>
            ))}
          </div>

          <h2 className="text-2xl font-extrabold mt-0 mb-1">{isLogin ? 'Log in' : 'Create account'}</h2>
          <p className="text-muted mt-0 mb-5">{isLogin ? 'Enter your email and password.' : 'It only takes a minute.'}</p>

          <Form onSubmit={submit} className="gap-3.5!">
            {mode === 'register' && (<>
              <FieldRow>
                <IconInput icon={<UserIcon />} placeholder="First name" value={f.first_name} onChange={set('first_name')} required />
                <IconInput icon={<UserIcon />} placeholder="Last name" value={f.last_name} onChange={set('last_name')} required />
              </FieldRow>
              <IconInput icon={<PhoneIcon />} placeholder="Phone" value={f.phone} onChange={set('phone')} />
            </>)}
            <IconInput icon={<MailIcon />} type="email" placeholder="Email" value={f.email} onChange={set('email')} required />
            <IconInput icon={<LockIcon />} type={showPw ? 'text' : 'password'} placeholder="Password (min 8 characters)"
              value={f.password} onChange={set('password')} required minLength={8}
              right={
                <button type="button" onClick={() => setShowPw(!showPw)} aria-label="Show or hide password"
                  className="p-2 text-muted hover:text-white cursor-pointer">
                  {showPw ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              } />
            {err && <Notice>{err}</Notice>}
            <Button disabled={busy} className="w-full py-3.5! mt-2 bg-gradient-to-r from-accent to-[#4f8cff] hover:brightness-110 shadow-lg shadow-accent/30 transition">
              {busy ? 'Please wait…' : isLogin ? 'Log in' : 'Register'}
            </Button>
          </Form>

          <p className="text-center text-muted text-sm mb-0">
            <a href="#/" className="hover:text-white">← Back to shop</a>
          </p>
        </div>
      </div>
    </main>
  )
}