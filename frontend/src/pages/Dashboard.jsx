import { useState, useRef, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api'

/* ─── helpers ────────────────────────────────────────────────── */
const getUser  = () => { try { return JSON.parse(localStorage.getItem('cureai_user')) } catch { return null } }
const saveUser = d  => { const o = getUser()||{}; localStorage.setItem('cureai_user', JSON.stringify({...o,...d})) }

/* ─── design system ──────────────────────────────────────────── */
const DS = {
  light: {
    bg:        '#F4F1EC',
    canvas:    '#FDFCFA',
    card:      '#FFFFFF',
    card2:     '#F8F6F2',
    border:    '#E8E3D9',
    borderHov: '#2B5F45',
    ink:       '#1A1714',
    ink2:      '#3D3830',
    ink3:      '#8C857A',
    ink4:      '#B8B0A6',
    sage:      '#2B5F45',
    sageMid:   '#3D7A5C',
    sagePale:  '#E8F4EE',
    sagePop:   '#1E4A35',
    red:       '#B8292E',
    redPale:   '#FBEAEB',
    gold:      '#A0720D',
    goldPale:  '#FBF4E4',
    blue:      '#1B5FA3',
    bluePale:  '#E6EEF9',
    glow:      'rgba(43,95,69,0.12)',
    shadow:    '0 1px 3px rgba(26,23,20,0.06), 0 8px 24px rgba(26,23,20,0.04)',
    shadowMd:  '0 4px 16px rgba(26,23,20,0.08), 0 1px 3px rgba(26,23,20,0.04)',
    shadowLg:  '0 20px 60px rgba(26,23,20,0.12)',
  },
  dark: {
    bg:        '#0E1110',
    canvas:    '#121815',
    card:      '#1A2019',
    card2:     '#1F271E',
    border:    '#263225',
    borderHov: '#4ADE80',
    ink:       '#EDF2EE',
    ink2:      '#C8D4C9',
    ink3:      '#6E8070',
    ink4:      '#3D4D3F',
    sage:      '#4ADE80',
    sageMid:   '#34D369',
    sagePale:  '#0F2016',
    sagePop:   '#6EF09A',
    red:       '#F07070',
    redPale:   '#1E0F0F',
    gold:      '#F0BF6A',
    goldPale:  '#1E1608',
    blue:      '#6EB0F0',
    bluePale:  '#0F1820',
    glow:      'rgba(74,222,128,0.08)',
    shadow:    '0 1px 3px rgba(0,0,0,0.3), 0 8px 24px rgba(0,0,0,0.2)',
    shadowMd:  '0 4px 16px rgba(0,0,0,0.3)',
    shadowLg:  '0 20px 60px rgba(0,0,0,0.5)',
  }
}

/* ─── global styles ──────────────────────────────────────────── */
const CSS = (t, dark) => `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  ::-webkit-scrollbar { width: 3px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: ${t.border}; border-radius: 3px; }

  @keyframes fadeUp   { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
  @keyframes fadeIn   { from{opacity:0} to{opacity:1} }
  @keyframes msgIn    { from{opacity:0;transform:translateY(8px) scale(.98)} to{opacity:1;transform:translateY(0) scale(1)} }
  @keyframes spin     { to{transform:rotate(360deg)} }
  @keyframes pulse    { 0%,100%{opacity:1} 50%{opacity:.35} }
  @keyframes shimmer  { from{background-position:200% 0} to{background-position:-200% 0} }
  @keyframes scoreIn  { from{stroke-dashoffset:283} to{stroke-dashoffset:var(--dash)} }
  @keyframes slideIn  { from{opacity:0;transform:translateX(-10px)} to{opacity:1;transform:translateX(0)} }

  .hov-card { transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease; }
  .hov-card:hover { transform: translateY(-2px); box-shadow: ${t.shadowLg} !important; border-color: ${t.borderHov} !important; }

  .hov-btn { transition: all .15s ease; cursor: pointer; }
  .hov-btn:hover { filter: brightness(1.07); transform: translateY(-1px); }
  .hov-btn:active { transform: translateY(0); filter: brightness(.95); }
  .hov-btn:disabled { opacity: .5; cursor: not-allowed; transform: none !important; filter: none !important; }

  .nav-item { transition: all .15s ease; cursor: pointer; border-radius: 8px; }
  .nav-item:hover { background: ${t.sagePale} !important; color: ${t.sage} !important; }
  .nav-item.active { background: ${t.sagePale}; color: ${t.sage}; }

  .chip { transition: all .15s ease; cursor: pointer; }
  .chip:hover { border-color: ${t.sage}; color: ${t.sage}; background: ${t.sagePale} !important; }

  input:focus, select:focus, textarea:focus {
    outline: none;
    border-color: ${t.sage} !important;
    box-shadow: 0 0 0 3px ${t.glow};
  }

  input::placeholder, textarea::placeholder { color: ${t.ink4}; }

  .progress-bar {
    height: 100%;
    border-radius: inherit;
    background: ${t.sage};
    transition: width .8s cubic-bezier(.4,0,.2,1);
  }

  .skeleton {
    background: linear-gradient(90deg, ${t.card2} 25%, ${t.border} 50%, ${t.card2} 75%);
    background-size: 400% 100%;
    animation: shimmer 1.5s infinite;
    border-radius: 6px;
  }
`

/* ─── micro components ───────────────────────────────────────── */
const Spin = ({ size=16, color }) => (
  <span style={{
    display:'inline-block', width:size, height:size,
    border:`2px solid ${color||'currentColor'}33`,
    borderTopColor: color||'currentColor',
    borderRadius:'50%', animation:'spin .65s linear infinite', flexShrink:0
  }}/>
)

const Pill = ({ label, color, bg }) => (
  <span style={{
    display:'inline-flex', alignItems:'center', gap:5,
    padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:500,
    background:bg, color:color, letterSpacing:'.01em',
  }}>
    <span style={{width:5,height:5,borderRadius:'50%',background:color,display:'inline-block',flexShrink:0}}/>
    {label}
  </span>
)

const Divider = ({ t }) => <div style={{height:1,background:t.border,margin:'2px 0'}}/>

/* ══════════════════════════════════════════════════════════════
   ROOT
══════════════════════════════════════════════════════════════ */
export default function Dashboard() {
  const [panel,   setPanel]   = useState('home')
  const [dark,    setDark]    = useState(() => localStorage.getItem('cure_dark') === '1')
  const [userName, setUserName] = useState(() => getUser()?.name || '')
  const nav  = useNavigate()
  const user = getUser()
  const t    = dark ? DS.dark : DS.light

  useEffect(() => { if (!user) nav('/login') }, [])
  useEffect(() => {
    localStorage.setItem('cure_dark', dark ? '1' : '0')
    document.documentElement.style.setProperty('--sage', t.sage)
    document.documentElement.style.setProperty('--sage-pale', t.sagePale)
  }, [dark])

  const NAVS = [
    { id:'home',    icon:<OverviewIcon/>, label:'Overview'         },
    { id:'chat',    icon:<ChatIcon/>,     label:'Health Assistant' },
    { id:'image',   icon:<ImageIcon/>,    label:'Image Analysis'   },
    { id:'dash',    icon:<VitalsIcon/>,   label:'Vitals'           },
    { id:'meds',    icon:<MedsIcon/>,     label:'Medicines'        },
    { id:'nearby',  icon:<NearbyIcon/>,   label:'Find Nearby'      },
    { id:'profile', icon:<ProfileIcon/>,  label:'My Profile'       },
  ]

  const f = "'DM Sans', sans-serif"

  return (
    <>
      <style>{CSS(t, dark)}</style>

      <div style={{
        display:'grid', gridTemplateColumns:'220px 1fr', gridTemplateRows:'56px 1fr',
        height:'100vh', overflow:'hidden', background:t.bg,
        fontFamily:f, color:t.ink,
      }}>

        {/* ── TOP BAR ──────────────────────────────────────────── */}
        <div style={{
          gridColumn:'1/-1', background:t.canvas,
          borderBottom:`1px solid ${t.border}`,
          display:'flex', alignItems:'center', justifyContent:'space-between',
          padding:'0 20px 0 0', zIndex:30,
        }}>
          {/* Logo section */}
          <div style={{
            width:220, padding:'0 20px', display:'flex', alignItems:'center', gap:10,
            borderRight:`1px solid ${t.border}`, height:'100%',
          }}>
            <div style={{
              width:32, height:32, background:t.sage, borderRadius:9,
              display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
            }}>
              <HeartIcon color="#fff" size={16}/>
            </div>
            <span style={{fontFamily:"'DM Serif Display', serif", fontSize:17, fontWeight:400, color:t.ink, letterSpacing:'-.01em'}}>
              CureAI
            </span>
          </div>

          {/* Page title */}
          <div style={{flex:1, padding:'0 24px'}}>
            <span style={{fontSize:13, fontWeight:500, color:t.ink3}}>
              {NAVS.find(n=>n.id===panel)?.label || 'Overview'}
            </span>
          </div>

          {/* Right controls */}
          <div style={{display:'flex', alignItems:'center', gap:10}}>
            <button className="hov-btn" onClick={()=>setDark(d=>!d)} style={{
              padding:'6px 14px', borderRadius:8, fontSize:12, fontWeight:500,
              border:`1px solid ${t.border}`, background:'transparent', color:t.ink3,
              letterSpacing:'.01em',
            }}>{dark ? '☀ Light' : '☾ Dark'}</button>

            <div style={{
              display:'flex', alignItems:'center', gap:9,
              padding:'5px 14px 5px 6px',
              border:`1px solid ${t.border}`, borderRadius:24,
              background:t.card2, cursor:'pointer',
            }}>
              <div style={{
                width:28, height:28, borderRadius:'50%',
                background:t.sage, color:'#fff',
                fontSize:12, fontWeight:600,
                display:'flex', alignItems:'center', justifyContent:'center',
              }}>{(userName||user?.name||'U')[0].toUpperCase()}</div>
              <span style={{fontSize:13, fontWeight:500, color:t.ink2}}>{userName || user?.name}</span>
            </div>
          </div>
        </div>

        {/* ── SIDEBAR ──────────────────────────────────────────── */}
        <div style={{
          background:t.canvas, borderRight:`1px solid ${t.border}`,
          display:'flex', flexDirection:'column', overflow:'hidden',
        }}>
          <nav style={{flex:1, overflowY:'auto', padding:'16px 12px'}}>
            <div style={{
              fontSize:10, fontWeight:600, color:t.ink4,
              letterSpacing:'.1em', textTransform:'uppercase',
              padding:'0 8px 10px',
            }}>Navigation</div>

            {NAVS.map(n => (
              <div key={n.id} className={`nav-item${panel===n.id?' active':''}`}
                onClick={()=>setPanel(n.id)} style={{
                  display:'flex', alignItems:'center', gap:10,
                  padding:'9px 10px', marginBottom:2,
                  color: panel===n.id ? t.sage : t.ink3,
                  fontWeight: panel===n.id ? 600 : 400,
                  fontSize:13,
                }}>
                <span style={{color:panel===n.id?t.sage:t.ink4, flexShrink:0}}>{n.icon}</span>
                {n.label}
              </div>
            ))}
          </nav>

          <div style={{padding:'14px 12px', borderTop:`1px solid ${t.border}`}}>
            <div className="hov-btn" onClick={()=>{localStorage.removeItem('cureai_user');window.location.href='/'}}
              style={{
                display:'flex', alignItems:'center', gap:10, padding:'9px 10px',
                borderRadius:8, color:t.red, fontSize:13, fontWeight:400,
              }}>
              <SignOutIcon color={t.red}/> Sign out
            </div>
          </div>
        </div>

        {/* ── CONTENT ──────────────────────────────────────────── */}
        <div style={{overflowY:'auto', background:t.bg}}>
          {panel==='home'    && <HomePanel    user={user} go={setPanel} t={t} dark={dark}/>}
          {panel==='chat'    && <ChatPanel    user={user} t={t}/>}
          {panel==='image'   && <ImagePanel   t={t}/>}
          {panel==='dash'    && <VitalsPanel  t={t}/>}
          {panel==='meds'    && <MedsPanel    t={t}/>}
          {panel==='nearby'  && <NearbyPanel  t={t}/>}
          {panel==='profile' && <ProfilePanel t={t} dark={dark} onNameChange={setUserName}/>}
        </div>

      </div>
    </>
  )
}

/* ── SVG Icons ───────────────────────────────────────────────── */
const OverviewIcon = () => <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><rect x="1" y="1" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.3"/><rect x="8.5" y="1" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.3"/><rect x="1" y="8.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.3"/><rect x="8.5" y="8.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.3"/></svg>
const ChatIcon    = () => <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M2 3.5C2 2.67 2.67 2 3.5 2h8C12.33 2 13 2.67 13 3.5v6c0 .83-.67 1.5-1.5 1.5H9l-2 2-2-2H3.5C2.67 11 2 10.33 2 9.5v-6Z" stroke="currentColor" strokeWidth="1.3"/></svg>
const ImageIcon   = () => <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><rect x="1.5" y="2.5" width="12" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.3"/><circle cx="5" cy="5.5" r="1.2" stroke="currentColor" strokeWidth="1.1"/><path d="m1.5 10 3.5-3 2.5 2.5 2-1.5 3.5 3" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/></svg>
const VitalsIcon  = () => <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M1 7.5h2.5L5 3.5l2 8 2-6 1.5 4H14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
const MedsIcon    = () => <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><circle cx="7.5" cy="7.5" r="5.5" stroke="currentColor" strokeWidth="1.3"/><path d="M7.5 4.5v6M4.5 7.5h6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
const NearbyIcon  = () => <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M7.5 1.5C5.01 1.5 3 3.51 3 6c0 3.75 4.5 7.5 4.5 7.5S12 9.75 12 6c0-2.49-2.01-4.5-4.5-4.5Z" stroke="currentColor" strokeWidth="1.3"/><circle cx="7.5" cy="6" r="1.5" stroke="currentColor" strokeWidth="1.2"/></svg>
const ProfileIcon = () => <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><circle cx="7.5" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.3"/><path d="M2.5 13c0-2.76 2.24-5 5-5s5 2.24 5 5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
const HeartIcon   = ({color='currentColor', size=15}) => <svg width={size} height={size} viewBox="0 0 15 15" fill="none"><path d="M7.5 13s-6-3.5-6-7.5C1.5 3.01 3.26 1.5 5 1.5c1 0 2.1.6 2.5 1.5.4-.9 1.5-1.5 2.5-1.5 1.74 0 3.5 1.51 3.5 4C13.5 9.5 7.5 13 7.5 13Z" fill={color}/></svg>
const SignOutIcon = ({color='currentColor'}) => <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M5 2.5H3C2.17 2.5 1.5 3.17 1.5 4v7c0 .83.67 1.5 1.5 1.5h2M10 10.5l3-3-3-3M13 7.5H5" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
const AddIcon     = () => <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M6.5 1.5v10M1.5 6.5h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
const CheckIcon   = () => <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="m2 6 3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
const TrashIcon   = () => <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M2 3.5h9M4.5 3.5V2.5c0-.28.22-.5.5-.5h3c.28 0 .5.22.5.5v1M5.5 6v3.5M7.5 6v3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/><path d="M3.5 3.5l.5 7h5l.5-7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
const MicIcon     = () => <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="4.5" y="1" width="5" height="8" rx="2.5" stroke="currentColor" strokeWidth="1.3"/><path d="M2 7c0 2.76 2.24 5 5 5s5-2.24 5-5M7 12v1.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
const SendIcon    = () => <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M12.5 1.5 1 6l4.5 1.5L12.5 1.5Zm0 0L7.5 12 6 7.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>

/* ══════════════════════════════════════════════════════════════
   SECTION HEADER
══════════════════════════════════════════════════════════════ */
function PageHeader({ title, subtitle, action, t }) {
  return (
    <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:28, animation:'fadeUp .3s ease'}}>
      <div>
        <h1 style={{fontFamily:"'DM Serif Display', serif", fontSize:28, fontWeight:400, color:t.ink, letterSpacing:'-.02em', lineHeight:1.15}}>
          {title}
        </h1>
        {subtitle && <p style={{fontSize:13, color:t.ink3, marginTop:5, fontWeight:400}}>{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   CARD
══════════════════════════════════════════════════════════════ */
function Card({ children, t, style={}, hover=false }) {
  return (
    <div className={hover?'hov-card':''} style={{
      background:t.card, border:`1px solid ${t.border}`,
      borderRadius:14, padding:20, boxShadow:t.shadow,
      ...style
    }}>{children}</div>
  )
}

/* ══════════════════════════════════════════════════════════════
   TOAST
══════════════════════════════════════════════════════════════ */
function Toast({ msg, ok, t }) {
  if (!msg) return null
  return (
    <div style={{
      display:'flex', alignItems:'center', gap:9,
      padding:'10px 14px', borderRadius:10, fontSize:13, fontWeight:500,
      marginBottom:16, animation:'fadeIn .2s ease',
      background: ok ? t.sagePale : t.redPale,
      color:       ok ? t.sage    : t.red,
      border:     `1px solid ${ok ? t.sage+'33' : t.red+'33'}`,
    }}>
      {ok ? <CheckIcon/> : '⚠'} {msg}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   INPUT
══════════════════════════════════════════════════════════════ */
function Input({ label, t, style={}, ...props }) {
  return (
    <div style={{marginBottom:14}}>
      {label && <div style={{fontSize:12, fontWeight:500, color:t.ink3, marginBottom:5, letterSpacing:'.01em'}}>{label}</div>}
      <input style={{
        width:'100%', padding:'9px 12px',
        borderRadius:8, border:`1px solid ${t.border}`,
        fontSize:13, background:t.card2, color:t.ink,
        transition:'border-color .15s, box-shadow .15s',
        ...style
      }} {...props}/>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   HOME / OVERVIEW
══════════════════════════════════════════════════════════════ */
function HomePanel({ user, go, t, dark }) {
  const hr = new Date().getHours()
  const greet = hr<12 ? 'Good morning' : hr<17 ? 'Good afternoon' : 'Good evening'
  const date = new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})

  const [score,  setScore]  = useState(null)
  const [vitals, setVitals] = useState(null)
  const [meds,   setMeds]   = useState([])
  const [chat,   setChat]   = useState(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    Promise.all([
      api.get('/health/score').then(r=>setScore(r.data)).catch(()=>{}),
      api.get('/health/vitals').then(r=>setVitals(r.data)).catch(()=>{}),
      api.get('/health/medicines').then(r=>setMeds(r.data||[])).catch(()=>{}),
      api.get('/chat/history').then(r=>{
        const msgs = r.data||[]
        setChat([...msgs].reverse().find(m=>m.role==='assistant')||null)
      }).catch(()=>{}),
    ]).finally(()=>setLoaded(true))
  }, [])

  const taken = meds.filter(m=>!!m.taken).length
  const Skel  = ({w='100%',h=14}) => <div className="skeleton" style={{width:w,height:h,borderRadius:6}}/>

  const FEATURES = [
    {id:'chat',   label:'Health Assistant', sub:'AI-powered symptom guidance', icon:<ChatIcon/>  },
    {id:'image',  label:'Image Analysis',   sub:'Visual AI health assessment',  icon:<ImageIcon/>  },
    {id:'nearby', label:'Find Nearby',      sub:'Hospitals & pharmacies',       icon:<NearbyIcon/> },
    {id:'dash',   label:'Vitals',           sub:'Track your health metrics',    icon:<VitalsIcon/> },
    {id:'meds',   label:'Medicines',        sub:'Daily medication tracker',     icon:<MedsIcon/>   },
  ]

  return (
    <div style={{padding:28, maxWidth:1080}}>

      {/* Hero greeting */}
      <div style={{
        background: dark
          ? `linear-gradient(135deg, #0E2018 0%, #142A1E 100%)`
          : `linear-gradient(135deg, #1E4A35 0%, #2B5F45 100%)`,
        borderRadius:18, padding:'28px 32px', marginBottom:24,
        display:'flex', justifyContent:'space-between', alignItems:'center',
        animation:'fadeUp .4s ease',
        boxShadow: `0 8px 32px ${dark?'rgba(74,222,128,.06)':'rgba(43,95,69,.25)'}`,
      }}>
        <div>
          <div style={{fontSize:12, fontWeight:500, color:'rgba(255,255,255,.5)', letterSpacing:'.05em', marginBottom:6, textTransform:'uppercase'}}>
            {date}
          </div>
          <h2 style={{
            fontFamily:"'DM Serif Display', serif", fontSize:30, fontWeight:400,
            color:'#fff', lineHeight:1.2, letterSpacing:'-.02em',
          }}>{greet},<br/>{user?.name}</h2>
          <p style={{fontSize:13, color:'rgba(255,255,255,.55)', marginTop:8}}>
            Your health companion is ready for you.
          </p>
        </div>

        <div style={{display:'flex', flexDirection:'column', gap:8}}>
          <button className="hov-btn" onClick={()=>go('chat')} style={{
            padding:'11px 22px', borderRadius:10, border:'none',
            background:'#fff', color:'#1E4A35',
            fontSize:13, fontWeight:600, whiteSpace:'nowrap',
            boxShadow:'0 2px 12px rgba(0,0,0,.15)',
          }}>Start health chat</button>
          <button className="hov-btn" onClick={()=>go('image')} style={{
            padding:'11px 22px', borderRadius:10, border:'1px solid rgba(255,255,255,.2)',
            background:'rgba(255,255,255,.08)', color:'rgba(255,255,255,.85)',
            fontSize:13, fontWeight:500, whiteSpace:'nowrap', backdropFilter:'blur(8px)',
          }}>Upload image</button>
        </div>
      </div>

      {/* Feature strip */}
      <div style={{display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:10, marginBottom:22}}>
        {FEATURES.map((f,i)=>(
          <div key={f.id} className="hov-card" onClick={()=>go(f.id)} style={{
            background:t.card, border:`1px solid ${t.border}`,
            borderRadius:12, padding:'16px 14px', cursor:'pointer',
            boxShadow:t.shadow,
            animation:`fadeUp .35s ease both`,
            animationDelay:`${i*50}ms`,
          }}>
            <div style={{
              width:32, height:32, borderRadius:8, background:t.sagePale,
              display:'flex', alignItems:'center', justifyContent:'center',
              color:t.sage, marginBottom:10,
            }}>{f.icon}</div>
            <div style={{fontSize:12, fontWeight:600, color:t.ink, marginBottom:2}}>{f.label}</div>
            <div style={{fontSize:11, color:t.ink3, lineHeight:1.4}}>{f.sub}</div>
          </div>
        ))}
      </div>

      {/* 3-col stat row */}
      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:14, marginBottom:14}}>

        {/* Health Score */}
        <Card t={t}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16}}>
            <span style={{fontSize:12, fontWeight:600, color:t.ink, letterSpacing:'.01em'}}>Health Score</span>
            <span className="hov-btn" onClick={()=>go('dash')} style={{fontSize:11, color:t.sage, fontWeight:500}}>View details →</span>
          </div>
          {!loaded ? <Skel h={80}/> : !score ? (
            <p style={{fontSize:12,color:t.ink3}}>Could not load.</p>
          ) : (
            <>
              <div style={{display:'flex', alignItems:'center', gap:16, marginBottom:14}}>
                {/* SVG radial score */}
                <svg width={70} height={70} viewBox="0 0 90 90" style={{flexShrink:0}}>
                  <circle cx="45" cy="45" r="38" fill="none" stroke={t.border} strokeWidth="8"/>
                  <circle cx="45" cy="45" r="38" fill="none" stroke={score.color} strokeWidth="8"
                    strokeLinecap="round" strokeDasharray="239"
                    strokeDashoffset={239 - (score.score/100)*239}
                    transform="rotate(-90 45 45)"
                    style={{transition:'stroke-dashoffset .9s ease'}}/>
                  <text x="45" y="50" textAnchor="middle" fontSize="20" fontWeight="700"
                    fill={score.color} fontFamily="DM Sans, sans-serif">{score.score}</text>
                </svg>
                <div>
                  <div style={{fontSize:15, fontWeight:700, color:score.color}}>{score.rating}</div>
                  <div style={{fontSize:11, color:t.ink3, marginTop:2}}>out of 100</div>
                  {!score.has_vitals && (
                    <div style={{fontSize:11, color:t.ink3, marginTop:6, padding:'4px 8px',
                      background:t.goldPale, borderRadius:5, color:t.gold}}>Add vitals</div>
                  )}
                </div>
              </div>
              {['vitals','medicines','activity'].map(k=>{
                const max = k==='vitals'?60:20
                const val = score.breakdown[k]||0
                return (
                  <div key={k} style={{marginBottom:7}}>
                    <div style={{display:'flex', justifyContent:'space-between', marginBottom:3}}>
                      <span style={{fontSize:11, color:t.ink3, textTransform:'capitalize'}}>{k}</span>
                      <span style={{fontSize:11, fontWeight:600, color:t.ink2}}>{val}/{max}</span>
                    </div>
                    <div style={{height:4, background:t.border, borderRadius:2, overflow:'hidden'}}>
                      <div className="progress-bar" style={{width:`${(val/max)*100}%`}}/>
                    </div>
                  </div>
                )
              })}
            </>
          )}
        </Card>

        {/* Recent chat */}
        <Card t={t}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16}}>
            <span style={{fontSize:12, fontWeight:600, color:t.ink}}>Recent Chat</span>
            <span className="hov-btn" onClick={()=>go('chat')} style={{fontSize:11, color:t.sage, fontWeight:500}}>Open →</span>
          </div>
          {!loaded ? <Skel h={80}/> : chat ? (
            <div style={{
              fontSize:12, color:t.ink2, lineHeight:1.75,
              padding:'10px 12px', borderRadius:10, background:t.card2,
              borderLeft:`2px solid ${t.sage}`,
            }}>{chat.content.slice(0,160)}{chat.content.length>160?'…':''}</div>
          ) : (
            <div style={{padding:'20px 0', textAlign:'center'}}>
              <div style={{fontSize:30, marginBottom:8}}>💬</div>
              <p style={{fontSize:12, color:t.ink3, marginBottom:12}}>No conversations yet</p>
              <button className="hov-btn" onClick={()=>go('chat')} style={{
                padding:'7px 16px', borderRadius:8,
                border:`1.5px dashed ${t.sage}66`, background:t.sagePale,
                color:t.sage, fontSize:12, fontWeight:500,
              }}>Start chatting</button>
            </div>
          )}
        </Card>

        {/* Medicines */}
        <Card t={t}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16}}>
            <span style={{fontSize:12, fontWeight:600, color:t.ink}}>Medicines Today</span>
            <span className="hov-btn" onClick={()=>go('meds')} style={{fontSize:11, color:t.sage, fontWeight:500}}>All →</span>
          </div>
          {!loaded ? <Skel h={80}/> : meds.length===0 ? (
            <div style={{padding:'20px 0', textAlign:'center'}}>
              <div style={{fontSize:30, marginBottom:8}}>💊</div>
              <p style={{fontSize:12, color:t.ink3, marginBottom:12}}>No medicines added</p>
              <button className="hov-btn" onClick={()=>go('meds')} style={{
                padding:'7px 16px', borderRadius:8,
                border:`1px solid ${t.border}`, background:t.card2,
                color:t.ink3, fontSize:12,
              }}>Add medicine</button>
            </div>
          ) : (
            <>
              <div style={{marginBottom:12}}>
                <div style={{display:'flex', justifyContent:'space-between', marginBottom:5}}>
                  <span style={{fontSize:11, color:t.ink3}}>{taken}/{meds.length} taken</span>
                  <span style={{fontSize:11, fontWeight:700, color:t.sage}}>{meds.length?Math.round((taken/meds.length)*100):0}%</span>
                </div>
                <div style={{height:5, background:t.border, borderRadius:3, overflow:'hidden'}}>
                  <div className="progress-bar" style={{width:`${meds.length?(taken/meds.length)*100:0}%`}}/>
                </div>
              </div>
              {meds.slice(0,4).map(m=>(
                <div key={m.id} style={{
                  display:'flex', justifyContent:'space-between', alignItems:'center',
                  padding:'6px 0', borderBottom:`1px solid ${t.border}66`, fontSize:12,
                }}>
                  <span style={{color:t.ink2, fontWeight:500}}>{m.name}</span>
                  <Pill
                    label={!!m.taken?'Taken':m.time}
                    color={!!m.taken?t.sage:t.gold}
                    bg={!!m.taken?t.sagePale:t.goldPale}
                  />
                </div>
              ))}
              {meds.length>4&&<div style={{fontSize:11,color:t.ink3,marginTop:6}}>+{meds.length-4} more</div>}
            </>
          )}
        </Card>
      </div>

      {/* Vitals quick strip */}
      {vitals && (
        <Card t={t} style={{animation:'fadeUp .5s ease'}}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14}}>
            <span style={{fontSize:12, fontWeight:600, color:t.ink}}>Latest Vitals</span>
            <span className="hov-btn" onClick={()=>go('dash')} style={{fontSize:11, color:t.sage, fontWeight:500}}>Update →</span>
          </div>
          <div style={{display:'grid', gridTemplateColumns:'repeat(6,1fr)', gap:0}}>
            {[
              ['Heart Rate', vitals.heart_rate?`${vitals.heart_rate} bpm`:'—'],
              ['Blood Pressure', vitals.bp||'—'],
              ['SpO2', vitals.spo2?`${vitals.spo2}%`:'—'],
              ['BMI', vitals.bmi||'—'],
              ['Sleep', vitals.sleep_hours?`${vitals.sleep_hours}h`:'—'],
              ['Stress', vitals.stress_level||'—'],
            ].map(([k,v],i)=>(
              <div key={k} style={{
                textAlign:'center', padding:'10px 8px',
                borderRight: i<5 ? `1px solid ${t.border}` : 'none',
              }}>
                <div style={{fontSize:10, color:t.ink3, marginBottom:5, fontWeight:500, letterSpacing:'.02em'}}>{k}</div>
                <div style={{fontSize:15, fontWeight:700, color:t.ink, fontFamily:"'JetBrains Mono', monospace"}}>{v}</div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   CHAT
══════════════════════════════════════════════════════════════ */
const WELCOME_MSG = {
  role:'ai',
  content:"Namaste! I'm your CureAI health assistant.\n\nDescribe your symptoms, ask about medicines, or speak using the mic button — I understand Hindi and English both.\n\nHow are you feeling today?",
}
const CHIPS = ['Fever and cold', 'Headache', 'Stomach pain', 'Skin rash', 'Feeling anxious', 'Medicine info']

function ChatPanel({ user, t }) {
  const [msgs,    setMsgs]    = useState([WELCOME_MSG])
  const [input,   setInput]   = useState('')
  const [busy,    setBusy]    = useState(false)
  const [lang,    setLang]    = useState('en-IN')
  const [voice,   setVoice]   = useState(false)
  const [loading, setLoading] = useState(true)
  const endRef   = useRef(null)
  const recogRef = useRef(null)
  const taRef    = useRef(null)

  useEffect(() => {
    api.get('/chat/history').then(r=>{
      if (r.data?.length>0) {
        const h = r.data.map(m=>({
          role:     m.role==='assistant'?'ai':m.role,
          content:  m.content,
          severity: m.severity,
          time:     m.time,
        }))
        setMsgs([WELCOME_MSG,...h])
      }
    }).catch(()=>{}).finally(()=>setLoading(false))
  }, [])

  useEffect(()=>{ endRef.current?.scrollIntoView({behavior:'smooth'}) }, [msgs, busy])

  // send() replaced by sendMsg() above with voice-stop integration

  // ── Voice refs (all mutable, no re-render needed) ─────────────
  const voiceActive  = useRef(false)   // true = user wants mic on
  const sessionId    = useRef(0)       // increment to invalidate old sessions (race guard)
  const langRef      = useRef(lang)    // always-current lang for closures
  useEffect(() => { langRef.current = lang }, [lang])

  const stopVoice = useCallback(() => {
    voiceActive.current = false
    sessionId.current++                // invalidate any pending restart
    try { recogRef.current?.abort() } catch {}  // abort is faster than stop
    recogRef.current = null
    setVoice(false)
  }, [])

  // Auto-stop voice when message is sent (fix bug 4)
  const sendMsg = useCallback(async (text) => {
    const msg = (text !== undefined ? text : input).trim()
    if (!msg || busy) return
    // Stop voice first so it doesn't keep mutating input
    if (voiceActive.current) stopVoice()
    setInput('')
    if (taRef.current) taRef.current.style.height = 'auto'
    setBusy(true)
    const all = [...msgs, { role:'user', content:msg }]
    setMsgs(all)
    try {
      const history = all.slice(1).map(m => ({ role: m.role==='ai'?'assistant':'user', content:m.content }))
      const res = await api.post('/chat/send', { message:msg, history:history.slice(0,-1) })
      setMsgs(m => [...m, { role:'ai', content:res.data.reply, severity:res.data.severity }])
    } catch(e) {
      if (!e.response || e.response.status !== 401)
        setMsgs(m => [...m, { role:'ai', content:'Could not connect to the AI. Please ensure the backend is running.' }])
    }
    setBusy(false)
  }, [input, busy, msgs, stopVoice])

  const toggleVoice = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { alert('Voice input requires Chrome or Edge.\n\nTip: Make sure you are on localhost (not a file://) and microphone permission is allowed.'); return }
    if (voiceActive.current) { stopVoice(); return }

    voiceActive.current = true
    setVoice(true)
    setInput('')

    const mySessionId = ++sessionId.current  // capture ID for this session

    const startSession = () => {
      // Race guard: if a newer session was started, bail out
      if (!voiceActive.current || sessionId.current !== mySessionId) return

      let recognition
      try {
        recognition = new SR()
      } catch {
        stopVoice(); return
      }

      recognition.lang            = langRef.current  // always fresh (fix bug 1)
      recognition.interimResults  = true
      recognition.continuous      = true
      recognition.maxAlternatives = 1

      recognition.onresult = e => {
        if (!voiceActive.current) return
        let final = '', interim = ''
        for (let i = 0; i < e.results.length; i++) {
          if (e.results[i].isFinal) final   += e.results[i][0].transcript + ' '
          else                       interim += e.results[i][0].transcript
        }
        setInput((final + interim).trim())
      }

      recognition.onerror = e => {
        if (!voiceActive.current || sessionId.current !== mySessionId) return
        // 'no-speech' and 'aborted' are safe to restart; others are real errors
        if (e.error === 'no-speech' || e.error === 'aborted') return
        // network or not-allowed etc — stop entirely
        stopVoice()
      }

      recognition.onend = () => {
        // Only restart if this exact session is still wanted (fix double-fire bug 5)
        if (!voiceActive.current || sessionId.current !== mySessionId) return
        // Brief delay prevents tight restart loop that Chrome rate-limits
        setTimeout(startSession, 200)
      }

      try {
        recognition.start()
        recogRef.current = recognition
      } catch {
        // InvalidStateError = already started, or NotAllowed = permission denied
        stopVoice()
      }
    }

    startSession()
  }, [lang, stopVoice])

  const sevMap = {
    HIGH: { label:'High — seek care promptly', color:t.red,  bg:t.redPale  },
    MOD:  { label:'Moderate — monitor closely', color:t.gold, bg:t.goldPale },
    LOW:  { label:'Low — manage at home',       color:t.sage, bg:t.sagePale },
  }

  return (
    <div style={{display:'grid', gridTemplateColumns:'1fr 210px', height:'calc(100vh - 56px)', overflow:'hidden'}}>

      {/* Chat area */}
      <div style={{display:'flex', flexDirection:'column', overflow:'hidden'}}>

        {/* Chat header */}
        <div style={{
          padding:'12px 18px', background:t.canvas, borderBottom:`1px solid ${t.border}`,
          display:'flex', alignItems:'center', justifyContent:'space-between', flexShrink:0,
        }}>
          <div style={{display:'flex', alignItems:'center', gap:12}}>
            <div style={{
              width:38, height:38, borderRadius:11, background:t.sage,
              display:'flex', alignItems:'center', justifyContent:'center',
            }}><HeartIcon color="#fff" size={16}/></div>
            <div>
              <div style={{fontSize:14, fontWeight:600, color:t.ink, fontFamily:"'DM Serif Display', serif"}}>
                CureAI Health Assistant
              </div>
              <div style={{display:'flex', alignItems:'center', gap:5, marginTop:1}}>
                <span style={{width:6, height:6, borderRadius:'50%', background:'#22C55E',
                  display:'inline-block', animation:'pulse 2.5s infinite'}}/>
                <span style={{fontSize:11, color:t.ink3}}>Online · LLaMA 3.3 70B</span>
              </div>
            </div>
          </div>

          <div style={{display:'flex', gap:6}}>
            {[['en-IN','EN'],['hi-IN','हि']].map(([l,lb])=>(
              <button key={l} className="hov-btn" onClick={()=>setLang(l)} style={{
                padding:'4px 10px', borderRadius:6, fontSize:11, fontWeight:500,
                border:`1px solid ${lang===l?t.sage:t.border}`,
                background:lang===l?t.sage:'transparent',
                color:lang===l?'#fff':t.ink3,
              }}>{lb}</button>
            ))}
            <button className="hov-btn" onClick={async()=>{
              if(!window.confirm('Clear all chat history?')) return
              await api.delete('/chat/history').catch(()=>{})
              if (voiceActive.current) stopVoice()
              setMsgs([WELCOME_MSG])
            }} style={{
              padding:'4px 10px', borderRadius:6, fontSize:11,
              border:`1px solid ${t.border}`, background:'transparent', color:t.ink3,
            }}>Clear</button>
          </div>
        </div>

        {/* Messages */}
        <div style={{flex:1, overflowY:'auto', padding:'20px 18px', display:'flex',
          flexDirection:'column', gap:14, background:t.bg, minHeight:0}}>

          {loading && (
            <div style={{display:'flex', justifyContent:'center', padding:40}}>
              <Spin color={t.sage} size={22}/>
            </div>
          )}

          {msgs.map((m,i)=>(
            <div key={i} style={{
              display:'flex', gap:10,
              flexDirection: m.role==='user'?'row-reverse':'row',
              animation:'msgIn .25s ease both',
              animationDelay:`${Math.min(i*15,150)}ms`,
            }}>
              <div style={{
                width:32, height:32, borderRadius:10, flexShrink:0,
                display:'flex', alignItems:'center', justifyContent:'center',
                background: m.role==='user' ? t.border : t.sage,
                color:      m.role==='user' ? t.ink3   : '#fff',
                fontSize:11, fontWeight:700,
              }}>
                {m.role==='user' ? user?.name?.[0]?.toUpperCase()||'U' : <HeartIcon color="#fff" size={12}/>}
              </div>

              <div style={{maxWidth:'75%'}}>
                <div style={{
                  padding:'11px 14px', fontSize:13, lineHeight:1.8,
                  borderRadius: m.role==='user' ? '12px 3px 12px 12px' : '3px 12px 12px 12px',
                  background:   m.role==='user' ? t.sage   : t.card,
                  color:        m.role==='user' ? '#fff'   : t.ink2,
                  border:       m.role==='user' ? 'none'   : `1px solid ${t.border}`,
                  boxShadow:    t.shadow,
                  fontWeight: 400,
                }} dangerouslySetInnerHTML={{__html:
                  m.content
                    .replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>')
                    .replace(/\n/g,'<br/>')
                }}/>

                {m.severity && sevMap[m.severity] && (
                  <div style={{marginTop:5}}>
                    <Pill label={sevMap[m.severity].label}
                      color={sevMap[m.severity].color} bg={sevMap[m.severity].bg}/>
                  </div>
                )}

                {m.time && (
                  <div style={{fontSize:10, color:t.ink4, marginTop:3,
                    textAlign:m.role==='user'?'right':'left'}}>{m.time}</div>
                )}
              </div>
            </div>
          ))}

          {busy && (
            <div style={{display:'flex', gap:10, animation:'fadeIn .2s ease'}}>
              <div style={{width:32, height:32, borderRadius:10, background:t.sage,
                display:'flex', alignItems:'center', justifyContent:'center'}}>
                <HeartIcon color="#fff" size={12}/>
              </div>
              <div style={{padding:'12px 16px', background:t.card, border:`1px solid ${t.border}`,
                borderRadius:'3px 12px 12px 12px', display:'flex', gap:5, alignItems:'center',
                boxShadow:t.shadow}}>
                {[0,160,320].map(d=>(
                  <span key={d} style={{width:7, height:7, borderRadius:'50%', background:t.sage,
                    display:'inline-block', animation:`pulse 1.1s ${d}ms infinite`}}/>
                ))}
              </div>
            </div>
          )}
          <div ref={endRef}/>
        </div>

        {/* Quick chips */}
        <div style={{
          display:'flex', gap:7, padding:'10px 18px', flexWrap:'wrap',
          background:t.canvas, borderTop:`1px solid ${t.border}`, flexShrink:0,
        }}>
          {CHIPS.map(c=>(
            <span key={c} className="chip" onClick={()=>!busy&&sendMsg(c)} style={{
              padding:'5px 12px', borderRadius:20, fontSize:11, fontWeight:500,
              border:`1px solid ${t.border}`, background:t.card, color:t.ink3,
              opacity:busy?.55:1, transition:'all .15s',
            }}>{c}</span>
          ))}
        </div>

        {/* Voice indicator */}
        {voice && (
          <div style={{
            padding:'10px 18px', background:t.redPale,
            borderTop:`1px solid ${t.red}33`, display:'flex', alignItems:'center', gap:10,
          }}>
            <div style={{display:'flex', gap:2, alignItems:'center'}}>
              {[5,12,8,16,10,14,6].map((h,i)=>(
                <span key={i} style={{width:3, height:h, borderRadius:2, background:t.red,
                  display:'inline-block', animation:`pulse .75s ${i*70}ms infinite`}}/>
              ))}
            </div>
            <span style={{fontSize:12, color:t.red, flex:1, fontWeight:500}}>
              {input || <span style={{opacity:.6}}>Listening… speak now</span>}
            </span>
            <button className="hov-btn" onClick={stopVoice} style={{
              fontSize:11, padding:'3px 10px', borderRadius:6, color:t.red,
              border:`1px solid ${t.red}44`, background:t.canvas,
            }}>Stop</button>
          </div>
        )}

        {/* Input */}
        <div style={{padding:'12px 18px', background:t.canvas, borderTop:`1px solid ${t.border}`, flexShrink:0}}>
          <div style={{
            display:'flex', alignItems:'flex-end', gap:6,
            background:t.card, border:`1.5px solid ${t.border}`,
            borderRadius:12, padding:'6px 6px 6px 14px',
            transition:'border-color .15s, box-shadow .15s',
          }}>
            <textarea ref={taRef} value={input}
              onChange={e=>{ if(!voice) setInput(e.target.value) }}
              onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendMsg()}}}
              placeholder={voice ? 'Listening… speak now' : 'Describe your symptoms or ask anything…'}
              rows={1} style={{
                flex:1, border:'none', background:'transparent', fontSize:13,
                color:t.ink, padding:'6px 6px 6px 0', resize:'none',
                maxHeight:100, lineHeight:1.6, outline:'none', overflowY:'auto',
                cursor: voice ? 'default' : 'text',
                opacity: voice ? 0.8 : 1,
              }}
              onInput={e=>{
                if(!voice){
                  e.target.style.height='auto'
                  e.target.style.height=Math.min(e.target.scrollHeight,100)+'px'
                }
              }}
            />
            <button className="hov-btn" onClick={toggleVoice} style={{
              width:34, height:34, borderRadius:8, border:'none',
              background:voice?t.redPale:'transparent', color:voice?t.red:t.ink3,
              display:'flex', alignItems:'center', justifyContent:'center',
            }}><MicIcon/></button>
            <button className="hov-btn" onClick={()=>sendMsg()} disabled={busy || (!input.trim() && !voice)} style={{
              width:36, height:36, borderRadius:9, border:'none',
              background:(busy || (!input.trim() && !voice))?t.border:t.sage, color:'#fff',
              display:'flex', alignItems:'center', justifyContent:'center',
              boxShadow: (input.trim()||voice)&&!busy?`0 2px 8px ${t.sage}55`:'none',
            }}><SendIcon/></button>
          </div>
          <div style={{fontSize:10, color:t.ink4, marginTop:6, textAlign:'center', letterSpacing:'.01em'}}>
            For informational purposes only · Always consult a qualified doctor
          </div>
        </div>
      </div>

      {/* Right sidebar */}
      <div style={{background:t.canvas, borderLeft:`1px solid ${t.border}`, overflowY:'auto'}}>
        <ChatSidebar t={t}/>
      </div>
    </div>
  )
}

