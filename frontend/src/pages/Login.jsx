import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api'

export default function Login() {
  const nav  = useNavigate()
  const [form, setForm] = useState({ email:'', password:'' })
  const [err,  setErr]  = useState('')
  const [busy, setBusy] = useState(false)
  const f = { fontFamily:'Outfit,sans-serif' }
  const inp = { width:'100%', padding:'11px 14px', borderRadius:8, border:'1.5px solid #ddd9d0', fontSize:14, ...f, marginBottom:14, background:'#f7f4ef', color:'#1c1a17', boxSizing:'border-box' }

  const submit = async e => {
    e.preventDefault()
    setErr('')
    if (!form.email) { setErr('Please enter your email address'); return }
    if (!form.password) { setErr('Please enter your password'); return }
    setBusy(true)
    try {
      const { data } = await api.post('/auth/login', form)
      localStorage.setItem('cureai_user', JSON.stringify(data))
      window.location.href = '/app'
    } catch(e) {
      setErr(e.response?.data?.detail || 'Login failed. Please try again.')
    }
    setBusy(false)
  }

  return (
    <div style={{ minHeight:'100vh', display:'grid', gridTemplateColumns:'1fr 1fr', ...f }}>
      <div style={{ background:'#1c1a17', padding:60, display:'flex', flexDirection:'column', justifyContent:'space-between' }}>
        <div onClick={() => nav('/')} style={{ display:'flex', alignItems:'center', gap:10, fontWeight:700, fontSize:17, color:'#fff', cursor:'pointer' }}>
          <div style={{ width:30, height:30, background:'#2d6a4f', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center' }}>❤</div>
          CureAI
        </div>
        <div>
          <h2 style={{ fontSize:32, fontWeight:700, color:'#fff', lineHeight:1.3 }}>Your health<br/>journey<br/><em style={{ fontStyle:'italic', color:'#f2cc8f' }}>continues here.</em></h2>
        </div>
        <div style={{ background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:14, padding:20 }}>
          <p style={{ fontSize:14, color:'rgba(255,255,255,0.75)', lineHeight:1.6, fontStyle:'italic' }}>"CureAI helped me identify my skin rash before visiting the doctor. The AI analysis is spot on."</p>
          <p style={{ fontSize:12, color:'rgba(255,255,255,0.4)', marginTop:10 }}>— Priya S., Pune</p>
        </div>
      </div>

      <div style={{ background:'#fff', padding:60, display:'flex', flexDirection:'column', justifyContent:'center' }}>
        <h2 style={{ fontSize:24, fontWeight:700, color:'#1c1a17', marginBottom:6 }}>Sign in to CureAI</h2>
        <p style={{ fontSize:14, color:'#8a8378', marginBottom:32 }}>Your personal health assistant is waiting</p>

        {err && (
          <div style={{ background:'#fde8e9', border:'1px solid #f5c6ca', borderRadius:8, padding:'12px 14px', fontSize:13, color:'#c1121f', marginBottom:20, display:'flex', alignItems:'center', gap:8 }}>
            ⚠️ {err}
          </div>
        )}

        <form onSubmit={submit}>
          <label style={{ fontSize:13, fontWeight:500, display:'block', marginBottom:6 }}>Email address</label>
          <input type="email" style={inp}
            value={form.email}
            onChange={e => { setForm({...form, email:e.target.value}); setErr('') }}
            placeholder="you@example.com" />

          <label style={{ fontSize:13, fontWeight:500, display:'block', marginBottom:6 }}>Password</label>
          <input type="password" style={{ ...inp, marginBottom:24 }}
            value={form.password}
            onChange={e => { setForm({...form, password:e.target.value}); setErr('') }}
            placeholder="Your password" />

          <button type="submit" disabled={busy}
            style={{ width:'100%', padding:13, borderRadius:10, border:'none', background:'#2d6a4f', color:'#fff', fontSize:15, fontWeight:600, cursor:'pointer', ...f }}>
            {busy ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p style={{ textAlign:'center', fontSize:13, color:'#8a8378', marginTop:20 }}>
          No account? <span style={{ color:'#2d6a4f', fontWeight:500, cursor:'pointer' }} onClick={() => nav('/signup')}>Create one free</span>
        </p>
        <p style={{ textAlign:'center', fontSize:13, marginTop:8 }}>
          <span style={{ color:'#2d6a4f', cursor:'pointer' }} onClick={() => nav('/')}>← Back to home</span>
        </p>
      </div>
    </div>
  )
}