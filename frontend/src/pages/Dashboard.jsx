import { useState, useRef, useEffect, useCallback } from 'react'
import api from '../utils/api'

/* ─────────────────────────────────────────────────────────────
   DESIGN TOKENS
───────────────────────────────────────────────────────────── */
const L={
  bg:'#F4F1EB',surf:'#FEFCFA',surf2:'#EDE9E2',border:'#E0DAD0',
  ink:'#18160F',ink2:'#38342C',ink3:'#857D70',ink4:'#C0B8A8',
  sage:'#2B5F45',sageL:'#E8F5EE',sageMid:'#3A7558',
  red:'#B52A2A',redL:'#FBEAEA',gold:'#9B7015',goldL:'#FBF3E0',
  blue:'#1A5CA0',blueL:'#E5EEF8',
  sh:'0 1px 4px rgba(24,22,15,.05),0 8px 24px rgba(24,22,15,.04)',
  shMd:'0 4px 20px rgba(24,22,15,.09)',
  shLg:'0 20px 60px rgba(24,22,15,.14)',
}
const D={
  bg:'#0B0E0C',surf:'#111712',surf2:'#182019',border:'#1F2B21',
  ink:'#ECF0ED',ink2:'#BCCABE',ink3:'#637568',ink4:'#2E3D30',
  sage:'#3DD674',sageL:'#081C0F',sageMid:'#2EC464',
  red:'#EF6F6F',redL:'#1C0A0A',gold:'#EDB85A',goldL:'#1A1206',
  blue:'#5AA8F8',blueL:'#0B1826',
  sh:'0 1px 4px rgba(0,0,0,.4),0 8px 24px rgba(0,0,0,.28)',
  shMd:'0 4px 20px rgba(0,0,0,.45)',
  shLg:'0 20px 60px rgba(0,0,0,.6)',
}

const GF=`@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');`

const mkCSS=t=>`
${GF}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
::-webkit-scrollbar{width:3px}::-webkit-scrollbar-thumb{background:${t.border};border-radius:3px}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes msgIn{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.25}}
@keyframes slideR{from{opacity:0;transform:translateX(10px)}to{opacity:1;transform:translateX(0)}}
@keyframes glow{0%,100%{box-shadow:0 0 12px ${t.sage}44}50%{box-shadow:0 0 28px ${t.sage}88}}
.hbtn{transition:all .15s ease;cursor:pointer}
.hbtn:hover{filter:brightness(1.09);transform:translateY(-1px)}
.hbtn:active{transform:translateY(0);filter:brightness(.94)}
.hbtn:disabled{opacity:.45;cursor:not-allowed;transform:none!important;filter:none!important}
.hcard{transition:transform .22s ease,box-shadow .22s ease,border-color .22s ease}
.hcard:hover{transform:translateY(-3px);box-shadow:${t.shLg}!important;border-color:${t.sage}66!important}
.nav-i{transition:all .13s ease;cursor:pointer;border-radius:8px}
.nav-i:hover{background:${t.sageL}!important;color:${t.sage}!important}
.chip{transition:all .13s ease;cursor:pointer}
.chip:hover{border-color:${t.sage}!important;color:${t.sage}!important;background:${t.sageL}!important}
input,select,textarea{font-family:'DM Sans',sans-serif}
input:focus,select:focus,textarea:focus{outline:none;border-color:${t.sage}!important;box-shadow:0 0 0 3px ${t.sage}18!important}
input::placeholder,textarea::placeholder{color:${t.ink4}}
`

/* ─────────────────────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────────────────── */
const getU  =()=>{try{return JSON.parse(localStorage.getItem('cureai_user'))}catch{return null}}
const saveU =d=>{const o=getU()||{};localStorage.setItem('cureai_user',JSON.stringify({...o,...d}))}

/* ─────────────────────────────────────────────────────────────
   ATOMS
───────────────────────────────────────────────────────── */
const Spin=({sz=16,c:col})=>(<span style={{display:'inline-block',width:sz,height:sz,border:`2px solid ${col||'currentColor'}33`,borderTopColor:col||'currentColor',borderRadius:'50%',animation:'spin .65s linear infinite',flexShrink:0}}/>)

const Toast=({msg,ok,t})=>!msg?null:(
  <div style={{display:'flex',alignItems:'center',gap:9,padding:'10px 14px',borderRadius:10,fontSize:13,fontWeight:500,marginBottom:14,animation:'fadeIn .2s',background:ok?t.sageL:t.redL,color:ok?t.sage:t.red,border:`1px solid ${ok?t.sage+'33':t.red+'33'}`}}>
    {ok?<ChkI/>:<span style={{fontWeight:700}}>!</span>} {msg}
  </div>
)

const Card=({children,t,style={},hover=false})=>(
  <div className={hover?'hcard':''} style={{background:t.surf,border:`1px solid ${t.border}`,borderRadius:16,padding:22,boxShadow:t.sh,...style}}>{children}</div>
)

const Pill=({label,color,bg})=>(
  <span style={{display:'inline-flex',alignItems:'center',gap:5,padding:'3px 10px',borderRadius:20,fontSize:11,fontWeight:600,background:bg,color:color,letterSpacing:'.01em'}}>
    <span style={{width:5,height:5,borderRadius:'50%',background:color,display:'inline-block'}}/>
    {label}
  </span>
)

const SHdr=({title,sub,action,t})=>(
  <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:28}}>
    <div>
      <h1 style={{fontFamily:"'DM Serif Display',serif",fontSize:28,fontWeight:400,color:t.ink,letterSpacing:'-.025em',lineHeight:1.15}}>{title}</h1>
      {sub&&<p style={{fontSize:13,color:t.ink3,marginTop:5,fontWeight:300,letterSpacing:'.005em'}}>{sub}</p>}
    </div>
    {action}
  </div>
)

/* ─────────────────────────────────────────────────────────────
   ICONS
───────────────────────────────────────────────────────── */
const HrtI =({color='currentColor',sz=14})=><svg width={sz} height={sz} viewBox="0 0 14 14" fill={color}><path d="M7 12.5S1 9 1 5C1 2.8 2.6 1.5 4 1.5c.9 0 2 .55 3 1.5 1-.95 2.1-1.5 3-1.5 1.4 0 3 1.3 3 3.5 0 4-6 7.5-6 7.5Z"/></svg>
const OvI  =()=><svg width="15" height="15" viewBox="0 0 15 15" fill="none"><rect x="1" y="1" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.3"/><rect x="8.5" y="1" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.3"/><rect x="1" y="8.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.3"/><rect x="8.5" y="8.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.3"/></svg>
const ChI  =()=><svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M2 3C2 2.45 2.45 2 3 2h9c.55 0 1 .45 1 1v6c0 .55-.45 1-1 1H9l-2 2-2-2H3c-.55 0-1-.45-1-1V3Z" stroke="currentColor" strokeWidth="1.25"/></svg>
const ImI  =()=><svg width="15" height="15" viewBox="0 0 15 15" fill="none"><rect x="1" y="2.5" width="13" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.25"/><circle cx="4.5" cy="6" r="1.2" stroke="currentColor" strokeWidth="1.1"/><path d="m1 10.5 3.5-3 2.5 2.5 2-1.5L14 11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
const VtI  =()=><svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M1 7.5h2.5L5 3l2 9 2-6 1.5 3.5H14" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round"/></svg>
const MdI  =()=><svg width="15" height="15" viewBox="0 0 15 15" fill="none"><circle cx="7.5" cy="7.5" r="6" stroke="currentColor" strokeWidth="1.25"/><path d="M7.5 4.5v6M4.5 7.5h6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
const NbI  =()=><svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M7.5 1.5C5.01 1.5 3 3.51 3 6c0 3.75 4.5 7.5 4.5 7.5S12 9.75 12 6c0-2.49-2.01-4.5-4.5-4.5Z" stroke="currentColor" strokeWidth="1.25"/><circle cx="7.5" cy="6" r="1.5" stroke="currentColor" strokeWidth="1.1"/></svg>
const PrI  =()=><svg width="15" height="15" viewBox="0 0 15 15" fill="none"><circle cx="7.5" cy="5" r="2.75" stroke="currentColor" strokeWidth="1.25"/><path d="M2 14c0-3.04 2.46-5.5 5.5-5.5S13 10.96 13 14" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"/></svg>
const SoI  =({color})=><svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M5.5 2H3C2.45 2 2 2.45 2 3v9c0 .55.45 1 1 1h2.5M10 11l3-3.5L10 4M13 7.5H6" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
const ChkI =()=><svg width="11" height="11" viewBox="0 0 11 11" fill="none"><path d="m2 5.5 2.5 2.5 4.5-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
const SndI =()=><svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M13 1.5 1.5 6.5l4 1.5 5.5-4-4 5.5 1.5 4L13 1.5Z" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round"/></svg>
const MicI =({active,color})=><svg width="15" height="15" viewBox="0 0 15 15" fill="none"><rect x="5" y="1" width="5" height="8.5" rx="2.5" stroke={color} strokeWidth={active?1.6:1.3}/><path d="M2.5 7.5c0 2.76 2.24 5 5 5s5-2.24 5-5M7.5 12.5v1.5" stroke={color} strokeWidth="1.3" strokeLinecap="round"/></svg>
const TrshI=()=><svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M2 3.5h9M5 3.5V2.5c0-.28.22-.5.5-.5h2c.28 0 .5.22.5.5v1M5.5 6.5v3M7.5 6.5v3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/><path d="M3.5 3.5.5 1 9.5 3.5l-.5 6.5h-5l-.5-6.5Z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
const PlusI=()=><svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M6.5 1.5v10M1.5 6.5h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>