function ChatSidebar({ t }) {
  const [v, setV] = useState(null)
  useEffect(()=>{ api.get('/health/vitals').then(r=>setV(r.data)).catch(()=>{}) }, [])

  return (
    <>
      <div style={{padding:14}}>
        <div style={{fontSize:10, fontWeight:600, color:t.ink4, letterSpacing:'.09em', textTransform:'uppercase', marginBottom:12}}>
          Quick Vitals
        </div>
        {[
          ['Heart rate', v?.heart_rate ? `${v.heart_rate} bpm`:'—'],
          ['SpO2',       v?.spo2 ? `${v.spo2}%`:'—'],
          ['BP',         v?.bp||'—'],
          ['Sleep',      v?.sleep_hours ? `${v.sleep_hours}h`:'—'],
        ].map(([k,val])=>(
          <div key={k} style={{
            display:'flex', justifyContent:'space-between', alignItems:'center',
            padding:'7px 0', borderBottom:`1px solid ${t.border}66`,
          }}>
            <span style={{fontSize:11, color:t.ink3}}>{k}</span>
            <span style={{fontSize:12, fontWeight:600, color:t.ink, fontFamily:"'JetBrains Mono',monospace"}}>{val}</span>
          </div>
        ))}
      </div>

      <div style={{padding:14, borderTop:`1px solid ${t.border}`}}>
        <div style={{fontSize:10, fontWeight:600, color:t.ink4, letterSpacing:'.09em', textTransform:'uppercase', marginBottom:10}}>
          Emergency
        </div>
        <div style={{
          background:t.redPale, border:`1px solid ${t.red}33`,
          borderRadius:10, padding:'11px 12px',
        }}>
          <div style={{fontSize:12, fontWeight:600, color:t.red, marginBottom:4}}>In an emergency?</div>
          <div style={{fontSize:11, color:t.red, lineHeight:1.6, opacity:.85}}>
            Call <strong>112</strong> immediately.<br/>
            Do not rely on AI for emergencies.
          </div>
        </div>
      </div>
    </>
  )
}

