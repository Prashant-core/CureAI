import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api'

export default function Signup() {
  const nav  = useNavigate()
  const [form, setForm] = useState({ name:'', email:'', password:'' })
  const [err,  setErr]  = useState('')
  const [busy, setBusy] = useState(false)
  const [hints, setHints] = useState({ len:false, upper:false, num:false })

  const f = { fontFamily:'Outfit,sans-serif' }
  const inp = (hasErr) => ({
    width:'100%', padding:'11px 14px', borderRadius:8,
    border:`1.5px solid ${hasErr ? '#c1121f' : '#ddd9d0'}`,
    fontSize:14, ...f, marginBottom:6,
    background:'#f7f4ef', color:'#1c1a17', boxSizing:'border-box'
  })

  const checkPassword = (val) => {
    setHints({
      len:   val.length >= 6,
      upper: /[A-Z]/.test(val),
      num:   /[0-9]/.test(val),
    })
    setForm(p => ({...p, password: val}))
  }

  const allHints = hints.len && hints.upper && hints.num

  const submit = async e => {
    e.preventDefault()
    setErr('')
    if (!form.name.trim() || form.name.trim().length < 2) { setErr('Name must be at least 2 characters'); return }
    if (!form.email.includes('@') || !form.email.includes('.')) { setErr('Please enter a valid email address'); return }
    if (!allHints) { setErr('Please fix the password requirements below'); return }
    setBusy(true)
    try {
      const { data } = await api.post('/auth/signup', form)
      localStorage.setItem('cureai_user', JSON.stringify(data))
      nav('/app')
    } catch(e) {
      setErr(e.response?.data?.detail || 'Signup failed. Please try again.')
    }
    setBusy(false)
  }

  const Hint = ({ ok, text }) => (
    <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:12,
      color: ok ? '#2d6a4f' : '#8a8378', marginBottom:3 }}>
      <span style={{ width:16, height:16, borderRadius:'50%',
        background: ok ? '#d8f3dc' : '#f7f4ef',
        border: `1px solid ${ok ? '#2d6a4f' : '#ddd9d0'}`,
        display:'flex', alignItems:'center', justifyContent:'center', fontSize:10 }}>
        {ok ? '✓' : '·'}
      </span>
      {text}
    </div>
  )

  return (
    <div style={{ minHeight:'100vh', display:'grid', gridTemplateColumns:'1fr 1fr', ...f }}>
      <div style={{ background:'#1c1a17', padding:60, display:'flex', flexDirection:'column', justifyContent:'space-between' }}>
        <div onClick={() => nav('/')} style={{ display:'flex', alignItems:'center', gap:10, fontWeight:700, fontSize:17, color:'#fff', cursor:'pointer' }}>
          <div style={{ width:30, height:30, background:'#2d6a4f', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center' }}>❤</div>
          CureAI
        </div>
        <div>
          <h2 style={{ fontSize:32, fontWeight:700, color:'#fff', lineHeight:1.3 }}>Healthcare<br/>guidance,<br/><em style={{ fontStyle:'italic', color:'#f2cc8f' }}>for everyone.</em></h2>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {['Free forever — no credit card','Works in Hindi and English','Private and secure','No medical history required'].map(t => (
            <div key={t} style={{ display:'flex', alignItems:'center', gap:10, fontSize:13, color:'rgba(255,255,255,0.6)' }}>
              <span style={{ color:'#f2cc8f' }}>✓</span> {t}
            </div>
          ))}
        </div>
      </div>

      <div style={{ background:'#fff', padding:60, display:'flex', flexDirection:'column', justifyContent:'center' }}>
        <h2 style={{ fontSize:24, fontWeight:700, color:'#1c1a17', marginBottom:6 }}>Create your account</h2>
        <p style={{ fontSize:14, color:'#8a8378', marginBottom:28 }}>Start getting health guidance in seconds</p>

        {err && (
          <div style={{ background:'#fde8e9', border:'1px solid #f5c6ca', borderRadius:8, padding:'10px 14px', fontSize:13, color:'#c1121f', marginBottom:16, display:'flex', alignItems:'center', gap:8 }}>
            ⚠️ {err}
          </div>
        )}

        <form onSubmit={submit}>
          <label style={{ fontSize:13, fontWeight:500, display:'block', marginBottom:6 }}>Full name</label>
          <input type="text" style={inp(err && !form.name)}
            value={form.name}
            onChange={e => { setForm({...form, name:e.target.value}); setErr('') }}
            placeholder="Aarav Sharma" required />
          {err && !form.name.trim() && <p style={{ fontSize:11, color:'#c1121f', marginBottom:8, marginTop:-2 }}>Please enter your name</p>}
          <div style={{ marginBottom:14 }}/>

          <label style={{ fontSize:13, fontWeight:500, display:'block', marginBottom:6 }}>Email address</label>
          <input type="email" style={inp(err && !form.email.includes('@'))}
            value={form.email}
            onChange={e => { setForm({...form, email:e.target.value}); setErr('') }}
            placeholder="you@example.com" required />
          <div style={{ marginBottom:14 }}/>

          <label style={{ fontSize:13, fontWeight:500, display:'block', marginBottom:6 }}>Password</label>
          <input type="password"
            style={{ ...inp(!allHints && form.password.length > 0), marginBottom:10 }}
            value={form.password}
            onChange={e => checkPassword(e.target.value)}
            placeholder="Create a strong password" required />

          {/* Password hints */}
          <div style={{ background:'#f7f4ef', borderRadius:8, padding:'10px 12px', marginBottom:20 }}>
            <p style={{ fontSize:11, fontWeight:600, color:'#8a8378', marginBottom:6, textTransform:'uppercase', letterSpacing:'0.05em' }}>Password must have:</p>
            <Hint ok={hints.len}   text="At least 6 characters" />
            <Hint ok={hints.upper} text="At least one uppercase letter (A-Z)" />
            <Hint ok={hints.num}   text="At least one number (0-9)" />
          </div>

          <button type="submit" disabled={busy}
            style={{ width:'100%', padding:13, borderRadius:10, border:'none',
              background: allHints ? '#2d6a4f' : '#8a8378',
              color:'#fff', fontSize:15, fontWeight:600, cursor: allHints ? 'pointer' : 'not-allowed', ...f,
              transition:'background 0.2s' }}>
            {busy ? 'Creating account...' : 'Create free account'}
          </button>
        </form>

        <p style={{ textAlign:'center', fontSize:13, color:'#8a8378', marginTop:20 }}>
          Already have an account? <span style={{ color:'#2d6a4f', fontWeight:500, cursor:'pointer' }} onClick={() => nav('/login')}>Sign in</span>
        </p>
        <p style={{ textAlign:'center', fontSize:13, marginTop:8 }}>
          <span style={{ color:'#2d6a4f', cursor:'pointer' }} onClick={() => nav('/')}>← Back to home</span>
        </p>
      </div>
    </div>
  )
}