/* ─────────────────────────────────────────────────────────────
   ROOT DASHBOARD
───────────────────────────────────────────────────────── */
export default function Dashboard(){
  const [panel, setPanel] = useState('home')
  const [dark,  setDark]  = useState(()=>localStorage.getItem('cure_dark')==='1')
  const [uName, setUName] = useState(()=>getU()?.name||'')
  const user = getU()
  const t    = dark?D:L
  const f    = "'DM Sans',sans-serif"

  useEffect(()=>{ if(!user){ window.location.href='/login'; return } },[])
  useEffect(()=>{
    localStorage.setItem('cure_dark',dark?'1':'0')
    document.documentElement.style.setProperty('--sage',t.sage)
    document.documentElement.style.setProperty('--sage-l',t.sageL)
  },[dark,t])

  const NAVS=[
    {id:'home',   ic:<OvI/>, lb:'Overview'        },
    {id:'chat',   ic:<ChI/>, lb:'Health Assistant' },
    {id:'image',  ic:<ImI/>, lb:'Image Analysis'   },
    {id:'dash',   ic:<VtI/>, lb:'Vitals'           },
    {id:'meds',   ic:<MdI/>, lb:'Medicines'        },
    {id:'nearby', ic:<NbI/>, lb:'Find Nearby'      },
    {id:'profile',ic:<PrI/>, lb:'My Profile'       },
  ]

  return(
    <>
      <style>{mkCSS(t)}</style>
      <div style={{display:'grid',gridTemplateColumns:'214px 1fr',gridTemplateRows:'56px 1fr',height:'100vh',overflow:'hidden',background:t.bg,fontFamily:f,color:t.ink}}>

        {/* ── TOP BAR ── */}
        <div style={{gridColumn:'1/-1',background:t.surf,borderBottom:`1px solid ${t.border}`,display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 22px 0 0',zIndex:30,boxShadow:t.sh}}>
          <div style={{width:214,height:'100%',display:'flex',alignItems:'center',gap:10,padding:'0 18px',borderRight:`1px solid ${t.border}`}}>
            <div style={{width:32,height:32,background:t.sage,borderRadius:9,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,boxShadow:`0 2px 8px ${t.sage}55`}}><HrtI color="#fff" sz={14}/></div>
            <span style={{fontFamily:"'DM Serif Display',serif",fontSize:17,color:t.ink,letterSpacing:'-.02em'}}>CureAI</span>
          </div>
          <div style={{flex:1,padding:'0 22px'}}>
            <span style={{fontSize:12,color:t.ink3,fontWeight:500,letterSpacing:'.02em',textTransform:'uppercase'}}>{NAVS.find(n=>n.id===panel)?.lb}</span>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <button className="hbtn" onClick={()=>setDark(d=>!d)} style={{padding:'5px 13px',borderRadius:8,fontSize:11,fontWeight:500,border:`1px solid ${t.border}`,background:t.surf2,color:t.ink3,letterSpacing:'.02em'}}>{dark?'Light mode':'Dark mode'}</button>
            <div style={{display:'flex',alignItems:'center',gap:9,padding:'5px 13px 5px 5px',border:`1px solid ${t.border}`,borderRadius:24,background:t.surf2}}>
              <div style={{width:28,height:28,borderRadius:'50%',background:`linear-gradient(135deg,${t.sage},${t.sageMid})`,color:'#fff',fontSize:12,fontWeight:700,display:'flex',alignItems:'center',justifyContent:'center',letterSpacing:'-.01em'}}>{(uName||user?.name||'U')[0].toUpperCase()}</div>
              <span style={{fontSize:13,fontWeight:500,color:t.ink2}}>{uName||user?.name}</span>
            </div>
          </div>
        </div>

        {/* ── SIDEBAR ── */}
        <div style={{background:t.surf,borderRight:`1px solid ${t.border}`,display:'flex',flexDirection:'column',overflow:'hidden'}}>
          <nav style={{flex:1,overflowY:'auto',padding:'18px 10px 10px'}}>
            <div style={{fontSize:9,fontWeight:700,color:t.ink4,letterSpacing:'.12em',textTransform:'uppercase',padding:'0 8px 10px'}}>Navigation</div>
            {NAVS.map(n=>(
              <div key={n.id} className="nav-i" onClick={()=>setPanel(n.id)}
                style={{display:'flex',alignItems:'center',gap:9,padding:'9px 10px',marginBottom:2,fontSize:13,fontWeight:panel===n.id?600:400,color:panel===n.id?t.sage:t.ink3,background:panel===n.id?t.sageL:'transparent',borderLeft:panel===n.id?`2px solid ${t.sage}`:'2px solid transparent'}}>
                <span style={{color:panel===n.id?t.sage:t.ink4,flexShrink:0,opacity:panel===n.id?1:.7}}>{n.ic}</span>
                {n.lb}
                {panel===n.id&&<span style={{marginLeft:'auto',width:5,height:5,borderRadius:'50%',background:t.sage,flexShrink:0}}/>}
              </div>
            ))}
          </nav>
          <div style={{padding:'12px 10px',borderTop:`1px solid ${t.border}`}}>
            <div className="hbtn" onClick={()=>{localStorage.removeItem('cureai_user');window.location.href='/'}}
              style={{display:'flex',alignItems:'center',gap:9,padding:'9px 10px',borderRadius:8,color:t.red,fontSize:13}}>
              <SoI color={t.red}/> Sign out
            </div>
          </div>
        </div>

        {/* ── CONTENT ── */}
        <div style={{overflowY:'auto',background:t.bg}}>
          {panel==='home'    && <HomePanel    user={user} go={setPanel} t={t} dark={dark}/>}
          {panel==='chat'    && <ChatPanel    user={user} t={t}/>}
          {panel==='image'   && <ImagePanel   t={t}/>}
          {panel==='dash'    && <VitalsPanel  t={t}/>}
          {panel==='meds'    && <MedsPanel    t={t}/>}
          {panel==='nearby'  && <NearbyPanel  t={t}/>}
          {panel==='profile' && <ProfilePanel t={t} dark={dark} onName={n=>{setUName(n);saveU({name:n})}}/>}
        </div>
      </div>
    </>
  )
}

/* ─────────────────────────────────────────────────────────────
   HOME
───────────────────────────────────────────────────────── */
function HomePanel({user,go,t,dark}){
  const hr=new Date().getHours()
  const greet=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening'
  const date=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})
  const [score,  setScore]  = useState(null)
  const [vitals, setVitals] = useState(null)
  const [meds,   setMeds]   = useState([])
  const [chat,   setChat]   = useState(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(()=>{
    Promise.all([
      api.get('/health/score').then(r=>setScore(r.data)).catch(()=>{}),
      api.get('/health/vitals').then(r=>setVitals(r.data)).catch(()=>{}),
      api.get('/health/medicines').then(r=>setMeds(r.data||[])).catch(()=>{}),
      api.get('/chat/history').then(r=>{
        const m=r.data||[]; setChat([...m].reverse().find(x=>x.role==='assistant')||null)
      }).catch(()=>{}),
    ]).finally(()=>setLoaded(true))
  },[])

  const taken=meds.filter(m=>!!m.taken).length
  const Sk=({w='100%',h=14})=><div style={{width:w,height:h,borderRadius:6,background:t.surf2,animation:'pulse 1.8s infinite'}}/>

  const FEATS=[
    {id:'chat',  ic:<ChI/>, lb:'Health Assistant',sub:'AI symptom guidance'},
    {id:'image', ic:<ImI/>, lb:'Image Analysis',  sub:'Visual AI assessment'},
    {id:'nearby',ic:<NbI/>, lb:'Find Nearby',     sub:'Hospitals & pharmacies'},
    {id:'dash',  ic:<VtI/>, lb:'Vitals',          sub:'Track health metrics'},
    {id:'meds',  ic:<MdI/>, lb:'Medicines',       sub:'Daily tracker'},
  ]

  return(
    <div style={{padding:28,maxWidth:1100}}>

      {/* Hero banner */}
      <div style={{
        background:dark
          ?`linear-gradient(140deg,#091A0F 0%,#0D2318 50%,#091A0F 100%)`
          :`linear-gradient(140deg,#1B3D2C 0%,#2B5F45 50%,#1B3D2C 100%)`,
        borderRadius:20,padding:'32px 36px',marginBottom:22,
        display:'flex',justifyContent:'space-between',alignItems:'center',
        animation:'fadeUp .4s ease',position:'relative',overflow:'hidden',
        boxShadow:`0 12px 40px ${dark?'rgba(61,214,116,.08)':'rgba(43,95,69,.3)'}`,
      }}>
        {/* Decorative circles */}
        <div style={{position:'absolute',top:-40,right:120,width:200,height:200,borderRadius:'50%',background:'rgba(255,255,255,.03)',pointerEvents:'none'}}/>
        <div style={{position:'absolute',bottom:-60,right:60,width:260,height:260,borderRadius:'50%',background:'rgba(255,255,255,.02)',pointerEvents:'none'}}/>
        <div>
          <div style={{fontSize:11,color:'rgba(255,255,255,.38)',letterSpacing:'.07em',textTransform:'uppercase',marginBottom:6}}>{date}</div>
          <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:30,fontWeight:400,color:'#fff',lineHeight:1.18,letterSpacing:'-.025em',marginBottom:8}}>
            {greet},<br/><span style={{color:'rgba(255,255,255,.75)'}}>{user?.name}</span>
          </h2>
          <p style={{fontSize:13,color:'rgba(255,255,255,.38)',fontWeight:300,letterSpacing:'.01em'}}>Your personal health companion is ready.</p>
        </div>
        <div style={{display:'flex',flexDirection:'column',gap:9,flexShrink:0}}>
          <button className="hbtn" onClick={()=>go('chat')} style={{padding:'11px 24px',borderRadius:10,border:'none',background:'#fff',color:'#1B3D2C',fontSize:13,fontWeight:700,boxShadow:'0 4px 16px rgba(0,0,0,.2)',letterSpacing:'.01em'}}>Start health chat</button>
          <button className="hbtn" onClick={()=>go('image')} style={{padding:'11px 24px',borderRadius:10,border:'1px solid rgba(255,255,255,.18)',background:'rgba(255,255,255,.06)',color:'rgba(255,255,255,.78)',fontSize:13,fontWeight:500,backdropFilter:'blur(8px)'}}>Upload an image</button>
        </div>
      </div>

      {/* Feature strip */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:10,marginBottom:20}}>
        {FEATS.map((f,i)=>(
          <div key={f.id} className="hcard" onClick={()=>go(f.id)} style={{
            background:t.surf,border:`1px solid ${t.border}`,borderRadius:14,padding:'16px 14px',
            cursor:'pointer',boxShadow:t.sh,animation:'fadeUp .4s ease both',animationDelay:`${i*55}ms`,
          }}>
            <div style={{width:34,height:34,borderRadius:9,background:t.sageL,display:'flex',alignItems:'center',justifyContent:'center',color:t.sage,marginBottom:10,transition:'all .2s'}}>{f.ic}</div>
            <div style={{fontSize:12,fontWeight:600,color:t.ink,marginBottom:2,letterSpacing:'-.01em'}}>{f.lb}</div>
            <div style={{fontSize:11,color:t.ink3,lineHeight:1.4}}>{f.sub}</div>
          </div>
        ))}
      </div>

      {/* Stats row */}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:14,marginBottom:14}}>

        {/* Health Score */}
        <Card t={t} style={{animation:'fadeUp .4s ease'}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
            <span style={{fontSize:12,fontWeight:600,color:t.ink,letterSpacing:'-.01em'}}>Health Score</span>
            <span className="hbtn" onClick={()=>go('dash')} style={{fontSize:11,color:t.sage,fontWeight:500}}>Details →</span>
          </div>
          {!loaded?<Sk h={90}/>:!score?(
            <p style={{fontSize:12,color:t.ink3}}>Could not load</p>
          ):(
            <>
              <div style={{display:'flex',alignItems:'center',gap:16,marginBottom:16}}>
                <svg width={72} height={72} viewBox="0 0 72 72" style={{flexShrink:0}}>
                  <circle cx="36" cy="36" r="30" fill="none" stroke={t.border} strokeWidth="7"/>
                  <circle cx="36" cy="36" r="30" fill="none" stroke={score.color} strokeWidth="7"
                    strokeLinecap="round" strokeDasharray="188"
                    strokeDashoffset={188-(score.score/100)*188}
                    transform="rotate(-90 36 36)"
                    style={{transition:'stroke-dashoffset 1.1s cubic-bezier(.4,0,.2,1)'}}/>
                  <text x="36" y="41" textAnchor="middle" fontSize="17" fontWeight="700" fill={score.color} fontFamily="DM Sans,sans-serif">{score.score}</text>
                </svg>
                <div>
                  <div style={{fontSize:16,fontWeight:700,color:score.color,letterSpacing:'-.01em'}}>{score.rating}</div>
                  <div style={{fontSize:11,color:t.ink3,marginTop:2}}>out of 100</div>
                  {!score.has_vitals&&<div style={{fontSize:10,marginTop:6,padding:'2px 8px',background:t.goldL,color:t.gold,borderRadius:5,display:'inline-block'}}>Add vitals to improve</div>}
                </div>
              </div>
              {['vitals','medicines','activity'].map(k=>{
                const max=k==='vitals'?60:20; const v=score.breakdown[k]||0
                return(
                  <div key={k} style={{marginBottom:7}}>
                    <div style={{display:'flex',justifyContent:'space-between',marginBottom:3}}>
                      <span style={{fontSize:10,color:t.ink3,textTransform:'capitalize',letterSpacing:'.02em'}}>{k}</span>
                      <span style={{fontSize:10,fontWeight:700,color:t.ink2}}>{v}<span style={{color:t.ink4}}>/{max}</span></span>
                    </div>
                    <div style={{height:4,background:t.border,borderRadius:2,overflow:'hidden'}}>
                      <div style={{height:'100%',borderRadius:2,background:t.sage,width:`${(v/max)*100}%`,transition:'width .9s ease'}}/>
                    </div>
                  </div>
                )
              })}
            </>
          )}
        </Card>

        {/* Recent Chat */}
        <Card t={t} style={{animation:'fadeUp .45s ease'}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
            <span style={{fontSize:12,fontWeight:600,color:t.ink}}>Recent Chat</span>
            <span className="hbtn" onClick={()=>go('chat')} style={{fontSize:11,color:t.sage,fontWeight:500}}>Open →</span>
          </div>
          {!loaded?<Sk h={80}/>:chat?(
            <div style={{fontSize:12,color:t.ink2,lineHeight:1.78,padding:'11px 13px',borderRadius:10,background:t.surf2,borderLeft:`2.5px solid ${t.sage}`,fontWeight:300}}>
              {chat.content.slice(0,160)}{chat.content.length>160?'…':''}
            </div>
          ):(
            <div style={{textAlign:'center',padding:'20px 0'}}>
              <div style={{width:40,height:40,borderRadius:12,background:t.sageL,display:'flex',alignItems:'center',justifyContent:'center',color:t.sage,margin:'0 auto 12px'}}><ChI/></div>
              <p style={{fontSize:12,color:t.ink3,marginBottom:14,fontWeight:300}}>No conversations yet</p>
              <button className="hbtn" onClick={()=>go('chat')} style={{padding:'7px 16px',borderRadius:8,border:`1.5px dashed ${t.sage}66`,background:t.sageL,color:t.sage,fontSize:12,fontWeight:500}}>
                Start chatting
              </button>
            </div>
          )}
        </Card>

        {/* Medicines */}
        <Card t={t} style={{animation:'fadeUp .5s ease'}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
            <span style={{fontSize:12,fontWeight:600,color:t.ink}}>Medicines Today</span>
            <span className="hbtn" onClick={()=>go('meds')} style={{fontSize:11,color:t.sage,fontWeight:500}}>All →</span>
          </div>
          {!loaded?<Sk h={80}/>:meds.length===0?(
            <div style={{textAlign:'center',padding:'20px 0'}}>
              <div style={{width:40,height:40,borderRadius:12,background:t.goldL,display:'flex',alignItems:'center',justifyContent:'center',color:t.gold,margin:'0 auto 12px'}}><MdI/></div>
              <p style={{fontSize:12,color:t.ink3,marginBottom:14,fontWeight:300}}>No medicines added</p>
              <button className="hbtn" onClick={()=>go('meds')} style={{padding:'7px 16px',borderRadius:8,border:`1px solid ${t.border}`,background:t.surf2,color:t.ink3,fontSize:12}}>Add medicine</button>
            </div>
          ):(
            <>
              <div style={{marginBottom:11}}>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:5}}>
                  <span style={{fontSize:11,color:t.ink3}}>{taken}/{meds.length} taken</span>
                  <span style={{fontSize:11,fontWeight:700,color:t.sage}}>{meds.length?Math.round((taken/meds.length)*100):0}%</span>
                </div>
                <div style={{height:5,background:t.border,borderRadius:3,overflow:'hidden'}}>
                  <div style={{height:'100%',borderRadius:3,background:t.sage,width:`${meds.length?(taken/meds.length)*100:0}%`,transition:'width .6s ease',boxShadow:`0 0 8px ${t.sage}55`}}/>
                </div>
              </div>
              {meds.slice(0,4).map(m=>(
                <div key={m.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'6px 0',borderBottom:`1px solid ${t.border}66`,fontSize:12}}>
                  <span style={{color:t.ink2,fontWeight:500,letterSpacing:'-.01em'}}>{m.name}</span>
                  <Pill label={!!m.taken?'Taken':m.time} color={!!m.taken?t.sage:t.gold} bg={!!m.taken?t.sageL:t.goldL}/>
                </div>
              ))}
              {meds.length>4&&<div style={{fontSize:11,color:t.ink3,marginTop:6}}>+{meds.length-4} more</div>}
            </>
          )}
        </Card>
      </div>

      {/* Vitals strip */}
      {vitals&&(
        <Card t={t} style={{animation:'fadeUp .55s ease'}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
            <span style={{fontSize:12,fontWeight:600,color:t.ink,letterSpacing:'-.01em'}}>Latest Vitals</span>
            <span className="hbtn" onClick={()=>go('dash')} style={{fontSize:11,color:t.sage,fontWeight:500}}>Update →</span>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)'}}>
            {[['Heart Rate',vitals.heart_rate?`${vitals.heart_rate} bpm`:'—'],['Blood Pressure',vitals.bp||'—'],['SpO2',vitals.spo2?`${vitals.spo2}%`:'—'],['BMI',vitals.bmi||'—'],['Sleep',vitals.sleep_hours?`${vitals.sleep_hours}h`:'—'],['Stress',vitals.stress_level||'—']].map(([k,v],i)=>(
              <div key={k} style={{textAlign:'center',padding:'10px 8px',borderRight:i<5?`1px solid ${t.border}55`:'none'}}>
                <div style={{fontSize:10,color:t.ink3,marginBottom:5,fontWeight:500,letterSpacing:'.02em',textTransform:'uppercase'}}>{k}</div>
                <div style={{fontSize:16,fontWeight:700,color:t.ink,fontFamily:"'JetBrains Mono',monospace",letterSpacing:'-.02em'}}>{v}</div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   CHAT  — white screen bug fixed: stopVoice defined BEFORE send
───────────────────────────────────────────────────────── */
const WELCOME={role:'ai',content:"Namaste! I am your CureAI health assistant.\n\nDescribe your symptoms, ask about medicines, or use the mic to speak — I understand Hindi and English both.\n\nHow are you feeling today?"}
const CHIPS=['Fever and cold','Headache','Stomach pain','Skin rash','Feeling anxious','Medicine info']

function ChatPanel({user,t}){
  const [msgs,   setMsgs]   = useState([WELCOME])
  const [input,  setInput]  = useState('')
  const [busy,   setBusy]   = useState(false)
  const [voice,  setVoice]  = useState(false)
  const [lang,   setLang]   = useState('en-IN')
  const [loading,setLoading]= useState(true)
  const [micErr, setMicErr] = useState('')

  const endRef     = useRef(null)
  const taRef      = useRef(null)
  const recogRef   = useRef(null)
  const voiceOn    = useRef(false)
  const sessionKey = useRef(0)
  const langRef    = useRef(lang)
  const msgsRef    = useRef(msgs)
  const inputRef_v = useRef('')
  const busyRef    = useRef(false)

  useEffect(()=>{ langRef.current=lang },[lang])
  useEffect(()=>{ msgsRef.current=msgs },[msgs])

  useEffect(()=>{
    api.get('/chat/history').then(r=>{
      if(r.data?.length>0){
        const h=r.data.map(m=>({role:m.role==='assistant'?'ai':m.role,content:m.content,severity:m.severity,time:m.time}))
        setMsgs([WELCOME,...h])
      }
    }).catch(()=>{}).finally(()=>setLoading(false))
  },[])

  useEffect(()=>{ endRef.current?.scrollIntoView({behavior:'smooth'}) },[msgs,busy])

  /* ── STOP VOICE — must be defined BEFORE send and startSession ── */
  const stopVoice = useCallback(()=>{
    voiceOn.current=false
    sessionKey.current++
    try{ recogRef.current?.abort() }catch{}
    recogRef.current=null
    setVoice(false)
    setMicErr('')
  },[])

  /* ── SEND ── */
  const send = useCallback(async(text)=>{
    const msg=(text!==undefined ? text : inputRef_v.current).trim()
    if(!msg||busyRef.current) return
    if(voiceOn.current) stopVoice()
    inputRef_v.current=''
    setInput('')
    if(taRef.current) taRef.current.style.height='auto'
    busyRef.current=true
    setBusy(true)
    const all=[...msgsRef.current,{role:'user',content:msg}]
    setMsgs(all)
    try{
      const history=all.slice(1).map(m=>({role:m.role==='ai'?'assistant':'user',content:m.content}))
      const res=await api.post('/chat/send',{message:msg,history:history.slice(0,-1)})
      setMsgs(m=>[...m,{role:'ai',content:res.data.reply,severity:res.data.severity}])
    }catch(e){
      if(!e.response||e.response.status!==401)
        setMsgs(m=>[...m,{role:'ai',content:'Could not connect. Please ensure the backend is running.'}])
    }
    busyRef.current=false
    setBusy(false)
  },[stopVoice])

  /* ── START SESSION ── */
  const startSession = useCallback((myKey)=>{
    if(!voiceOn.current||sessionKey.current!==myKey) return
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition
    if(!SR){ setMicErr('Voice requires Chrome or Edge.'); stopVoice(); return }
    let r; try{ r=new SR() }catch{ stopVoice(); return }
    r.lang=langRef.current; r.interimResults=true; r.continuous=true; r.maxAlternatives=1
    r.onstart=()=>setMicErr('')
    let finalOffset=0
    r.onresult=e=>{
      if(!voiceOn.current||sessionKey.current!==myKey) return
      let interim=''
      for(let i=finalOffset;i<e.results.length;i++){
        if(e.results[i].isFinal){ inputRef_v.current=(inputRef_v.current+' '+e.results[i][0].transcript).trim(); finalOffset=i+1 }
        else interim+=e.results[i][0].transcript
      }
      setInput((inputRef_v.current+(interim?' '+interim:'')).trim())
    }
    r.onerror=e=>{
      if(!voiceOn.current||sessionKey.current!==myKey) return
      if(e.error==='no-speech'||e.error==='aborted') return
      if(e.error==='not-allowed'||e.error==='service-not-allowed'){ setMicErr('Microphone permission denied. Allow mic in browser settings.'); stopVoice(); return }
      setTimeout(()=>startSession(myKey),300)
    }
    r.onend=()=>{ if(!voiceOn.current||sessionKey.current!==myKey) return; setTimeout(()=>startSession(myKey),100) }
    try{ r.start(); recogRef.current=r }catch(err){ if(err.name!=='InvalidStateError') stopVoice() }
  },[stopVoice])

  /* ── TOGGLE VOICE ── */
  const toggleVoice=useCallback(()=>{
    if(voiceOn.current){ stopVoice(); return }
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition
    if(!SR){ setMicErr('Voice requires Chrome or Edge.'); return }
    voiceOn.current=true
    const myKey=++sessionKey.current
    setVoice(true); setMicErr(''); inputRef_v.current=''; setInput('')
    startSession(myKey)
  },[startSession,stopVoice])

  const sevMap={
    HIGH:{label:'High — seek care promptly',  color:t.red, bg:t.redL},
    MOD: {label:'Moderate — monitor closely', color:t.gold,bg:t.goldL},
    LOW: {label:'Low — manage at home',       color:t.sage,bg:t.sageL},
  }

  return(
    <div style={{display:'grid',gridTemplateColumns:'1fr 220px',height:'calc(100vh - 56px)',overflow:'hidden'}}>

      {/* Main chat */}
      <div style={{display:'flex',flexDirection:'column',overflow:'hidden',borderRight:`1px solid ${t.border}`}}>

        {/* Header */}
        <div style={{padding:'12px 18px',background:t.surf,borderBottom:`1px solid ${t.border}`,display:'flex',alignItems:'center',justifyContent:'space-between',flexShrink:0}}>
          <div style={{display:'flex',alignItems:'center',gap:11}}>
            <div style={{width:38,height:38,borderRadius:11,background:`linear-gradient(135deg,${t.sage},${t.sageMid})`,display:'flex',alignItems:'center',justifyContent:'center',boxShadow:`0 2px 8px ${t.sage}44`}}>
              <HrtI color="#fff" sz={15}/>
            </div>
            <div>
              <div style={{fontSize:13,fontWeight:600,color:t.ink,letterSpacing:'-.01em'}}>CureAI Health Assistant</div>
              <div style={{display:'flex',alignItems:'center',gap:5,marginTop:1}}>
                <span style={{width:6,height:6,borderRadius:'50%',background:'#22C55E',display:'inline-block',animation:'pulse 2.5s infinite',boxShadow:'0 0 6px #22C55E88'}}/>
                <span style={{fontSize:11,color:t.ink3}}>Online · LLaMA 3.3 70B via Groq</span>
              </div>
            </div>
          </div>
          <div style={{display:'flex',gap:6}}>
            {[['en-IN','EN'],['hi-IN','हि']].map(([l,lb])=>(
              <button key={l} className="hbtn" onClick={()=>setLang(l)} style={{padding:'4px 10px',borderRadius:7,fontSize:11,fontWeight:500,border:`1px solid ${lang===l?t.sage:t.border}`,background:lang===l?t.sage:'transparent',color:lang===l?'#fff':t.ink3}}>{lb}</button>
            ))}
            <button className="hbtn" onClick={async()=>{
              if(!window.confirm('Clear all chat history?')) return
              await api.delete('/chat/history').catch(()=>{})
              if(voiceOn.current) stopVoice()
              setMsgs([WELCOME])
            }} style={{padding:'4px 10px',borderRadius:7,fontSize:11,border:`1px solid ${t.border}`,background:'transparent',color:t.ink3}}>Clear</button>
          </div>
        </div>

        {/* Messages */}
        <div style={{flex:1,overflowY:'auto',padding:'18px',display:'flex',flexDirection:'column',gap:14,background:t.bg,minHeight:0}}>
          {loading&&<div style={{display:'flex',justifyContent:'center',padding:40}}><Spin sz={24} c={t.sage}/></div>}
          {msgs.map((m,i)=>(
            <div key={i} style={{display:'flex',gap:9,flexDirection:m.role==='user'?'row-reverse':'row',animation:'msgIn .22s ease both',animationDelay:`${Math.min(i*10,100)}ms`}}>
              <div style={{width:32,height:32,borderRadius:10,flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',background:m.role==='user'?`linear-gradient(135deg,${t.sage},${t.sageMid})`:`${t.sage}18`,border:m.role==='ai'?`1.5px solid ${t.sage}33`:'none',color:m.role==='user'?'#fff':t.sage,fontSize:11,fontWeight:700}}>
                {m.role==='user'?user?.name?.[0]?.toUpperCase()||'U':<HrtI color={t.sage} sz={13}/>}
              </div>
              <div style={{maxWidth:'77%'}}>
                <div style={{padding:'11px 15px',fontSize:13,lineHeight:1.82,fontWeight:300,borderRadius:m.role==='user'?'14px 3px 14px 14px':'3px 14px 14px 14px',background:m.role==='user'?`linear-gradient(135deg,${t.sage},${t.sageMid})`:t.surf,color:m.role==='user'?'#fff':t.ink2,border:m.role==='user'?'none':`1px solid ${t.border}`,boxShadow:t.sh}}
                  dangerouslySetInnerHTML={{__html:m.content.replace(/\*\*(.*?)\*\*/g,'<strong style="font-weight:600;color:inherit">$1</strong>').replace(/\n/g,'<br/>')}}/>
                {m.severity&&sevMap[m.severity]&&(
                  <div style={{marginTop:6}}>
                    <Pill label={sevMap[m.severity].label} color={sevMap[m.severity].color} bg={sevMap[m.severity].bg}/>
                  </div>
                )}
                {m.time&&<div style={{fontSize:10,color:t.ink4,marginTop:4,textAlign:m.role==='user'?'right':'left',fontFamily:"'JetBrains Mono',monospace"}}>{m.time}</div>}
              </div>
            </div>
          ))}
          {busy&&(
            <div style={{display:'flex',gap:9}}>
              <div style={{width:32,height:32,borderRadius:10,background:`${t.sage}18`,border:`1.5px solid ${t.sage}33`,display:'flex',alignItems:'center',justifyContent:'center'}}>
                <HrtI color={t.sage} sz={13}/>
              </div>
              <div style={{padding:'12px 16px',background:t.surf,border:`1px solid ${t.border}`,borderRadius:'3px 14px 14px 14px',display:'flex',gap:6,alignItems:'center',boxShadow:t.sh}}>
                {[0,160,320].map(d=><span key={d} style={{width:7,height:7,borderRadius:'50%',background:t.sage,display:'inline-block',animation:`pulse 1.1s ${d}ms infinite`}}/>)}
              </div>
            </div>
          )}
          <div ref={endRef}/>
        </div>

        {/* Chips */}
        <div style={{display:'flex',gap:7,padding:'9px 16px',flexWrap:'wrap',background:t.surf,borderTop:`1px solid ${t.border}`,flexShrink:0}}>
          {CHIPS.map(c=>(
            <span key={c} className="chip" onClick={()=>!busy&&send(c)} style={{padding:'5px 12px',borderRadius:20,fontSize:11,fontWeight:500,border:`1px solid ${t.border}`,background:t.surf2,color:t.ink3,opacity:busy?.45:1,transition:'all .13s',letterSpacing:'-.01em'}}>
              {c}
            </span>
          ))}
        </div>

        {/* Mic error */}
        {micErr&&(
          <div style={{padding:'9px 16px',background:t.redL,borderTop:`1px solid ${t.red}33`,fontSize:12,color:t.red,display:'flex',justifyContent:'space-between',alignItems:'center',flexShrink:0}}>
            {micErr}
            <button onClick={()=>setMicErr('')} style={{background:'none',border:'none',color:t.red,cursor:'pointer',fontSize:16,lineHeight:1}}>×</button>
          </div>
        )}

        {/* Voice banner */}
        {voice&&(
          <div style={{padding:'10px 16px',background:t.redL,borderTop:`1px solid ${t.red}33`,display:'flex',alignItems:'center',gap:10,flexShrink:0}}>
            <div style={{display:'flex',gap:2,alignItems:'center'}}>
              {[4,11,7,15,10,13,5].map((h,i)=>(
                <span key={i} style={{width:3,height:h,borderRadius:2,background:t.red,display:'inline-block',animation:`pulse .7s ${i*65}ms infinite`}}/>
              ))}
            </div>
            <span style={{fontSize:13,color:t.red,flex:1,fontWeight:400}}>
              {input||<span style={{opacity:.5,fontSize:12}}>Listening — speak now</span>}
            </span>
            {(input||inputRef_v.current)&&(
              <button className="hbtn" onClick={()=>send(inputRef_v.current||input)} style={{fontSize:11,padding:'4px 12px',borderRadius:7,color:'#fff',border:'none',background:t.red,fontWeight:600}}>Send</button>
            )}
            <button className="hbtn" onClick={stopVoice} style={{fontSize:11,padding:'4px 10px',borderRadius:7,color:t.red,border:`1px solid ${t.red}44`,background:t.surf}}>Stop</button>
          </div>
        )}

        {/* Input bar */}
        <div style={{padding:'11px 16px',background:t.surf,borderTop:`1px solid ${t.border}`,flexShrink:0}}>
          <div style={{display:'flex',alignItems:'flex-end',gap:7,background:t.surf2,border:`1.5px solid ${t.border}`,borderRadius:14,padding:'7px 7px 7px 16px',transition:'border-color .15s,box-shadow .15s'}}>
            <textarea ref={taRef} value={input}
              onChange={e=>{ if(!voice) setInput(e.target.value) }}
              onKeyDown={e=>{ if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send(inputRef_v.current||undefined)} }}
              placeholder={voice?'Listening — speak now…':'Describe symptoms or ask anything…'}
              rows={1} style={{flex:1,border:'none',background:'transparent',fontSize:13,color:t.ink,padding:'5px 6px 5px 0',resize:'none',maxHeight:100,lineHeight:1.65,outline:'none',overflowY:'auto',cursor:voice?'default':'text'}}
              onInput={e=>{ if(!voice){e.target.style.height='auto';e.target.style.height=Math.min(e.target.scrollHeight,100)+'px'} }}
            />
            <button className="hbtn" onClick={toggleVoice} style={{width:34,height:34,borderRadius:9,border:'none',background:voice?t.redL:`${t.sage}15`,color:voice?t.red:t.sage,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
              <MicI active={voice} color={voice?t.red:t.sage}/>
            </button>
            <button className="hbtn" onClick={()=>send(inputRef_v.current||undefined)} disabled={busy||(!(input||inputRef_v.current).trim()&&!voice)}
              style={{width:38,height:38,borderRadius:10,border:'none',background:(busy||(!(input||inputRef_v.current).trim()&&!voice))?t.border:`linear-gradient(135deg,${t.sage},${t.sageMid})`,color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,boxShadow:((input||inputRef_v.current).trim()||voice)&&!busy?`0 3px 10px ${t.sage}55`:'none'}}>
              <SndI/>
            </button>
          </div>
          <div style={{fontSize:10,color:t.ink4,marginTop:6,textAlign:'center',letterSpacing:'.02em'}}>
            For informational purposes only · Always consult a qualified doctor
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div style={{background:t.surf,overflowY:'auto',borderLeft:`1px solid ${t.border}`}}>
        <ChatSidebar t={t}/>
      </div>
    </div>
  )
}

function ChatSidebar({t}){
  const [v,setV]=useState(null)
  useEffect(()=>{ api.get('/health/vitals').then(r=>setV(r.data)).catch(()=>{}) },[])
  return(
    <>
      <div style={{padding:16}}>
        <div style={{fontSize:9,fontWeight:700,color:t.ink4,letterSpacing:'.12em',textTransform:'uppercase',marginBottom:13}}>Live Vitals</div>
        {[['Heart rate',v?.heart_rate?`${v.heart_rate} bpm`:'—'],['SpO2',v?.spo2?`${v.spo2}%`:'—'],['BP',v?.bp||'—'],['Sleep',v?.sleep_hours?`${v.sleep_hours}h`:'—']].map(([k,val])=>(
          <div key={k} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'7px 0',borderBottom:`1px solid ${t.border}55`}}>
            <span style={{fontSize:11,color:t.ink3}}>{k}</span>
            <span style={{fontSize:13,fontWeight:700,color:t.ink,fontFamily:"'JetBrains Mono',monospace"}}>{val}</span>
          </div>
        ))}
      </div>
      <div style={{padding:16,borderTop:`1px solid ${t.border}`}}>
        <div style={{fontSize:9,fontWeight:700,color:t.ink4,letterSpacing:'.12em',textTransform:'uppercase',marginBottom:11}}>Emergency</div>
        <div style={{background:t.redL,border:`1px solid ${t.red}33`,borderRadius:12,padding:'12px 13px'}}>
          <div style={{fontSize:12,fontWeight:700,color:t.red,marginBottom:4}}>In an emergency?</div>
          <div style={{fontSize:11,color:t.red,lineHeight:1.65,opacity:.85}}>Call <strong>112</strong> immediately.<br/>Do not rely on AI for emergencies.</div>
        </div>
      </div>
    </>
  )
}

/* ─────────────────────────────────────────────────────────────
   IMAGE
───────────────────────────────────────────────────────── */
function ImagePanel({t}){
  const [file,setFile]=useState(null); const [preview,setPreview]=useState(null)
  const [result,setResult]=useState(null); const [busy,setBusy]=useState(false)
  const [toast,setToast]=useState({msg:'',ok:true})
  const flash=(msg,ok=true)=>{setToast({msg,ok});setTimeout(()=>setToast({msg:'',ok:true}),3500)}
  const pick=f=>{ if(!f||!f.type.startsWith('image/'))return; setFile(f);setResult(null); const r=new FileReader();r.onload=e=>setPreview(e.target.result);r.readAsDataURL(f) }
  const analyze=async()=>{
    if(!file)return; setBusy(true)
    try{ const fd=new FormData();fd.append('file',file); const res=await api.post('/image/analyze',fd); setResult(res.data) }
    catch(e){ if(!e.response||e.response.status!==401) flash(e.response?.data?.detail||'Analysis failed.',false) }
    setBusy(false)
  }
  const sc=s=>s==='High'?t.red:s==='Moderate'?t.gold:t.sage
  const sb=s=>s==='High'?t.redL:s==='Moderate'?t.goldL:t.sageL
  return(
    <div style={{padding:28,maxWidth:920}}>
      <SHdr title="Image Analysis" sub="AI-powered visual health assessment — upload a clear photo" t={t}/>
      <Toast msg={toast.msg} ok={toast.ok} t={t}/>
      <div style={{display:'grid',gridTemplateColumns:'1fr 300px',gap:18}}>
        <div>
          <label onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();pick(e.dataTransfer.files[0])}}
            style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:16,padding:44,border:`2px dashed ${t.border}`,borderRadius:18,cursor:'pointer',background:t.surf,minHeight:280,textAlign:'center',transition:'all .2s ease'}}
            onMouseOver={e=>{e.currentTarget.style.borderColor=t.sage;e.currentTarget.style.background=t.sageL}}
            onMouseOut={e=>{e.currentTarget.style.borderColor=t.border;e.currentTarget.style.background=t.surf}}>
            <input type="file" accept="image/*" style={{display:'none'}} onChange={e=>pick(e.target.files[0])}/>
            {preview?<img src={preview} alt="preview" style={{maxHeight:210,borderRadius:14,objectFit:'cover',boxShadow:t.shLg}}/>:(
              <>
                <div style={{width:60,height:60,borderRadius:14,background:t.surf2,border:`1.5px solid ${t.border}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:24,color:t.ink3}}>+</div>
                <div>
                  <div style={{fontSize:15,fontWeight:600,color:t.ink2,marginBottom:5,letterSpacing:'-.01em'}}>Upload a health image</div>
                  <div style={{fontSize:12,color:t.ink3,lineHeight:1.65,fontWeight:300}}>Drag & drop or click to choose<br/>Skin rashes · Wounds · Eye redness · Nail changes</div>
                </div>
              </>
            )}
          </label>
          {file&&(
            <div style={{display:'flex',gap:10,marginTop:13}}>
              <button className="hbtn" onClick={analyze} disabled={busy} style={{flex:1,padding:13,borderRadius:11,border:'none',background:busy?t.border:`linear-gradient(135deg,${t.sage},${t.sageMid})`,color:'#fff',fontSize:13,fontWeight:600,display:'flex',alignItems:'center',justifyContent:'center',gap:9,boxShadow:busy?'none':`0 4px 14px ${t.sage}44`}}>
                {busy?<><Spin sz={14} c="#fff"/>Analysing…</>:'Analyse with AI'}
              </button>
              <button className="hbtn" onClick={()=>{setFile(null);setPreview(null);setResult(null)}} style={{padding:'13px 18px',borderRadius:11,border:`1px solid ${t.border}`,background:t.surf,color:t.ink3,fontSize:13}}>Clear</button>
            </div>
          )}
        </div>
        <Card t={t} style={{minHeight:320}}>
          <div style={{fontFamily:"'DM Serif Display',serif",fontSize:18,color:t.ink,marginBottom:16}}>AI Assessment</div>
          {!result?(
            <div style={{fontSize:12,color:t.ink3,lineHeight:1.85,fontWeight:300}}>
              Upload a photo to receive an instant health assessment.<br/><br/>
              <strong style={{color:t.ink2,fontWeight:500}}>Works well for:</strong>
              <div style={{marginTop:9,display:'flex',flexDirection:'column',gap:6}}>
                {['Skin rashes and irritations','Eye redness or puffiness','Wounds and bruises','Nail or tongue discoloration','Swollen joints or limbs'].map(i=>(
                  <div key={i} style={{display:'flex',alignItems:'center',gap:7,fontSize:11,color:t.ink3}}><span style={{width:4,height:4,borderRadius:'50%',background:t.sage,flexShrink:0}}/>{i}</div>
                ))}
              </div>
            </div>
          ):(
            <div style={{display:'flex',flexDirection:'column',gap:13,animation:'fadeIn .3s ease'}}>
              {result.severity&&(
                <div style={{padding:'9px 13px',borderRadius:9,background:sb(result.severity),border:`1px solid ${sc(result.severity)}33`}}>
                  <div style={{fontSize:9,fontWeight:700,color:sc(result.severity),textTransform:'uppercase',letterSpacing:'.08em',marginBottom:3}}>Severity</div>
                  <div style={{fontSize:15,fontWeight:700,color:sc(result.severity)}}>{result.severity}</div>
                </div>
              )}
              {[['Observation',result.observation],['Conditions',(result.possible_conditions||[]).join(', ')||'None identified'],['Recommendations',(result.recommendations||[]).join('\n')],['See doctor if',(result.see_doctor_if||[]).join('\n')]].map(([l,v])=>(
                <div key={l}>
                  <div style={{fontSize:9,fontWeight:700,color:t.ink3,textTransform:'uppercase',letterSpacing:'.08em',marginBottom:4}}>{l}</div>
                  <div style={{fontSize:12,color:t.ink2,lineHeight:1.68,whiteSpace:'pre-wrap',fontWeight:300}}>{v}</div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   VITALS
───────────────────────────────────────────────────────── */
function VitalsPanel({t}){
  const [vitals,setVitals]=useState(null); const [score,setScore]=useState(null)
  const [history,setHistory]=useState([]); const [showForm,setShowForm]=useState(false)
  const [saving,setSaving]=useState(false); const [loading,setLoading]=useState(true)
  const [toast,setToast]=useState({msg:'',ok:true})
  const [form,setForm]=useState({heart_rate:'',systolic:'',diastolic:'',spo2:'',weight:'',height:'',sleep_hours:'',stress_level:''})
  const flash=(msg,ok=true)=>{setToast({msg,ok});setTimeout(()=>setToast({msg:'',ok:true}),3500)}
  const load=useCallback(()=>{
    setLoading(true)
    Promise.all([
      api.get('/health/vitals').then(r=>{setVitals(r.data);if(r.data)setForm({heart_rate:r.data.heart_rate??'',systolic:r.data.systolic??'',diastolic:r.data.diastolic??'',spo2:r.data.spo2??'',weight:r.data.weight??'',height:r.data.height??'',sleep_hours:r.data.sleep_hours??'',stress_level:r.data.stress_level??''})}).catch(()=>{}),
      api.get('/health/score').then(r=>setScore(r.data)).catch(()=>{}),
      api.get('/chat/history').then(r=>setHistory(r.data||[])).catch(()=>{}),
    ]).finally(()=>setLoading(false))
  },[])
  useEffect(()=>{ load() },[load])
  const saveVitals=async()=>{
    setSaving(true)
    const p={};Object.entries(form).forEach(([k,v])=>{ if(v!==''&&v!==null) p[k]=k==='stress_level'?v:parseFloat(v) })
    try{ await api.post('/health/vitals',p);flash('Vitals saved!');load();setShowForm(false) }
    catch(e){ flash(e.response?.data?.detail||'Failed to save',false) }
    setSaving(false)
  }
  const VD=vitals?[
    {l:'Heart Rate',  v:vitals.heart_rate?`${vitals.heart_rate} bpm`:'—',pct:vitals.heart_rate?Math.min(100,(vitals.heart_rate/120)*100):0,c:'#E05252'},
    {l:'Blood Press.',v:vitals.bp||'—',                                   pct:vitals.systolic?Math.min(100,(vitals.systolic/160)*100):0,     c:t.blue  },
    {l:'SpO2',        v:vitals.spo2?`${vitals.spo2}%`:'—',               pct:vitals.spo2||0,                                                c:t.sage  },
    {l:'BMI',         v:vitals.bmi||'—',                                  pct:vitals.bmi?Math.min(100,(vitals.bmi/40)*100):0,               c:t.gold  },
    {l:'Sleep',       v:vitals.sleep_hours?`${vitals.sleep_hours}h`:'—', pct:vitals.sleep_hours?Math.min(100,(vitals.sleep_hours/10)*100):0, c:'#7C3AED'},
    {l:'Stress',      v:vitals.stress_level||'—',                         pct:{Low:33,Moderate:66,High:100}[vitals.stress_level]||0,         c:t.red   },
  ]:[]
  const userMsgs=history.filter(m=>m.role==='user').slice(-8).reverse()
  const inp2={width:'100%',padding:'9px 12px',borderRadius:9,border:`1px solid ${t.border}`,fontSize:13,background:t.surf2,color:t.ink,transition:'border-color .15s,box-shadow .15s'}
  return(
    <div style={{padding:28,maxWidth:960}}>
      <SHdr title="Vitals & Dashboard" sub="Log your health metrics and track your wellbeing score" t={t}
        action={<button className="hbtn" onClick={()=>setShowForm(f=>!f)} style={{padding:'9px 20px',borderRadius:10,border:'none',background:`linear-gradient(135deg,${t.sage},${t.sageMid})`,color:'#fff',fontSize:13,fontWeight:600,display:'flex',alignItems:'center',gap:7,boxShadow:`0 3px 12px ${t.sage}44`}}><PlusI/>{showForm?'Cancel':'Update Vitals'}</button>}/>
      <Toast msg={toast.msg} ok={toast.ok} t={t}/>
      {showForm&&(
        <Card t={t} style={{marginBottom:18,animation:'fadeUp .2s ease'}}>
          <div style={{fontFamily:"'DM Serif Display',serif",fontSize:18,color:t.ink,marginBottom:16}}>Log Your Vitals</div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:13}}>
            {[['heart_rate','Heart Rate (bpm)','72'],['systolic','BP Systolic','118'],['diastolic','BP Diastolic','76'],['spo2','SpO2 (%)','97'],['weight','Weight (kg)','65'],['height','Height (cm)','170'],['sleep_hours','Sleep (hrs)','7.5']].map(([k,l,ph])=>(
              <div key={k}>
                <div style={{fontSize:11,fontWeight:500,color:t.ink3,marginBottom:5,letterSpacing:'.01em'}}>{l}</div>
                <input type="number" placeholder={ph} style={inp2} value={form[k]} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))}/>
              </div>
            ))}
            <div>
              <div style={{fontSize:11,fontWeight:500,color:t.ink3,marginBottom:5,letterSpacing:'.01em'}}>Stress Level</div>
              <select style={inp2} value={form.stress_level} onChange={e=>setForm(f=>({...f,stress_level:e.target.value}))}>
                <option value="">Select</option><option>Low</option><option>Moderate</option><option>High</option>
              </select>
            </div>
          </div>
          <button className="hbtn" onClick={saveVitals} disabled={saving} style={{marginTop:16,padding:'10px 26px',borderRadius:10,border:'none',background:`linear-gradient(135deg,${t.sage},${t.sageMid})`,color:'#fff',fontSize:13,fontWeight:600,display:'flex',alignItems:'center',gap:8,boxShadow:`0 3px 12px ${t.sage}44`}}>
            {saving?<><Spin sz={14} c="#fff"/>Saving…</>:<><ChkI/>Save Vitals</>}
          </button>
        </Card>
      )}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:15,marginBottom:15}}>
        <Card t={t}>
          <div style={{fontFamily:"'DM Serif Display',serif",fontSize:18,color:t.ink,marginBottom:16}}>Vitals Overview</div>
          {loading?<Spin sz={20} c={t.sage}/>:VD.length===0?(
            <div style={{textAlign:'center',padding:'26px 0',color:t.ink3,fontSize:13,fontWeight:300}}>No vitals recorded yet.<br/>Click "Update Vitals" to log yours.</div>
          ):VD.map(({l,v,pct,c})=>(
            <div key={l} style={{display:'flex',alignItems:'center',gap:10,marginBottom:12}}>
              <span style={{fontSize:10,color:t.ink3,width:92,flexShrink:0,textAlign:'right',letterSpacing:'.01em'}}>{l}</span>
              <div style={{flex:1,height:5,background:t.border,borderRadius:3,overflow:'hidden'}}><div style={{height:'100%',borderRadius:3,background:c,width:`${pct}%`,transition:'width .8s ease'}}/></div>
              <span style={{fontSize:12,fontWeight:700,color:t.ink,minWidth:80,fontFamily:"'JetBrains Mono',monospace"}}>{v}</span>
            </div>
          ))}
        </Card>
        <Card t={t}>
          <div style={{fontFamily:"'DM Serif Display',serif",fontSize:18,color:t.ink,marginBottom:16}}>Health Score</div>
          {loading?<Spin sz={20} c={t.sage}/>:!score?null:(
            <>
              <div style={{display:'flex',alignItems:'center',gap:20,marginBottom:18}}>
                <svg width={88} height={88} viewBox="0 0 88 88" style={{flexShrink:0}}>
                  <circle cx="44" cy="44" r="36" fill="none" stroke={t.border} strokeWidth="8"/>
                  <circle cx="44" cy="44" r="36" fill="none" stroke={score.color} strokeWidth="8" strokeLinecap="round" strokeDasharray="226" strokeDashoffset={226-(score.score/100)*226} transform="rotate(-90 44 44)" style={{transition:'stroke-dashoffset 1.1s ease'}}/>
                  <text x="44" y="49" textAnchor="middle" fontSize="22" fontWeight="700" fill={score.color} fontFamily="DM Sans,sans-serif">{score.score}</text>
                </svg>
                <div>
                  <div style={{fontSize:20,fontWeight:700,color:score.color,fontFamily:"'DM Serif Display',serif"}}>{score.rating}</div>
                  <div style={{fontSize:11,color:t.ink3,marginTop:2}}>out of 100</div>
                </div>
              </div>
              {[['Vitals',60,'vitals'],['Medicines',20,'medicines'],['Activity',20,'activity']].map(([k,max,key])=>(
                <div key={k} style={{marginBottom:9}}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:3}}><span style={{fontSize:11,color:t.ink3}}>{k}</span><span style={{fontSize:11,fontWeight:700,color:t.ink2}}>{score.breakdown[key]||0}<span style={{color:t.ink4}}>/{max}</span></span></div>
                  <div style={{height:4,background:t.border,borderRadius:2,overflow:'hidden'}}><div style={{height:'100%',borderRadius:2,background:t.sage,width:`${((score.breakdown[key]||0)/max)*100}%`,transition:'width .8s ease'}}/></div>
                </div>
              ))}
            </>
          )}
        </Card>
      </div>
      <Card t={t}>
        <div style={{fontFamily:"'DM Serif Display',serif",fontSize:18,color:t.ink,marginBottom:16}}>Activity Log</div>
        {loading?<Spin sz={20} c={t.sage}/>:userMsgs.length===0?(
          <div style={{textAlign:'center',padding:'26px 0',color:t.ink3,fontSize:13,fontWeight:300}}>No activity yet. Your health conversations appear here.</div>
        ):userMsgs.map((m,i)=>(
          <div key={i} style={{display:'flex',alignItems:'flex-start',gap:12,padding:'10px 0',borderBottom:i<userMsgs.length-1?`1px solid ${t.border}`:'none',animation:'slideR .2s ease both',animationDelay:`${i*35}ms`}}>
            <div style={{width:6,height:6,borderRadius:'50%',background:t.sage,flexShrink:0,marginTop:6}}/>
            <div style={{flex:1}}>
              <div style={{fontSize:13,color:t.ink2,fontWeight:300,lineHeight:1.55}}>{m.content}</div>
              {m.time&&<div style={{fontSize:10,color:t.ink4,marginTop:3,fontFamily:"'JetBrains Mono',monospace"}}>{m.time}</div>}
            </div>
          </div>
        ))}
      </Card>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   MEDICINES
───────────────────────────────────────────────────────── */
function MedsPanel({t}){
  const [meds,setMeds]=useState([]); const [showAdd,setShowAdd]=useState(false)
  const [loading,setLoading]=useState(true); const [adding,setAdding]=useState(false)
  const [toast,setToast]=useState({msg:'',ok:true}); const [form,setForm]=useState({name:'',dosage:'',time:''})
  const flash=(msg,ok=true)=>{setToast({msg,ok});setTimeout(()=>setToast({msg:'',ok:true}),3500)}
  useEffect(()=>{ api.get('/health/medicines').then(r=>setMeds(r.data||[])).catch(()=>{}).finally(()=>setLoading(false)) },[])
  const add=async()=>{
    if(!form.name.trim()||!form.dosage.trim()||!form.time.trim()){flash('Please fill all fields',false);return}
    setAdding(true)
    try{const res=await api.post('/health/medicines',form);setMeds(m=>[...m,{...res.data,taken:!!res.data.taken}]);setForm({name:'',dosage:'',time:''});setShowAdd(false);flash('Medicine added!')}
    catch(e){flash(e.response?.data?.detail||'Failed',false)}
    setAdding(false)
  }
  const markTaken=async id=>{ try{await api.patch(`/health/medicines/${id}/taken`)}catch{flash('Failed',false);return}; setMeds(m=>m.map(x=>x.id===id?{...x,taken:true}:x)) }
  const del=async id=>{ if(!window.confirm('Delete this medicine?'))return; try{await api.delete(`/health/medicines/${id}`);setMeds(m=>m.filter(x=>x.id!==id));flash('Deleted')}catch{flash('Failed to delete',false)} }
  const reset=async()=>{ if(!window.confirm('Reset all to not-taken?'))return; try{await api.post('/health/medicines/reset');setMeds(m=>m.map(x=>({...x,taken:false})));flash('Reset done!')}catch{flash('Failed',false)} }
  const taken=meds.filter(m=>!!m.taken).length; const total=meds.length; const pct=total?Math.round((taken/total)*100):0
  const inp2={width:'100%',padding:'9px 12px',borderRadius:9,border:`1px solid ${t.border}`,fontSize:13,background:t.surf2,color:t.ink,marginBottom:11,transition:'border-color .15s,box-shadow .15s'}
  return(
    <div style={{padding:28,maxWidth:760}}>
      <SHdr title="Medicines" sub="Daily medication schedule and adherence tracker" t={t}
        action={<div style={{display:'flex',gap:9}}>
          {total>0&&<button className="hbtn" onClick={reset} style={{padding:'9px 16px',borderRadius:10,border:`1px solid ${t.border}`,background:t.surf,color:t.ink3,fontSize:13}}>Reset today</button>}
          <button className="hbtn" onClick={()=>setShowAdd(s=>!s)} style={{padding:'9px 20px',borderRadius:10,border:'none',background:`linear-gradient(135deg,${t.sage},${t.sageMid})`,color:'#fff',fontSize:13,fontWeight:600,display:'flex',alignItems:'center',gap:7,boxShadow:`0 3px 12px ${t.sage}44`}}>
            <PlusI/>{showAdd?'Cancel':'Add Medicine'}
          </button>
        </div>}/>
      <Toast msg={toast.msg} ok={toast.ok} t={t}/>
      {total>0&&(
        <Card t={t} style={{marginBottom:15}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:9}}>
            <span style={{fontSize:13,fontWeight:500,color:t.ink}}>Today's adherence</span>
            <span style={{fontSize:14,fontWeight:700,color:t.sage,fontFamily:"'JetBrains Mono',monospace"}}>{taken}/{total} · {pct}%</span>
          </div>
          <div style={{height:7,background:t.border,borderRadius:4,overflow:'hidden'}}>
            <div style={{height:'100%',borderRadius:4,background:`linear-gradient(90deg,${t.sage},${t.sageMid})`,width:`${pct}%`,transition:'width .6s ease',boxShadow:`0 0 10px ${t.sage}55`}}/>
          </div>
        </Card>
      )}
      {showAdd&&(
        <Card t={t} style={{marginBottom:15,animation:'fadeUp .2s ease'}}>
          <div style={{fontFamily:"'DM Serif Display',serif",fontSize:18,color:t.ink,marginBottom:14}}>Add New Medicine</div>
          <input placeholder="Medicine name (e.g. Paracetamol / Crocin)" style={inp2} value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/>
          <input placeholder="Dosage (e.g. 500mg, 1 tablet)" style={inp2} value={form.dosage} onChange={e=>setForm(f=>({...f,dosage:e.target.value}))}/>
          <input placeholder="Time (e.g. 8:00 AM, After breakfast)" style={{...inp2,marginBottom:15}} value={form.time} onChange={e=>setForm(f=>({...f,time:e.target.value}))}/>
          <div style={{display:'flex',gap:9}}>
            <button className="hbtn" onClick={add} disabled={adding} style={{padding:'9px 24px',borderRadius:9,border:'none',background:`linear-gradient(135deg,${t.sage},${t.sageMid})`,color:'#fff',fontSize:13,fontWeight:600,display:'flex',alignItems:'center',gap:7}}>
              {adding?<><Spin sz={13} c="#fff"/>Adding…</>:<><ChkI/>Add</>}
            </button>
            <button className="hbtn" onClick={()=>setShowAdd(false)} style={{padding:'9px 16px',borderRadius:9,border:`1px solid ${t.border}`,background:'transparent',color:t.ink3,fontSize:13}}>Cancel</button>
          </div>
        </Card>
      )}
      <Card t={t}>
        <div style={{fontFamily:"'DM Serif Display',serif",fontSize:18,color:t.ink,marginBottom:16}}>Today's Schedule</div>
        {loading?<div style={{display:'flex',justifyContent:'center',padding:30}}><Spin sz={24} c={t.sage}/></div>
        :meds.length===0?(
          <div style={{textAlign:'center',padding:'38px 0'}}>
            <div style={{width:48,height:48,borderRadius:14,background:t.sageL,display:'flex',alignItems:'center',justifyContent:'center',color:t.sage,margin:'0 auto 13px'}}><MdI/></div>
            <p style={{fontSize:13,color:t.ink3,marginBottom:15,fontWeight:300}}>No medicines added yet</p>
            <button className="hbtn" onClick={()=>setShowAdd(true)} style={{padding:'9px 22px',borderRadius:9,border:`1.5px dashed ${t.sage}66`,background:t.sageL,color:t.sage,fontSize:13,fontWeight:500}}>Add your first medicine</button>
          </div>
        ):meds.map((m,i)=>(
          <div key={m.id} style={{display:'flex',alignItems:'center',gap:13,padding:'13px 0',borderBottom:i<meds.length-1?`1px solid ${t.border}`:'none',animation:'slideR .2s ease both',animationDelay:`${i*35}ms`}}>
            <div style={{width:40,height:40,borderRadius:11,flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',background:!!m.taken?t.sageL:t.goldL,color:!!m.taken?t.sage:t.gold,fontSize:11,fontWeight:700,letterSpacing:'-.01em'}}>Rx</div>
            <div style={{flex:1}}>
              <div style={{fontSize:13,fontWeight:600,color:t.ink,letterSpacing:'-.01em'}}>{m.name}</div>
              <div style={{fontSize:11,color:t.ink3,marginTop:2}}>{m.dosage} · {m.time}</div>
            </div>
            <div style={{display:'flex',gap:7,alignItems:'center'}}>
              {!!m.taken?(
                <Pill label="Taken" color={t.sage} bg={t.sageL}/>
              ):(
                <button className="hbtn" onClick={()=>markTaken(m.id)} style={{fontSize:11,fontWeight:600,padding:'5px 12px',borderRadius:20,background:t.goldL,color:t.gold,border:`1px solid ${t.gold}44`}}>Mark taken</button>
              )}
              <button className="hbtn" onClick={()=>del(m.id)} style={{width:30,height:30,borderRadius:8,border:`1px solid ${t.border}`,background:'transparent',color:t.red,display:'flex',alignItems:'center',justifyContent:'center'}}>
                <TrshI/>
              </button>
            </div>
          </div>
        ))}
      </Card>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   NEARBY
───────────────────────────────────────────────────────── */
const NB=[
  [{n:'Apollo Hospitals',i:'Multi-speciality · Emergency 24h',d:'0.8 km',o:true},{n:'Max Healthcare',i:'Cardiology · Surgery · ICU',d:'1.4 km',o:true},{n:'Fortis Hospital',i:'General · Neurology · Orthopaedics',d:'2.1 km',o:true},{n:'AIIMS Trauma Centre',i:'Government · Emergency services',d:'3.2 km',o:true},{n:'Sir Ganga Ram Hospital',i:'Super-speciality · OPD 9-5',d:'4.0 km',o:false}],
  [{n:'Dr. Sharma Clinic',i:'General Physician · Mon–Sat',d:'0.3 km',o:true},{n:'Wellness Clinic',i:'Family medicine · Paediatrics',d:'0.9 km',o:false},{n:'HealthFirst Clinic',i:'Skin & Hair specialist',d:'1.1 km',o:true},{n:'MedCare OPD',i:'Internal medicine · Gynaecology',d:'1.8 km',o:true}],
  [{n:'MedPlus Pharmacy',i:'Open 24 hours · Home delivery',d:'0.4 km',o:true},{n:'Apollo Pharmacy',i:'Prescription & OTC medicines',d:'0.7 km',o:true},{n:'Jan Aushadhi Store',i:'Generic medicines · Low cost',d:'1.0 km',o:false},{n:'Netmeds Partner',i:'Branded & generic medicines',d:'1.5 km',o:true}],
  [{n:'Dr. Lal PathLabs',i:'Blood tests · Reports in 24h',d:'0.6 km',o:true},{n:'Thyrocare',i:'Wellness packages · Full body',d:'1.3 km',o:true},{n:'SRL Diagnostics',i:'X-Ray · MRI · CT Scan',d:'2.0 km',o:false},{n:'Metropolis Healthcare',i:'Pathology · Radiology',d:'2.6 km',o:true}],
]
const NB_TABS=['Hospitals','Clinics','Pharmacies','Labs']

function NearbyPanel({t}){
  const [tab,setTab]=useState(0); const [search,setSearch]=useState('')
  const results=NB[tab].filter(p=>!search||p.n.toLowerCase().includes(search.toLowerCase()))
  return(
    <div style={{padding:28,maxWidth:760}}>
      <SHdr title="Find Nearby" sub="Hospitals, clinics, pharmacies and labs near you" t={t}/>
      <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:15,background:t.surf,border:`1px solid ${t.border}`,borderRadius:12,padding:'9px 15px',boxShadow:t.sh}}>
        <span style={{color:t.ink3,fontSize:16,lineHeight:1}}>⌕</span>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder={`Search ${NB_TABS[tab].toLowerCase()}…`} style={{flex:1,border:'none',background:'transparent',fontSize:13,color:t.ink,outline:'none'}}/>
        {search&&<button onClick={()=>setSearch('')} style={{background:'none',border:'none',color:t.ink3,cursor:'pointer',fontSize:18,lineHeight:1}}>×</button>}
      </div>
      <div style={{display:'flex',background:t.surf,border:`1px solid ${t.border}`,borderRadius:12,overflow:'hidden',marginBottom:15,boxShadow:t.sh}}>
        {NB_TABS.map((tb,i)=>(
          <div key={tb} onClick={()=>{setTab(i);setSearch('')}} style={{flex:1,padding:'10px 0',textAlign:'center',fontSize:12,fontWeight:500,cursor:'pointer',transition:'all .13s',background:tab===i?`linear-gradient(135deg,${t.sage},${t.sageMid})`:'transparent',color:tab===i?'#fff':t.ink3,borderRight:i<3?`1px solid ${t.border}`:'none'}}>
            {tb}
          </div>
        ))}
      </div>
      <div style={{display:'flex',flexDirection:'column',gap:9}}>
        {results.map((p,i)=>(
          <div key={p.n} className="hcard" style={{background:t.surf,border:`1px solid ${t.border}`,borderRadius:14,padding:'14px 17px',display:'flex',alignItems:'center',gap:14,cursor:'pointer',boxShadow:t.sh,animation:'slideR .2s ease both',animationDelay:`${i*40}ms`}}>
            <div style={{width:44,height:44,borderRadius:12,background:t.sageL,display:'flex',alignItems:'center',justifyContent:'center',fontSize:15,fontWeight:700,color:t.sage,flexShrink:0}}>{p.n[0]}</div>
            <div style={{flex:1}}>
              <div style={{fontSize:14,fontWeight:600,color:t.ink,letterSpacing:'-.01em'}}>{p.n}</div>
              <div style={{fontSize:11,color:t.ink3,marginTop:2,fontWeight:300}}>{p.i}</div>
            </div>
            <div style={{textAlign:'right'}}>
              <div style={{fontSize:13,fontWeight:700,color:t.sage,marginBottom:5,fontFamily:"'JetBrains Mono',monospace"}}>{p.d}</div>
              <Pill label={p.o?'Open':'Closed'} color={p.o?t.sage:t.red} bg={p.o?t.sageL:t.redL}/>
            </div>
          </div>
        ))}
        {results.length===0&&<div style={{textAlign:'center',padding:'40px 0',color:t.ink3,fontSize:13,fontWeight:300}}>No results for "{search}"</div>}
      </div>
      <div style={{marginTop:15,padding:'11px 15px',background:t.goldL,border:`1px solid ${t.gold}44`,borderRadius:11,fontSize:12,color:t.gold}}>
        <strong>Note:</strong> Live GPS results require a Google Places API key. Add <code style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11}}>GOOGLE_PLACES_KEY</code> to <code style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11}}>backend/.env</code> when ready.
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   PROFILE
───────────────────────────────────────────────────────── */
function ProfilePanel({t,dark,onName}){
  const user=getU()
  const [tab,setTab]=useState('info'); const [form,setForm]=useState({name:user?.name||'',email:user?.email||''})
  const [pass,setPass]=useState({old:'',new1:'',new2:''}); const [busy,setBusy]=useState(false)
  const [toast,setToast]=useState({msg:'',ok:true}); const [showPw,setShowPw]=useState(false)
  const flash=(msg,ok=true)=>{setToast({msg,ok});setTimeout(()=>setToast({msg:'',ok:true}),3500)}
  const saveInfo=async()=>{
    if(form.name.trim().length<2){flash('Name must be at least 2 characters',false);return}
    if(!form.email.includes('@')){flash('Please enter a valid email',false);return}
    setBusy(true)
    try{const res=await api.patch('/auth/profile',{name:form.name.trim(),email:form.email.trim()});saveU(res.data);if(onName)onName(res.data.name);flash('Profile updated!')}
    catch(e){flash(e.response?.data?.detail||'Update failed',false)}
    setBusy(false)
  }
  const savePass=async()=>{
    if(!pass.old){flash('Enter current password',false);return}
    if(pass.new1.length<6){flash('New password must be at least 6 characters',false);return}
    if(pass.new1!==pass.new2){flash('Passwords do not match',false);return}
    setBusy(true)
    try{await api.patch('/auth/profile',{old_password:pass.old,new_password:pass.new1});setPass({old:'',new1:'',new2:''});flash('Password changed!')}
    catch(e){flash(e.response?.data?.detail||'Failed',false)}
    setBusy(false)
  }
  const inp2={width:'100%',padding:'10px 14px',borderRadius:10,border:`1px solid ${t.border}`,fontSize:13,background:t.surf2,color:t.ink,marginBottom:14,transition:'border-color .15s,box-shadow .15s'}
  return(
    <div style={{padding:28,maxWidth:520}}>
      <SHdr title="My Profile" sub="Manage your account settings" t={t}/>
      <Card t={t} style={{marginBottom:18,display:'flex',alignItems:'center',gap:18}}>
        <div style={{width:62,height:62,borderRadius:'50%',flexShrink:0,background:dark?'#091A0F':t.sageL,border:`2.5px solid ${t.sage}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:24,fontWeight:700,color:t.sage,fontFamily:"'DM Serif Display',serif",boxShadow:`0 0 0 4px ${t.sage}18`}}>
          {(form.name||user?.name||'U')[0].toUpperCase()}
        </div>
        <div>
          <div style={{fontSize:17,fontWeight:600,color:t.ink,fontFamily:"'DM Serif Display',serif",letterSpacing:'-.02em'}}>{form.name||user?.name}</div>
          <div style={{fontSize:13,color:t.ink3,marginTop:2,fontWeight:300}}>{form.email||user?.email}</div>
          <div style={{fontSize:11,color:t.sage,marginTop:5,fontWeight:500,letterSpacing:'.01em'}}>CureAI member</div>
        </div>
      </Card>
      <div style={{display:'flex',background:t.surf,border:`1px solid ${t.border}`,borderRadius:12,overflow:'hidden',marginBottom:18,boxShadow:t.sh}}>
        {[['info','Account Info'],['pass','Change Password']].map(([id,lb])=>(
          <div key={id} onClick={()=>{setTab(id);setToast({msg:'',ok:true})}} style={{flex:1,padding:'10px',textAlign:'center',fontSize:13,fontWeight:500,cursor:'pointer',transition:'all .13s',background:tab===id?`linear-gradient(135deg,${t.sage},${t.sageMid})`:'transparent',color:tab===id?'#fff':t.ink3,borderRight:id==='info'?`1px solid ${t.border}`:'none'}}>
            {lb}
          </div>
        ))}
      </div>
      <Toast msg={toast.msg} ok={toast.ok} t={t}/>
      {tab==='info'&&(
        <Card t={t} style={{animation:'fadeUp .2s ease'}}>
          <div style={{fontFamily:"'DM Serif Display',serif",fontSize:17,color:t.ink,marginBottom:15}}>Account Information</div>
          <div style={{fontSize:10,fontWeight:700,color:t.ink3,marginBottom:5,letterSpacing:'.07em',textTransform:'uppercase'}}>Full Name</div>
          <input style={inp2} value={form.name} placeholder="Your name" onChange={e=>setForm(f=>({...f,name:e.target.value}))}/>
          <div style={{fontSize:10,fontWeight:700,color:t.ink3,marginBottom:5,letterSpacing:'.07em',textTransform:'uppercase'}}>Email Address</div>
          <input style={{...inp2,marginBottom:20}} type="email" value={form.email} placeholder="you@example.com" onChange={e=>setForm(f=>({...f,email:e.target.value}))}/>
          <button className="hbtn" onClick={saveInfo} disabled={busy} style={{padding:'10px 26px',borderRadius:10,border:'none',background:`linear-gradient(135deg,${t.sage},${t.sageMid})`,color:'#fff',fontSize:13,fontWeight:600,display:'flex',alignItems:'center',gap:8,boxShadow:`0 3px 12px ${t.sage}44`}}>
            {busy?<><Spin sz={13} c="#fff"/>Saving…</>:<><ChkI/>Save changes</>}
          </button>
        </Card>
      )}
      {tab==='pass'&&(
        <Card t={t} style={{animation:'fadeUp .2s ease'}}>
          <div style={{fontFamily:"'DM Serif Display',serif",fontSize:17,color:t.ink,marginBottom:15}}>Change Password</div>
          {[['old','Current Password','Enter current password'],['new1','New Password','At least 6 characters'],['new2','Confirm New Password','Repeat new password']].map(([k,l,ph])=>(
            <div key={k}>
              <div style={{fontSize:10,fontWeight:700,color:t.ink3,marginBottom:5,letterSpacing:'.07em',textTransform:'uppercase'}}>{l}</div>
              <div style={{position:'relative',marginBottom:14}}>
                <input type={showPw?'text':'password'} style={{...inp2,marginBottom:0,paddingRight:k==='old'?48:14}} value={pass[k]} placeholder={ph} onChange={e=>setPass(p=>({...p,[k]:e.target.value}))}/>
                {k==='old'&&<button type="button" onClick={()=>setShowPw(s=>!s)} style={{position:'absolute',right:11,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',color:t.ink3,fontSize:11,fontFamily:"'DM Sans',sans-serif",padding:'2px 4px'}}>{showPw?'Hide':'Show'}</button>}
              </div>
            </div>
          ))}
          <button className="hbtn" onClick={savePass} disabled={busy} style={{padding:'10px 26px',borderRadius:10,border:'none',background:`linear-gradient(135deg,${t.sage},${t.sageMid})`,color:'#fff',fontSize:13,fontWeight:600,display:'flex',alignItems:'center',gap:8,boxShadow:`0 3px 12px ${t.sage}44`}}>
            {busy?<><Spin sz={13} c="#fff"/>Updating…</>:<><ChkI/>Change password</>}
          </button>
        </Card>
      )}
    </div>
  )
}