/* ══════════════════════════════════════════════════════════════
   IMAGE ANALYSIS
══════════════════════════════════════════════════════════════ */
function ImagePanel({ t }) {
  const [file,    setFile]    = useState(null)
  const [preview, setPreview] = useState(null)
  const [result,  setResult]  = useState(null)
  const [busy,    setBusy]    = useState(false)
  const [toast,   setToast]   = useState({msg:'',ok:true})

  const flash = (msg,ok=true)=>{ setToast({msg,ok}); setTimeout(()=>setToast({msg:'',ok:true}),3500) }

  const pick = f => {
    if (!f||!f.type.startsWith('image/')) return
    setFile(f); setResult(null)
    const r=new FileReader(); r.onload=e=>setPreview(e.target.result); r.readAsDataURL(f)
  }

  const analyze = async () => {
    if (!file) return; setBusy(true)
    try {
      const fd=new FormData(); fd.append('file',file)
      const res=await api.post('/image/analyze',fd)
      setResult(res.data)
    } catch(e) {
      if (!e.response||e.response.status!==401)
        flash(e.response?.data?.detail||'Analysis failed. Please try again.',false)
    }
    setBusy(false)
  }

  const sevColor = s => s==='High'?t.red:s==='Moderate'?t.gold:t.sage
  const sevBg    = s => s==='High'?t.redPale:s==='Moderate'?t.goldPale:t.sagePale

  return (
    <div style={{padding:28, maxWidth:900}}>
      <PageHeader
        title="Image Analysis"
        subtitle="Upload a photo for AI-powered visual health assessment"
        t={t}
      />
      <Toast msg={toast.msg} ok={toast.ok} t={t}/>

      <div style={{display:'grid', gridTemplateColumns:'1fr 280px', gap:18}}>

        {/* Upload */}
        <div>
          <label onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();pick(e.dataTransfer.files[0])}}
            style={{
              display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
              gap:16, padding:48, border:`2px dashed ${t.border}`, borderRadius:16,
              cursor:'pointer', background:t.card, minHeight:270, textAlign:'center',
              transition:'all .2s ease',
            }}
            onMouseOver={e=>{e.currentTarget.style.borderColor=t.sage;e.currentTarget.style.background=t.sagePale}}
            onMouseOut={e=>{e.currentTarget.style.borderColor=t.border;e.currentTarget.style.background=t.card}}>
            <input type="file" accept="image/*" style={{display:'none'}} onChange={e=>pick(e.target.files[0])}/>
            {preview ? (
              <img src={preview} alt="preview" style={{maxHeight:200, borderRadius:12, objectFit:'cover', boxShadow:t.shadowLg}}/>
            ) : (
              <>
                <div style={{width:60, height:60, borderRadius:14, background:t.card2,
                  border:`1px solid ${t.border}`, display:'flex', alignItems:'center',
                  justifyContent:'center', fontSize:24, color:t.ink3}}>+</div>
                <div>
                  <div style={{fontSize:15, fontWeight:600, color:t.ink2, marginBottom:4}}>Upload health image</div>
                  <div style={{fontSize:12, color:t.ink3, lineHeight:1.6}}>
                    Drag & drop or click to choose<br/>
                    Skin rashes · Wounds · Eye redness · Nail changes
                  </div>
                </div>
              </>
            )}
          </label>

          {file && (
            <div style={{display:'flex', gap:10, marginTop:12}}>
              <button className="hov-btn" onClick={analyze} disabled={busy} style={{
                flex:1, padding:12, borderRadius:10, border:'none',
                background:t.sage, color:'#fff', fontSize:13, fontWeight:600,
                display:'flex', alignItems:'center', justifyContent:'center', gap:8,
                boxShadow:`0 2px 12px ${t.sage}44`,
              }}>
                {busy ? <><Spin size={14} color="#fff"/>Analyzing…</> : 'Analyze with AI'}
              </button>
              <button className="hov-btn" onClick={()=>{setFile(null);setPreview(null);setResult(null)}} style={{
                padding:'12px 18px', borderRadius:10, border:`1px solid ${t.border}`,
                background:t.card, color:t.ink3, fontSize:13,
              }}>Clear</button>
            </div>
          )}
        </div>

        {/* Result */}
        <Card t={t} style={{minHeight:300}}>
          <div style={{fontSize:13, fontWeight:600, color:t.ink, marginBottom:14,
            fontFamily:"'DM Serif Display',serif", fontSize:16}}>
            AI Assessment
          </div>
          {!result ? (
            <div style={{fontSize:12, color:t.ink3, lineHeight:1.8}}>
              Upload an image to receive an instant health assessment.
              <div style={{marginTop:14, display:'flex', flexDirection:'column', gap:6}}>
                {['Skin rashes and irritations','Eye redness or puffiness','Wounds and bruises',
                  'Nail or tongue discoloration','Swollen joints'].map(i=>(
                  <div key={i} style={{display:'flex', alignItems:'center', gap:7, fontSize:11, color:t.ink3}}>
                    <span style={{width:4, height:4, borderRadius:'50%', background:t.sage, flexShrink:0}}/>
                    {i}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{display:'flex', flexDirection:'column', gap:12, animation:'fadeIn .3s ease'}}>
              {result.severity && (
                <div style={{padding:'8px 12px', borderRadius:8, background:sevBg(result.severity),
                  border:`1px solid ${sevColor(result.severity)}33`}}>
                  <div style={{fontSize:10, fontWeight:600, color:sevColor(result.severity),
                    textTransform:'uppercase', letterSpacing:'.07em', marginBottom:2}}>Severity</div>
                  <div style={{fontSize:14, fontWeight:700, color:sevColor(result.severity)}}>{result.severity}</div>
                </div>
              )}
              {[
                ['Observation', result.observation],
                ['Possible Conditions', (result.possible_conditions||[]).join(', ')||'None identified'],
                ['Recommendations', (result.recommendations||[]).join('\n')],
                ['See Doctor If', (result.see_doctor_if||[]).join('\n')],
              ].map(([label,val])=>(
                <div key={label}>
                  <div style={{fontSize:10, fontWeight:600, color:t.ink3,
                    textTransform:'uppercase', letterSpacing:'.06em', marginBottom:4}}>{label}</div>
                  <div style={{fontSize:12, color:t.ink2, lineHeight:1.65, whiteSpace:'pre-wrap'}}>{val}</div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   VITALS
══════════════════════════════════════════════════════════════ */
function VitalsPanel({ t }) {
  const [vitals,   setVitals]   = useState(null)
  const [score,    setScore]    = useState(null)
  const [history,  setHistory]  = useState([])
  const [showForm, setShowForm] = useState(false)
  const [saving,   setSaving]   = useState(false)
  const [loading,  setLoading]  = useState(true)
  const [toast,    setToast]    = useState({msg:'',ok:true})
  const [form,     setForm]     = useState({
    heart_rate:'', systolic:'', diastolic:'', spo2:'',
    weight:'', height:'', sleep_hours:'', stress_level:'',
  })

  const flash = (msg,ok=true)=>{ setToast({msg,ok}); setTimeout(()=>setToast({msg:'',ok:true}),3500) }

  const load = useCallback(()=>{
    setLoading(true)
    Promise.all([
      api.get('/health/vitals').then(r=>{
        setVitals(r.data)
        if (r.data) setForm({
          heart_rate:   r.data.heart_rate   ??'',
          systolic:     r.data.systolic     ??'',
          diastolic:    r.data.diastolic    ??'',
          spo2:         r.data.spo2         ??'',
          weight:       r.data.weight       ??'',
          height:       r.data.height       ??'',
          sleep_hours:  r.data.sleep_hours  ??'',
          stress_level: r.data.stress_level ??'',
        })
      }).catch(()=>{}),
      api.get('/health/score').then(r=>setScore(r.data)).catch(()=>{}),
      api.get('/chat/history').then(r=>setHistory(r.data||[])).catch(()=>{}),
    ]).finally(()=>setLoading(false))
  },[])

  useEffect(()=>{ load() },[load])

  const saveVitals = async () => {
    setSaving(true)
    const payload={}
    Object.entries(form).forEach(([k,v])=>{
      if(v!==''&&v!==null) payload[k]=k==='stress_level'?v:parseFloat(v)
    })
    try {
      await api.post('/health/vitals',payload)
      flash('Vitals saved successfully!'); load(); setShowForm(false)
    } catch(e) { flash(e.response?.data?.detail||'Failed to save vitals',false) }
    setSaving(false)
  }

  const VITALS_DISPLAY = vitals ? [
    {label:'Heart Rate',   val:vitals.heart_rate?`${vitals.heart_rate} bpm`:'—', pct:vitals.heart_rate?Math.min(100,(vitals.heart_rate/120)*100):0, color:'#E05252'},
    {label:'Blood Pressure',val:vitals.bp||'—',                                   pct:vitals.systolic?Math.min(100,(vitals.systolic/160)*100):0,     color:t.blue   },
    {label:'SpO2',          val:vitals.spo2?`${vitals.spo2}%`:'—',              pct:vitals.spo2||0,                                                 color:t.sage   },
    {label:'BMI',           val:vitals.bmi||'—',                                  pct:vitals.bmi?Math.min(100,(vitals.bmi/40)*100):0,               color:t.gold   },
    {label:'Sleep',         val:vitals.sleep_hours?`${vitals.sleep_hours}h`:'—', pct:vitals.sleep_hours?Math.min(100,(vitals.sleep_hours/10)*100):0, color:'#7C3AED'},
    {label:'Stress',        val:vitals.stress_level||'—',                         pct:{Low:33,Moderate:66,High:100}[vitals.stress_level]||0,         color:t.red    },
  ] : []

  const inp = {
    width:'100%', padding:'9px 12px', borderRadius:8, border:`1px solid ${t.border}`,
    fontSize:13, background:t.card2, color:t.ink, transition:'border-color .15s, box-shadow .15s',
  }

  const userMsgs = history.filter(m=>m.role==='user').slice(-8).reverse()

  return (
    <div style={{padding:28, maxWidth:960}}>
      <PageHeader title="Vitals & Dashboard"
        subtitle="Log your health metrics and view your wellbeing score" t={t}
        action={
          <button className="hov-btn" onClick={()=>setShowForm(f=>!f)} style={{
            padding:'9px 18px', borderRadius:9, border:'none', background:t.sage,
            color:'#fff', fontSize:13, fontWeight:600, display:'flex', alignItems:'center', gap:7,
            boxShadow:`0 2px 10px ${t.sage}44`,
          }}>
            <AddIcon/> {showForm?'Cancel':'Update Vitals'}
          </button>
        }
      />
      <Toast msg={toast.msg} ok={toast.ok} t={t}/>

      {showForm && (
        <Card t={t} style={{marginBottom:18, animation:'fadeUp .2s ease'}}>
          <div style={{fontFamily:"'DM Serif Display',serif", fontSize:18, color:t.ink, marginBottom:16}}>
            Log Your Vitals
          </div>
          <div style={{display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14}}>
            {[
              ['heart_rate','Heart Rate (bpm)','e.g. 72'],
              ['systolic','BP Systolic','e.g. 118'],
              ['diastolic','BP Diastolic','e.g. 76'],
              ['spo2','SpO2 (%)','e.g. 97'],
              ['weight','Weight (kg)','e.g. 65'],
              ['height','Height (cm)','e.g. 170'],
              ['sleep_hours','Sleep (hours)','e.g. 7.5'],
            ].map(([k,label,ph])=>(
              <div key={k}>
                <div style={{fontSize:11, fontWeight:500, color:t.ink3, marginBottom:5}}>{label}</div>
                <input type="number" placeholder={ph} style={inp}
                  value={form[k]} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))}/>
              </div>
            ))}
            <div>
              <div style={{fontSize:11, fontWeight:500, color:t.ink3, marginBottom:5}}>Stress Level</div>
              <select style={inp} value={form.stress_level}
                onChange={e=>setForm(f=>({...f,stress_level:e.target.value}))}>
                <option value="">Select</option>
                <option>Low</option><option>Moderate</option><option>High</option>
              </select>
            </div>
          </div>
          <button className="hov-btn" onClick={saveVitals} disabled={saving} style={{
            marginTop:16, padding:'9px 24px', borderRadius:9, border:'none',
            background:t.sage, color:'#fff', fontSize:13, fontWeight:600,
            display:'flex', alignItems:'center', gap:8,
            boxShadow:`0 2px 10px ${t.sage}44`,
          }}>
            {saving?<><Spin size={14} color="#fff"/>Saving…</>:'Save Vitals'}
          </button>
        </Card>
      )}

      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16}}>
        <Card t={t}>
          <div style={{fontFamily:"'DM Serif Display',serif", fontSize:17, color:t.ink, marginBottom:16}}>Vitals Overview</div>
          {loading ? <Spin color={t.sage}/> :
           VITALS_DISPLAY.length===0 ? (
            <div style={{textAlign:'center', padding:'28px 0', color:t.ink3, fontSize:13}}>
              No vitals recorded yet.<br/>Click "Update Vitals" to get started.
            </div>
          ) : VITALS_DISPLAY.map(({label,val,pct,color})=>(
            <div key={label} style={{display:'flex', alignItems:'center', gap:10, marginBottom:12}}>
              <span style={{fontSize:11, color:t.ink3, width:100, flexShrink:0, textAlign:'right'}}>{label}</span>
              <div style={{flex:1, height:5, background:t.border, borderRadius:3, overflow:'hidden'}}>
                <div style={{height:'100%', borderRadius:3, background:color, width:`${pct}%`, transition:'width .7s ease'}}/>
              </div>
              <span style={{fontSize:12, fontWeight:600, color:t.ink, minWidth:80, fontFamily:"'JetBrains Mono',monospace"}}>{val}</span>
            </div>
          ))}
        </Card>

        <Card t={t}>
          <div style={{fontFamily:"'DM Serif Display',serif", fontSize:17, color:t.ink, marginBottom:16}}>Health Score</div>
          {loading ? <Spin color={t.sage}/> : !score ? null : (
            <>
              <div style={{display:'flex', alignItems:'center', gap:20, marginBottom:18}}>
                <svg width={88} height={88} viewBox="0 0 88 88" style={{flexShrink:0}}>
                  <circle cx="44" cy="44" r="36" fill="none" stroke={t.border} strokeWidth="8"/>
                  <circle cx="44" cy="44" r="36" fill="none" stroke={score.color} strokeWidth="8"
                    strokeLinecap="round" strokeDasharray="226"
                    strokeDashoffset={226-(score.score/100)*226}
                    transform="rotate(-90 44 44)"
                    style={{transition:'stroke-dashoffset 1s ease'}}/>
                  <text x="44" y="49" textAnchor="middle" fontSize="22" fontWeight="700"
                    fill={score.color} fontFamily="DM Sans">{score.score}</text>
                </svg>
                <div>
                  <div style={{fontSize:20, fontWeight:700, color:score.color, fontFamily:"'DM Serif Display',serif"}}>{score.rating}</div>
                  <div style={{fontSize:11, color:t.ink3, marginTop:2}}>out of 100</div>
                </div>
              </div>
              {[['Vitals',60,'vitals'],['Medicines',20,'medicines'],['Activity',20,'activity']].map(([k,max,key])=>(
                <div key={k} style={{marginBottom:8}}>
                  <div style={{display:'flex', justifyContent:'space-between', marginBottom:4}}>
                    <span style={{fontSize:11, color:t.ink3}}>{k}</span>
                    <span style={{fontSize:11, fontWeight:600, color:t.ink2}}>{score.breakdown[key]||0}/{max}</span>
                  </div>
                  <div style={{height:4, background:t.border, borderRadius:2, overflow:'hidden'}}>
                    <div className="progress-bar" style={{width:`${((score.breakdown[key]||0)/max)*100}%`}}/>
                  </div>
                </div>
              ))}
            </>
          )}
        </Card>
      </div>

      <Card t={t}>
        <div style={{fontFamily:"'DM Serif Display',serif", fontSize:17, color:t.ink, marginBottom:16}}>Activity Log</div>
        {loading ? <Spin color={t.sage}/> :
        userMsgs.length===0 ? (
          <div style={{textAlign:'center', padding:'28px 0', color:t.ink3, fontSize:13}}>
            No activity yet. Your health conversations will appear here.
          </div>
        ) : (
          <div>
            {userMsgs.map((m,i)=>(
              <div key={i} style={{
                display:'flex', alignItems:'flex-start', gap:12,
                padding:'10px 0', borderBottom:i<userMsgs.length-1?`1px solid ${t.border}`:'none',
                animation:'slideIn .2s ease both', animationDelay:`${i*35}ms`,
              }}>
                <div style={{width:6, height:6, borderRadius:'50%', background:t.sage,
                  flexShrink:0, marginTop:6}}/>
                <div style={{flex:1}}>
                  <div style={{fontSize:13, color:t.ink2}}>{m.content}</div>
                  {m.time&&<div style={{fontSize:10, color:t.ink4, marginTop:2}}>{m.time}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   MEDICINES
══════════════════════════════════════════════════════════════ */
function MedsPanel({ t }) {
  const [meds,    setMeds]    = useState([])
  const [showAdd, setShowAdd] = useState(false)
  const [loading, setLoading] = useState(true)
  const [adding,  setAdding]  = useState(false)
  const [toast,   setToast]   = useState({msg:'',ok:true})
  const [form,    setForm]    = useState({name:'',dosage:'',time:''})

  const flash = (msg,ok=true)=>{ setToast({msg,ok}); setTimeout(()=>setToast({msg:'',ok:true}),3500) }

  useEffect(()=>{
    api.get('/health/medicines').then(r=>setMeds(r.data||[])).catch(()=>{}).finally(()=>setLoading(false))
  },[])

  const add = async () => {
    if (!form.name.trim()||!form.dosage.trim()||!form.time.trim()) { flash('Please fill all fields',false); return }
    setAdding(true)
    try {
      const res = await api.post('/health/medicines',form)
      setMeds(m=>[...m,{...res.data, taken:!!res.data.taken}])
      setForm({name:'',dosage:'',time:''}); setShowAdd(false); flash('Medicine added!')
    } catch(e) { flash(e.response?.data?.detail||'Failed to add',false) }
    setAdding(false)
  }

  const markTaken = async id => {
    try { await api.patch(`/health/medicines/${id}/taken`) } catch { flash('Failed to update',false); return }
    setMeds(m=>m.map(x=>x.id===id?{...x,taken:true}:x))
  }

  const deleteMed = async id => {
    if (!window.confirm('Delete this medicine?')) return
    try { await api.delete(`/health/medicines/${id}`); setMeds(m=>m.filter(x=>x.id!==id)); flash('Deleted') }
    catch { flash('Failed to delete',false) }
  }

  const resetAll = async () => {
    if (!window.confirm('Reset all to not-taken?')) return
    try { await api.post('/health/medicines/reset'); setMeds(m=>m.map(x=>({...x,taken:false}))); flash('Reset done!') }
    catch { flash('Failed',false) }
  }

  const taken = meds.filter(m=>!!m.taken).length
  const total = meds.length
  const pct   = total ? Math.round((taken/total)*100) : 0

  const inp = {
    width:'100%', padding:'9px 12px', borderRadius:8, border:`1px solid ${t.border}`,
    fontSize:13, background:t.card2, color:t.ink, marginBottom:12,
    transition:'border-color .15s, box-shadow .15s',
  }

  return (
    <div style={{padding:28, maxWidth:760}}>
      <PageHeader title="Medicines"
        subtitle="Daily medication schedule and adherence tracker" t={t}
        action={
          <div style={{display:'flex', gap:8}}>
            {total>0&&<button className="hov-btn" onClick={resetAll} style={{
              padding:'9px 16px', borderRadius:9, border:`1px solid ${t.border}`,
              background:t.card, color:t.ink3, fontSize:13,
            }}>Reset today</button>}
            <button className="hov-btn" onClick={()=>setShowAdd(s=>!s)} style={{
              padding:'9px 18px', borderRadius:9, border:'none', background:t.sage,
              color:'#fff', fontSize:13, fontWeight:600,
              display:'flex', alignItems:'center', gap:7,
              boxShadow:`0 2px 10px ${t.sage}44`,
            }}><AddIcon/> {showAdd?'Cancel':'Add Medicine'}</button>
          </div>
        }
      />
      <Toast msg={toast.msg} ok={toast.ok} t={t}/>

      {/* Progress bar */}
      {total>0&&(
        <Card t={t} style={{marginBottom:16}}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8}}>
            <span style={{fontSize:13, fontWeight:500, color:t.ink}}>Today's adherence</span>
            <span style={{fontSize:14, fontWeight:700, color:t.sage, fontFamily:"'JetBrains Mono',monospace"}}>
              {taken}/{total} · {pct}%
            </span>
          </div>
          <div style={{height:8, background:t.border, borderRadius:4, overflow:'hidden'}}>
            <div className="progress-bar" style={{height:'100%', borderRadius:4, width:`${pct}%`,
              boxShadow:`0 0 10px ${t.sage}66`}}/>
          </div>
        </Card>
      )}

      {/* Add form */}
      {showAdd&&(
        <Card t={t} style={{marginBottom:16, animation:'fadeUp .2s ease'}}>
          <div style={{fontFamily:"'DM Serif Display',serif", fontSize:17, color:t.ink, marginBottom:14}}>
            Add New Medicine
          </div>
          <input placeholder="Medicine name (e.g. Paracetamol / Crocin)" style={inp}
            value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/>
          <input placeholder="Dosage (e.g. 500mg, 1 tablet)" style={inp}
            value={form.dosage} onChange={e=>setForm(f=>({...f,dosage:e.target.value}))}/>
          <input placeholder="Time (e.g. 8:00 AM, After breakfast)" style={{...inp,marginBottom:14}}
            value={form.time} onChange={e=>setForm(f=>({...f,time:e.target.value}))}/>
          <div style={{display:'flex', gap:8}}>
            <button className="hov-btn" onClick={add} disabled={adding} style={{
              padding:'8px 22px', borderRadius:8, border:'none', background:t.sage, color:'#fff',
              fontSize:13, fontWeight:600, display:'flex', alignItems:'center', gap:7,
            }}>{adding?<><Spin size={13} color="#fff"/>Adding…</>:<><CheckIcon/>Add</>}</button>
            <button className="hov-btn" onClick={()=>setShowAdd(false)} style={{
              padding:'8px 16px', borderRadius:8, border:`1px solid ${t.border}`,
              background:'transparent', color:t.ink3, fontSize:13,
            }}>Cancel</button>
          </div>
        </Card>
      )}

      {/* List */}
      <Card t={t}>
        <div style={{fontFamily:"'DM Serif Display',serif", fontSize:17, color:t.ink, marginBottom:14}}>
          Today's Schedule
        </div>
        {loading ? (
          <div style={{display:'flex', justifyContent:'center', padding:32}}><Spin color={t.sage} size={22}/></div>
        ) : meds.length===0 ? (
          <div style={{textAlign:'center', padding:'40px 0'}}>
            <div style={{fontSize:36, marginBottom:10}}>💊</div>
            <p style={{fontSize:13, color:t.ink3, marginBottom:14}}>No medicines added yet</p>
            <button className="hov-btn" onClick={()=>setShowAdd(true)} style={{
              padding:'8px 20px', borderRadius:8,
              border:`1.5px dashed ${t.sage}66`, background:t.sagePale,
              color:t.sage, fontSize:13, fontWeight:500,
            }}>Add your first medicine</button>
          </div>
        ) : meds.map((m,i)=>(
          <div key={m.id} style={{
            display:'flex', alignItems:'center', gap:14,
            padding:'13px 0', borderBottom:i<meds.length-1?`1px solid ${t.border}`:'none',
            animation:'slideIn .2s ease both', animationDelay:`${i*40}ms`,
          }}>
            <div style={{
              width:40, height:40, borderRadius:11, flexShrink:0,
              display:'flex', alignItems:'center', justifyContent:'center',
              background: !!m.taken ? t.sagePale : t.goldPale,
              color:       !!m.taken ? t.sage     : t.gold,
              fontSize:12, fontWeight:700,
            }}>Rx</div>
            <div style={{flex:1}}>
              <div style={{fontSize:13, fontWeight:600, color:t.ink}}>{m.name}</div>
              <div style={{fontSize:11, color:t.ink3, marginTop:2}}>{m.dosage} · {m.time}</div>
            </div>
            <div style={{display:'flex', gap:7, alignItems:'center'}}>
              {!!m.taken ? (
                <Pill label="Taken" color={t.sage} bg={t.sagePale}/>
              ) : (
                <button className="hov-btn" onClick={()=>markTaken(m.id)} style={{
                  fontSize:11, fontWeight:600, padding:'5px 12px', borderRadius:20,
                  background:t.goldPale, color:t.gold, border:`1px solid ${t.gold}44`,
                }}>Mark taken</button>
              )}
              <button className="hov-btn" onClick={()=>deleteMed(m.id)} style={{
                width:28, height:28, borderRadius:7, border:`1px solid ${t.border}`,
                background:'transparent', color:t.red, fontSize:14,
                display:'flex', alignItems:'center', justifyContent:'center',
              }}><TrashIcon/></button>
            </div>
          </div>
        ))}
      </Card>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   NEARBY
══════════════════════════════════════════════════════════════ */
const NEARBY_DATA = [
  [
    {n:'Apollo Hospitals',       i:'Multi-speciality · Emergency 24h', d:'0.8 km', o:true },
    {n:'Max Healthcare',         i:'Cardiology · Surgery · ICU',       d:'1.4 km', o:true },
    {n:'Fortis Hospital',        i:'General · Neurology · Ortho',      d:'2.1 km', o:true },
    {n:'AIIMS Trauma Centre',    i:'Government · Emergency',           d:'3.2 km', o:true },
    {n:'Sir Ganga Ram Hospital', i:'Super-speciality · OPD 9-5',      d:'4.0 km', o:false},
  ],
  [
    {n:'Dr. Sharma Clinic',      i:'General Physician · Mon–Sat',      d:'0.3 km', o:true },
    {n:'Wellness Clinic',        i:'Family medicine · Paediatrics',    d:'0.9 km', o:false},
    {n:'HealthFirst Clinic',     i:'Skin & Hair specialist',           d:'1.1 km', o:true },
    {n:'MedCare OPD',            i:'Internal medicine · Gynaecology', d:'1.8 km', o:true },
  ],
  [
    {n:'MedPlus Pharmacy',       i:'Open 24 hours · Home delivery',    d:'0.4 km', o:true },
    {n:'Apollo Pharmacy',        i:'Prescription & OTC medicines',     d:'0.7 km', o:true },
    {n:'Jan Aushadhi Store',     i:'Generic medicines · Low cost',     d:'1.0 km', o:false},
    {n:'Netmeds Partner Store',  i:'Branded & generic medicines',      d:'1.5 km', o:true },
  ],
  [
    {n:'Dr. Lal PathLabs',       i:'Blood tests · Reports in 24h',     d:'0.6 km', o:true },
    {n:'Thyrocare',              i:'Wellness packages · Full body',    d:'1.3 km', o:true },
    {n:'SRL Diagnostics',        i:'X-Ray · MRI · CT Scan',           d:'2.0 km', o:false},
    {n:'Metropolis Healthcare',  i:'Pathology · Radiology',            d:'2.6 km', o:true },
  ],
]
const NEARBY_TABS = ['Hospitals','Clinics','Pharmacies','Labs']

function NearbyPanel({ t }) {
  const [tab,    setTab]    = useState(0)
  const [search, setSearch] = useState('')

  const results = NEARBY_DATA[tab].filter(p=>
    !search || p.n.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{padding:28, maxWidth:760}}>
      <PageHeader title="Find Nearby" subtitle="Hospitals, clinics, pharmacies and labs near you" t={t}/>

      {/* Search */}
      <div style={{
        display:'flex', alignItems:'center', gap:10, marginBottom:16,
        background:t.card, border:`1px solid ${t.border}`,
        borderRadius:10, padding:'8px 14px', boxShadow:t.shadow,
      }}>
        <span style={{color:t.ink3, fontSize:14}}>⌕</span>
        <input value={search} onChange={e=>setSearch(e.target.value)}
          placeholder={`Search ${NEARBY_TABS[tab].toLowerCase()}…`} style={{
            flex:1, border:'none', background:'transparent',
            fontSize:13, color:t.ink, outline:'none',
          }}/>
        {search && <span className="hov-btn" onClick={()=>setSearch('')}
          style={{color:t.ink3, fontSize:14}}>×</span>}
      </div>

      {/* Tabs */}
      <div style={{
        display:'flex', background:t.card, border:`1px solid ${t.border}`,
        borderRadius:10, overflow:'hidden', marginBottom:16, boxShadow:t.shadow,
      }}>
        {NEARBY_TABS.map((tb,i)=>(
          <div key={tb} onClick={()=>{setTab(i);setSearch('')}} style={{
            flex:1, padding:'10px 16px', textAlign:'center', fontSize:12, fontWeight:500,
            cursor:'pointer', transition:'all .15s',
            background: tab===i ? t.sage : 'transparent',
            color:       tab===i ? '#fff' : t.ink3,
            borderRight: i<3 ? `1px solid ${t.border}` : 'none',
          }}>{tb}</div>
        ))}
      </div>

      <div style={{display:'flex', flexDirection:'column', gap:8}}>
        {results.map((p,i)=>(
          <div key={p.n} className="hov-card" style={{
            background:t.card, border:`1px solid ${t.border}`, borderRadius:12,
            padding:'14px 16px', display:'flex', alignItems:'center', gap:14,
            cursor:'pointer', boxShadow:t.shadow,
            animation:'slideIn .2s ease both', animationDelay:`${i*40}ms`,
          }}>
            <div style={{
              width:44, height:44, borderRadius:11,
              background:t.sagePale, color:t.sage,
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize:15, fontWeight:700, flexShrink:0,
            }}>{p.n[0]}</div>
            <div style={{flex:1}}>
              <div style={{fontSize:14, fontWeight:600, color:t.ink}}>{p.n}</div>
              <div style={{fontSize:11, color:t.ink3, marginTop:2}}>{p.i}</div>
            </div>
            <div style={{textAlign:'right'}}>
              <div style={{fontSize:13, fontWeight:700, color:t.sage, marginBottom:4,
                fontFamily:"'JetBrains Mono',monospace"}}>{p.d}</div>
              <Pill label={p.o?'Open':'Closed'}
                color={p.o?t.sage:t.red} bg={p.o?t.sagePale:t.redPale}/>
            </div>
          </div>
        ))}
        {results.length===0&&(
          <div style={{textAlign:'center', padding:'40px 0', color:t.ink3, fontSize:13}}>
            No results for "{search}"
          </div>
        )}
      </div>

      <div style={{marginTop:16, padding:'11px 14px', background:t.goldPale,
        border:`1px solid ${t.gold}44`, borderRadius:10, fontSize:12, color:t.gold}}>
        <strong>Note:</strong> Real-time GPS results require a Google Places API key.
        Add <code>GOOGLE_PLACES_KEY</code> to <code>backend/.env</code> to enable live results.
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   PROFILE
══════════════════════════════════════════════════════════════ */
function ProfilePanel({ t, dark, onNameChange }) {
  const user = getUser()
  const [tab,   setTab]   = useState('info')
  const [form,  setForm]  = useState({name:user?.name||'',email:user?.email||''})
  const [pass,  setPass]  = useState({old:'',new1:'',new2:''})
  const [busy,  setBusy]  = useState(false)
  const [toast, setToast] = useState({msg:'',ok:true})

  const flash = (msg,ok=true)=>{ setToast({msg,ok}); setTimeout(()=>setToast({msg:'',ok:true}),3500) }

  const saveInfo = async () => {
    if (form.name.trim().length<2) { flash('Name must be at least 2 characters',false); return }
    if (!form.email.includes('@'))  { flash('Please enter a valid email',false); return }
    setBusy(true)
    try {
      const res=await api.patch('/auth/profile',{name:form.name.trim(),email:form.email.trim()})
      saveUser(res.data)
      if (onNameChange) onNameChange(res.data.name)
      flash('Profile updated!')
    } catch(e) { flash(e.response?.data?.detail||'Update failed',false) }
    setBusy(false)
  }

  const savePass = async () => {
    if (!pass.old)          { flash('Enter current password',false); return }
    if (pass.new1.length<6) { flash('Password must be at least 6 characters',false); return }
    if (pass.new1!==pass.new2) { flash('Passwords do not match',false); return }
    setBusy(true)
    try {
      await api.patch('/auth/profile',{old_password:pass.old,new_password:pass.new1})
      setPass({old:'',new1:'',new2:''}); flash('Password changed!')
    } catch(e) { flash(e.response?.data?.detail||'Failed',false) }
    setBusy(false)
  }

  const inp = {
    width:'100%', padding:'10px 14px', borderRadius:9, border:`1px solid ${t.border}`,
    fontSize:13, background:t.card2, color:t.ink, marginBottom:14,
    transition:'border-color .15s, box-shadow .15s',
  }

  return (
    <div style={{padding:28, maxWidth:520}}>
      <PageHeader title="My Profile" subtitle="Manage your account information" t={t}/>

      {/* Avatar */}
      <Card t={t} style={{marginBottom:20, display:'flex', alignItems:'center', gap:18}}>
        <div style={{
          width:64, height:64, borderRadius:'50%', flexShrink:0,
          background: dark ? '#1E2E1E' : t.sagePale,
          border:`2px solid ${t.sage}`,
          display:'flex', alignItems:'center', justifyContent:'center',
          fontSize:24, fontWeight:700, color:t.sage,
          fontFamily:"'DM Serif Display',serif",
        }}>{user?.name?.[0]?.toUpperCase()||'U'}</div>
        <div>
          <div style={{fontSize:17, fontWeight:600, color:t.ink,
            fontFamily:"'DM Serif Display',serif"}}>{user?.name}</div>
          <div style={{fontSize:13, color:t.ink3, marginTop:2}}>{user?.email}</div>
          <div style={{fontSize:11, color:t.sage, marginTop:5, fontWeight:500}}>CureAI member</div>
        </div>
      </Card>

      {/* Tabs */}
      <div style={{
        display:'flex', background:t.card, border:`1px solid ${t.border}`,
        borderRadius:10, overflow:'hidden', marginBottom:20, boxShadow:t.shadow,
      }}>
        {[['info','Account Info'],['pass','Change Password']].map(([id,lb])=>(
          <div key={id} onClick={()=>{setTab(id);setToast({msg:'',ok:true})}} style={{
            flex:1, padding:'10px 16px', textAlign:'center', fontSize:13, fontWeight:500,
            cursor:'pointer', transition:'all .15s',
            background: tab===id ? t.sage : 'transparent',
            color:       tab===id ? '#fff' : t.ink3,
            borderRight: id==='info' ? `1px solid ${t.border}` : 'none',
          }}>{lb}</div>
        ))}
      </div>

      <Toast msg={toast.msg} ok={toast.ok} t={t}/>

      {tab==='info' && (
        <Card t={t} style={{animation:'fadeUp .2s ease'}}>
          <div style={{fontFamily:"'DM Serif Display',serif", fontSize:16, color:t.ink, marginBottom:16}}>
            Account Information
          </div>
          <div style={{fontSize:11, fontWeight:500, color:t.ink3, marginBottom:5}}>Full name</div>
          <input style={inp} value={form.name} placeholder="Your name"
            onChange={e=>setForm(f=>({...f,name:e.target.value}))}/>
          <div style={{fontSize:11, fontWeight:500, color:t.ink3, marginBottom:5}}>Email address</div>
          <input style={{...inp,marginBottom:20}} type="email" value={form.email} placeholder="you@example.com"
            onChange={e=>setForm(f=>({...f,email:e.target.value}))}/>
          <button className="hov-btn" onClick={saveInfo} disabled={busy} style={{
            padding:'10px 26px', borderRadius:9, border:'none', background:t.sage, color:'#fff',
            fontSize:13, fontWeight:600, display:'flex', alignItems:'center', gap:8,
            boxShadow:`0 2px 10px ${t.sage}44`,
          }}>{busy?<><Spin size={13} color="#fff"/>Saving…</>:<><CheckIcon/>Save changes</>}</button>
        </Card>
      )}

      {tab==='pass' && (
        <Card t={t} style={{animation:'fadeUp .2s ease'}}>
          <div style={{fontFamily:"'DM Serif Display',serif", fontSize:16, color:t.ink, marginBottom:16}}>
            Change Password
          </div>
          {[
            ['old','Current password','Enter current password'],
            ['new1','New password','At least 6 characters'],
            ['new2','Confirm new password','Repeat new password'],
          ].map(([k,label,ph])=>(
            <div key={k}>
              <div style={{fontSize:11, fontWeight:500, color:t.ink3, marginBottom:5}}>{label}</div>
              <input style={inp} type="password" value={pass[k]} placeholder={ph}
                onChange={e=>setPass(p=>({...p,[k]:e.target.value}))}/>
            </div>
          ))}
          <div style={{height:6}}/>
          <button className="hov-btn" onClick={savePass} disabled={busy} style={{
            padding:'10px 26px', borderRadius:9, border:'none', background:t.sage, color:'#fff',
            fontSize:13, fontWeight:600, display:'flex', alignItems:'center', gap:8,
            boxShadow:`0 2px 10px ${t.sage}44`,
          }}>{busy?<><Spin size={13} color="#fff"/>Updating…</>:<><CheckIcon/>Change password</>}</button>
        </Card>
      )}
    </div>
  )
}