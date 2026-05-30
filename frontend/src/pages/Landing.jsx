import { useNavigate } from 'react-router-dom'

const f = { fontFamily: 'Outfit, sans-serif' }
const sage = '#2d6a4f'
const sand = '#f7f4ef'
const sand3 = '#ddd9d0'
const ink = '#1c1a17'
const ink3 = '#8a8378'

export default function Landing() {
  const nav = useNavigate()
  return (
    <div style={{ ...f, minHeight: '100vh', background: sand }}>

      {/* NAV */}
      <nav style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'18px 40px', background:'#fff', borderBottom:`1px solid ${sand3}` }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, fontWeight:700, fontSize:17, color:ink }}>
          <div style={{ width:30, height:30, background:sage, borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', color:'#fff' }}>❤</div>
          CureAI
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <button onClick={() => nav('/login')}  style={{ padding:'8px 20px', borderRadius:8, border:`1px solid ${sand3}`, background:'transparent', cursor:'pointer', fontSize:14, ...f }}>Sign in</button>
          <button onClick={() => nav('/signup')} style={{ padding:'8px 20px', borderRadius:8, border:'none', background:sage, color:'#fff', cursor:'pointer', fontSize:14, fontWeight:500, ...f }}>Get started free</button>
        </div>
      </nav>

      {/* HERO */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:40, padding:'70px 40px', maxWidth:1100, margin:'0 auto', alignItems:'center' }}>
        <div>
          <div style={{ display:'inline-flex', alignItems:'center', gap:6, background:'#d8f3dc', color:sage, fontSize:12, fontWeight:500, padding:'5px 14px', borderRadius:20, marginBottom:24 }}>
            <span style={{ width:6, height:6, borderRadius:'50%', background:sage, display:'inline-block' }}/>
            AI-powered health companion
          </div>
          <h1 style={{ fontSize:46, fontWeight:700, lineHeight:1.1, color:ink, marginBottom:16, letterSpacing:-1 }}>
            Your health,<br/>
            <em style={{ fontStyle:'italic', color:sage }}>understood</em><br/>
            instantly.
          </h1>
          <p style={{ fontSize:16, color:ink3, lineHeight:1.7, maxWidth:420, marginBottom:32 }}>
            Describe symptoms by chat or voice, upload images of skin conditions, find nearby hospitals and pharmacies — all in one place.
          </p>
          <div style={{ display:'flex', gap:12 }}>
            <button onClick={() => nav('/signup')} style={{ padding:'13px 28px', borderRadius:10, border:'none', background:sage, color:'#fff', fontSize:15, fontWeight:600, cursor:'pointer', ...f }}>Start for free</button>
            <button onClick={() => nav('/login')}  style={{ padding:'13px 28px', borderRadius:10, border:`1.5px solid ${sand3}`, background:'transparent', color:ink, fontSize:15, fontWeight:500, cursor:'pointer', ...f }}>Sign in</button>
          </div>
        </div>

        {/* DEMO CARD */}
        <div style={{ background:'#fff', borderRadius:20, border:`1px solid ${sand3}`, padding:24 }}>
          <div style={{ fontSize:11, fontWeight:600, color:ink3, letterSpacing:'0.05em', textTransform:'uppercase', marginBottom:16 }}>Live demo</div>
          <div style={{ display:'flex', flexDirection:'column', gap:10, marginBottom:16 }}>
            <div style={{ background:'#ede9e2', borderRadius:'12px 12px 4px 12px', padding:'10px 14px', fontSize:13, color:'#3e3b35', alignSelf:'flex-end', maxWidth:'80%' }}>
              I have fever since 2 days with body ache
            </div>
            <div style={{ background:'#d8f3dc', borderRadius:'4px 12px 12px 12px', padding:'10px 14px', fontSize:13, color:sage, maxWidth:'90%' }}>
              <strong>Based on your symptoms:</strong><br/>
              This sounds like viral fever. Rest, stay hydrated, take Paracetamol (Crocin) 500mg every 6 hours.
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:8, background:'#fde8e9', border:'1px solid #f5c6ca', borderRadius:8, padding:'9px 12px', fontSize:12, color:'#c1121f', fontWeight:500 }}>
              ⚠️ If fever exceeds 103°F or lasts 3+ days — see a doctor
            </div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
            {[['🎙️','Voice in Hindi/English'],['📸','Image analysis'],['📍','Nearby hospitals'],['💊','Medicine reminders']].map(([ic,lb]) => (
              <div key={lb} style={{ display:'flex', alignItems:'center', gap:7, fontSize:12, color:ink3, padding:'8px 10px', background:sand, borderRadius:8, border:`1px solid ${sand3}` }}>
                {ic} {lb}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FEATURES */}
      <div style={{ padding:'40px 40px 20px', maxWidth:1100, margin:'0 auto' }}>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16 }}>
          {[
            ['🩺','Symptom Checker','Describe how you feel. AI assesses severity and gives actionable advice.'],
            ['🎙️','Voice Assistant','Speak in Hindi or English. Perfect when typing feels too hard.'],
            ['📸','Image Analysis','Upload rash or wound photos. AI gives visual health assessment.'],
            ['📍','Find Nearby Care','Hospitals, clinics, pharmacies filtered by distance and open now.'],
            ['💊','Medicine Reminders','Never miss a dose. Smart reminders with dosage and timing.'],
            ['🚨','Smart Alerts',"When symptoms are serious, CureAI flags it and guides you to care."],
          ].map(([ic,h,p]) => (
            <div key={h} style={{ background:'#fff', borderRadius:14, border:`1px solid ${sand3}`, padding:22 }}>
              <div style={{ fontSize:28, marginBottom:12 }}>{ic}</div>
              <div style={{ fontSize:14, fontWeight:600, color:ink, marginBottom:6 }}>{h}</div>
              <p style={{ fontSize:13, color:ink3, lineHeight:1.6 }}>{p}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{ background:ink, borderRadius:20, margin:'40px 40px 60px', padding:'48px 50px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:30, maxWidth:1020 }}>
        <div>
          <h2 style={{ fontSize:26, fontWeight:700, color:'#fff', lineHeight:1.2, marginBottom:8 }}>
            Health guidance that is<br/><em style={{ fontStyle:'italic', color:'#f2cc8f' }}>always on, always there.</em>
          </h2>
          <p style={{ fontSize:14, color:'rgba(255,255,255,0.6)' }}>Free to start. No credit card. Works in Hindi and English.</p>
        </div>
        <button onClick={() => nav('/signup')} style={{ padding:'14px 30px', borderRadius:10, fontSize:15, fontWeight:600, background:'#fff', color:ink, border:'none', cursor:'pointer', whiteSpace:'nowrap', ...f }}>
          Create free account
        </button>
      </div>
    </div>
  )
}
