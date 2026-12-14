import { useState } from 'react'
import { adm } from '../../api/adminApi'
import Page from '../../components/ui/Page'
import Form from '../../components/ui/Form'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import Notice from '../../components/ui/Notice'

export default function AdminLogin({ onDone }) {
  const [f, setF] = useState({ email: '', password: '' })
  const [err, setErr] = useState('')
  const submit = async (e) => {
    e.preventDefault(); setErr('')
    try { const r = await adm.login(f); localStorage.setItem('admin_token', r.token); onDone() }
    catch (ex) { setErr(ex.message) }
  }
  return (
    <Page narrow>
      <h1>Admin login</h1>
      <Form onSubmit={submit}>
        <Input type="email" placeholder="Admin email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
        <Input type="password" placeholder="Password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required />
        {err && <Notice>{err}</Notice>}
        <Button>Log in</Button>
      </Form>
      <p className="text-muted"><a href="#/">← Back to shop</a></p>
    </Page>
  )
}
