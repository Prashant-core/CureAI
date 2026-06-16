import { useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'

const L = {
  bg:'#F7F5F1',bg2:'#FFFFFF',border:'#E8E3D9',
  ink:'#1A1714',ink2:'#3D3830',ink3:'#8C857A',ink4:'#C0B8B0',
  sage:'#2B5F45',sagePale:'#EAF4EE',sageDark:'#1E4433',
  gold:'#A07820',goldPale:'#FBF4E4',red:'#B82929',redPale:'#FBEAEA',
}
const D = {
  bg:'#0C0F0D',bg2:'#131A15',border:'#1E2B20',
  ink:'#EDF2EE',ink2:'#C4D0C6',ink3:'#6E8070',ink4:'#3A4A3C',
  sage:'#4ADE80',sagePale:'#0A1F10',sageDark:'#6EF09A',
  gold:'#F0BF6A',goldPale:'#1A1408',red:'#F07070',redPale:'#1E0808',
}
const GFONTS = `@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');`

/* 3-D Molecule Canvas */
function MoleculeCanvas({ dark }) {
  const ref = useRef(null); const raf = useRef(null); const tick = useRef(0)
  useEffect(() => {
    const cv = ref.current; const ctx = cv.getContext('2d')
    let W, H
    const resize = () => { W = cv.width = cv.offsetWidth; H = cv.height = cv.offsetHeight }
    resize(); window.addEventListener('resize', resize)
    const col = dark ? 'rgba(74,222,128,' : 'rgba(43,95,69,'
    const c2  = dark ? '#22C55E' : '#3D7A5C'
    const c1  = dark ? '#4ADE80' : '#2B5F45'
    const N = 14
    const draw = () => {
      ctx.clearRect(0,0,W,H); tick.current += 0.007
      const cx=W*.5, cy=H*.5, R=Math.min(W,H)*.3, ang=(2*Math.PI)/N
      const getNodes = (offset) => Array.from({length:N},(_,i)=>{
        const ph=tick.current+i*ang+offset
        const x=cx+R*Math.cos(ph), y=cy+R*Math.sin(ph)*.4, z=Math.sin(ph)
        return {x,y,z,alpha:.25+.75*((z+1)/2),size:2+5*((z+1)/2)}
      })
      const s0=getNodes(0), s1=getNodes(Math.PI)
      ;[s0,s1].forEach((nodes,si)=>{
        ctx.lineWidth=1.5
        nodes.forEach((a,i)=>{
          const b=nodes[(i+1)%N]
          const g=ctx.createLinearGradient(a.x,a.y,b.x,b.y)
          g.addColorStop(0,`${col}${a.alpha.toFixed(2)})`); g.addColorStop(1,`${col}${b.alpha.toFixed(2)})`)
          ctx.strokeStyle=g; ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke()
        })
        nodes.forEach(n=>{
          const g=ctx.createRadialGradient(n.x,n.y,0,n.x,n.y,n.size*2.5)
          g.addColorStop(0,`${col}${n.alpha.toFixed(2)})`); g.addColorStop(1,`${col}0)`)
          ctx.fillStyle=g; ctx.beginPath(); ctx.arc(n.x,n.y,n.size*2.5,0,Math.PI*2); ctx.fill()
          ctx.fillStyle=si===0?c1:c2; ctx.globalAlpha=n.alpha
          ctx.beginPath(); ctx.arc(n.x,n.y,n.size,0,Math.PI*2); ctx.fill()
          ctx.globalAlpha=1
        })
        if(si===1) nodes.forEach((b,i)=>{
          if(i%2!==0)return; const a=s0[i]
          const avg=(a.alpha*b.alpha)*.4
          ctx.strokeStyle=`${col}${avg.toFixed(2)})`; ctx.lineWidth=.7
          ctx.setLineDash([4,5]); ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke()
          ctx.setLineDash([])
        })
      })
      for(let i=0;i<30;i++){
        const px=cx+Math.cos(tick.current*.25+i*1.9)*(R*1.6+i*2)
        const py=cy+Math.sin(tick.current*.35+i*2.3)*(R*.7+i*1.5)
        const a=.05+.1*Math.sin(tick.current*1.2+i)
        ctx.fillStyle=`${col}${a.toFixed(2)})`; ctx.beginPath(); ctx.arc(px,py,1.2,0,Math.PI*2); ctx.fill()
      }
      raf.current=requestAnimationFrame(draw)
    }
    draw()
    return ()=>{ cancelAnimationFrame(raf.current); window.removeEventListener('resize',resize) }
  },[dark])
  return <canvas ref={ref} style={{width:'100%',height:'100%',display:'block',borderRadius:24}}/>
}

function Counter({ to, label, c }) {
  const [val,setVal]=useState(0); const ref=useRef(null)
  useEffect(()=>{
    const obs=new IntersectionObserver(([e])=>{
      if(!e.isIntersecting)return; obs.disconnect()
      let v=0; const step=to/60
      const t=()=>{ v=Math.min(v+step,to); setVal(Math.floor(v)); if(v<to) requestAnimationFrame(t) }
      t()
    },{threshold:.5})
    if(ref.current) obs.observe(ref.current)
    return ()=>obs.disconnect()
  },[to])
  return (
    <div ref={ref} style={{textAlign:'center'}}>
      <div style={{fontFamily:"'DM Serif Display',serif",fontSize:38,fontWeight:400,color:c.sage,letterSpacing:'-.02em'}}>
        {val.toLocaleString()}{to>=100?'%':'+'}
      </div>
      <div style={{fontSize:12,color:c.ink3,marginTop:4,fontWeight:500,letterSpacing:'.02em'}}>{label}</div>
    </div>
  )
}

export default function Landing() {
  const nav = useNavigate()
  const [dark,setDark] = useState(()=>localStorage.getItem('cure_dark')==='1')
  const c = dark?D:L
  useEffect(()=>{ localStorage.setItem('cure_dark',dark?'1':'0'); document.body.style.background=c.bg },[dark,c.bg])
  const f = "'DM Sans',sans-serif"
  const FEATS=[
    {I:BrainSVG,t:'Symptom Intelligence',d:'Describe symptoms in plain language. The AI cross-references thousands of conditions, classifies severity, and returns structured guidance — not generic search results.'},
    {I:MicSVG,  t:'Voice in Hindi & English',d:'Speak naturally in either language. Understands mixed Hinglish, transcribes accurately using the browser Web Speech API, and responds in your preferred language.'},
    {I:CamSVG,  t:'Visual Health Assessment',d:'Photograph skin rashes, wounds, nail changes or eye conditions. The LLaMA 4 Vision model provides a structured assessment with severity rating and next steps.'},
    {I:PinSVG,  t:'Nearby Care Finder',d:'Locate hospitals, clinics, pharmacies, and diagnostic labs in your area. Filter by open status and distance in real time.'},
    {I:PillSVG, t:'Medicine Tracker',d:'Log prescriptions with dosage and schedule. Track daily adherence with visual progress, and get reminders — never miss a dose again.'},
    {I:ShieldSVG,t:'Severity Classification',d:'Every response carries a LOW / MOD / HIGH severity tag. High-risk patterns trigger an explicit recommendation to seek immediate medical attention.'},
  ]
  const HOW=[
    {n:'01',t:'Describe your concern',d:'Type or speak your symptoms. Include duration, location and intensity for the most accurate assessment.'},
    {n:'02',t:'AI analyses instantly',d:'LLaMA 3.3 70B via Groq processes your input and returns structured guidance with Indian medicine names and severity tagging.'},
    {n:'03',t:'Review and act',d:'Read the structured report, follow the recommended steps, check severity, and locate nearby care if the situation warrants it.'},
  ]
  const TECH=[
    ['LLaMA 3.3 70B','Chat & symptom analysis'],['LLaMA 4 Scout 17B','Image health analysis'],
    ['Groq Inference','Sub-second AI response'],['FastAPI + SQLite','Backend API & data layer'],
    ['React 18 + Vite','Frontend interface'],['Web Speech API','Browser-native voice recognition'],
  ]
  return(<>
    <style>{`${GFONTS}*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}body{font-family:${f};background:${c.bg};color:${c.ink}}::-webkit-scrollbar{width:4px}::-webkit-scrollbar-thumb{background:${c.border};border-radius:4px}@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}@keyframes float0{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}@keyframes float1{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}.hbtn{transition:all .15s ease;}.hbtn:hover{transform:translateY(-1px);filter:brightness(1.08)}.fc{transition:all .2s ease;cursor:default}.fc:hover{border-color:${c.sage}88!important;transform:translateY(-3px);box-shadow:0 16px 48px ${dark?'rgba(74,222,128,.07)':'rgba(43,95,69,.09)'}!important}`}</style>
    <div style={{minHeight:'100vh',background:c.bg,color:c.ink,fontFamily:f}}>

      {/* NAV */}
      <nav style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 40px',height:60,background:c.bg2,borderBottom:`1px solid ${c.border}`,position:'sticky',top:0,zIndex:100,backdropFilter:'blur(16px)'}}>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <div style={{width:32,height:32,background:c.sage,borderRadius:9,display:'flex',alignItems:'center',justifyContent:'center'}}><HrtSVG color="#fff"/></div>
          <span style={{fontFamily:"'DM Serif Display',serif",fontSize:17,color:c.ink,letterSpacing:'-.01em'}}>CureAI</span>
        </div>
        <div style={{display:'flex',gap:28,fontSize:13}}>
          {[['Features','#features'],['How it works','#how'],['Technology','#tech']].map(([l,h])=>(
            <a key={l} href={h} style={{color:c.ink3,textDecoration:'none',fontWeight:500,transition:'color .15s'}}
              onMouseOver={e=>e.target.style.color=c.sage} onMouseOut={e=>e.target.style.color=c.ink3}>{l}</a>
          ))}
        </div>
        <div style={{display:'flex',alignItems:'center',gap:8}}>
          <button className="hbtn" onClick={()=>setDark(d=>!d)} style={{padding:'6px 14px',borderRadius:8,fontSize:12,fontWeight:500,border:`1px solid ${c.border}`,background:'transparent',color:c.ink3,cursor:'pointer',fontFamily:f}}>{dark?'Light':'Dark'}</button>
          <button className="hbtn" onClick={()=>nav('/login')} style={{padding:'7px 18px',borderRadius:8,fontSize:13,fontWeight:500,border:`1px solid ${c.border}`,background:'transparent',color:c.ink2,cursor:'pointer',fontFamily:f}}>Sign in</button>
          <button className="hbtn" onClick={()=>nav('/signup')} style={{padding:'7px 18px',borderRadius:8,fontSize:13,fontWeight:600,border:'none',background:c.sage,color:'#fff',cursor:'pointer',fontFamily:f,boxShadow:`0 2px 12px ${c.sage}44`}}>Get started</button>
        </div>
      </nav>

      {/* HERO */}
      <section style={{display:'grid',gridTemplateColumns:'1fr 1fr',minHeight:'calc(100vh - 60px)',maxWidth:1200,margin:'0 auto',padding:'0 40px',alignItems:'center',gap:0}}>
        <div style={{paddingRight:64,animation:'fadeUp .5s ease'}}>
          <div style={{display:'inline-flex',alignItems:'center',gap:7,background:c.sagePale,color:c.sage,fontSize:11,fontWeight:600,padding:'5px 14px',borderRadius:20,marginBottom:28,letterSpacing:'.06em',textTransform:'uppercase',border:`1px solid ${c.sage}33`}}>
            <span style={{width:5,height:5,borderRadius:'50%',background:c.sage,display:'inline-block'}}/>AI-Powered Health Companion
          </div>
          <h1 style={{fontFamily:"'DM Serif Display',serif",fontSize:52,fontWeight:400,lineHeight:1.08,color:c.ink,letterSpacing:'-.03em',marginBottom:22}}>
            Intelligent health<br/>guidance,<br/><em style={{fontStyle:'italic',color:c.sage}}>available instantly.</em>
          </h1>
          <p style={{fontSize:16,color:c.ink3,lineHeight:1.78,maxWidth:440,marginBottom:36,fontWeight:300}}>
            Describe symptoms by chat or voice, receive structured AI guidance, analyse images of skin conditions, and locate nearby care — designed for Indian users.
          </p>
          <div style={{display:'flex',gap:12,marginBottom:44}}>
            <button className="hbtn" onClick={()=>nav('/signup')} style={{padding:'13px 28px',borderRadius:9,fontSize:15,fontWeight:600,border:'none',background:c.sage,color:'#fff',cursor:'pointer',fontFamily:f,boxShadow:`0 4px 20px ${c.sage}44`}}>Start for free</button>
            <button className="hbtn" onClick={()=>nav('/login')} style={{padding:'13px 28px',borderRadius:9,fontSize:15,fontWeight:500,border:`1px solid ${c.border}`,background:'transparent',color:c.ink2,cursor:'pointer',fontFamily:f}}>Sign in</button>
          </div>
          <div style={{display:'flex',gap:24}}>
            {['No credit card required','Hindi & English','Private & secure'].map(l=>(
              <div key={l} style={{display:'flex',alignItems:'center',gap:6,fontSize:12,color:c.ink3}}>
                <span style={{width:5,height:5,borderRadius:'50%',background:c.sage,display:'inline-block'}}/>{l}
              </div>
            ))}
          </div>
        </div>
        <div style={{height:520,position:'relative'}}>
          <div style={{position:'absolute',inset:0,borderRadius:24,background:dark?'radial-gradient(ellipse at 50% 50%,rgba(74,222,128,.04) 0%,transparent 70%)':'radial-gradient(ellipse at 50% 50%,rgba(43,95,69,.05) 0%,transparent 70%)'}}/>
          <MoleculeCanvas dark={dark}/>
          <div style={{position:'absolute',top:50,right:-10,background:c.bg2,border:`1px solid ${c.border}`,borderRadius:12,padding:'12px 16px',boxShadow:`0 8px 32px ${dark?'rgba(0,0,0,.4)':'rgba(26,23,20,.12)'}`,animation:'float0 4s ease-in-out infinite'}}>
            <div style={{fontSize:10,color:c.ink3,marginBottom:3,fontWeight:500,letterSpacing:'.03em',textTransform:'uppercase'}}>Severity detected</div>
            <div style={{fontSize:13,fontWeight:700,color:c.red}}>HIGH — Seek care promptly</div>
          </div>
          <div style={{position:'absolute',bottom:70,left:-10,background:c.bg2,border:`1px solid ${c.border}`,borderRadius:12,padding:'12px 16px',boxShadow:`0 8px 32px ${dark?'rgba(0,0,0,.4)':'rgba(26,23,20,.12)'}`,animation:'float1 5s 1s ease-in-out infinite'}}>
            <div style={{fontSize:10,color:c.ink3,marginBottom:3,fontWeight:500,letterSpacing:'.03em',textTransform:'uppercase'}}>Analysis complete</div>
            <div style={{fontSize:13,fontWeight:700,color:c.sage}}>Possible: Contact Dermatitis</div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section style={{background:c.bg2,borderTop:`1px solid ${c.border}`,borderBottom:`1px solid ${c.border}`,padding:'52px 40px'}}>
        <div style={{maxWidth:900,margin:'0 auto',display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:32}}>
          {[[10000,'Users helped'],[98,'Accuracy rating'],[1,'Second response'],[5000,'Conditions covered']].map(([n,l])=><Counter key={l} to={n} label={l} c={c}/>)}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" style={{padding:'96px 40px',maxWidth:1200,margin:'0 auto'}}>
        <div style={{textAlign:'center',marginBottom:60}}>
          <div style={{display:'inline-block',fontSize:11,fontWeight:600,color:c.sage,letterSpacing:'.08em',textTransform:'uppercase',marginBottom:14,padding:'4px 14px',background:c.sagePale,borderRadius:20,border:`1px solid ${c.sage}33`}}>Capabilities</div>
          <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:40,fontWeight:400,color:c.ink,letterSpacing:'-.02em'}}>Everything you need<br/>to manage your health</h2>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:14}}>
          {FEATS.map(({I,t,d})=>(
            <div key={t} className="fc" style={{background:c.bg2,border:`1px solid ${c.border}`,borderRadius:14,padding:28}}>
              <div style={{width:42,height:42,borderRadius:10,background:c.sagePale,display:'flex',alignItems:'center',justifyContent:'center',marginBottom:16}}><I color={c.sage}/></div>
              <div style={{fontSize:14,fontWeight:600,color:c.ink,marginBottom:8,letterSpacing:'-.01em'}}>{t}</div>
              <p style={{fontSize:13,color:c.ink3,lineHeight:1.75,fontWeight:300}}>{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW */}
      <section id="how" style={{background:c.bg2,borderTop:`1px solid ${c.border}`,padding:'96px 40px'}}>
        <div style={{maxWidth:1100,margin:'0 auto'}}>
          <div style={{textAlign:'center',marginBottom:60}}>
            <div style={{display:'inline-block',fontSize:11,fontWeight:600,color:c.sage,letterSpacing:'.08em',textTransform:'uppercase',marginBottom:14,padding:'4px 14px',background:c.sagePale,borderRadius:20,border:`1px solid ${c.sage}33`}}>Process</div>
            <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:40,fontWeight:400,color:c.ink,letterSpacing:'-.02em'}}>How CureAI works</h2>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:40,position:'relative'}}>
            <div style={{position:'absolute',top:28,left:'16%',right:'16%',height:1,background:`linear-gradient(90deg,${c.sage},${c.sage}44,${c.sage})`}}/>
            {HOW.map(({n,t,d})=>(
              <div key={n} style={{textAlign:'center'}}>
                <div style={{width:56,height:56,borderRadius:'50%',background:c.sage,color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:"'DM Serif Display',serif",fontSize:17,margin:'0 auto 20px',position:'relative',zIndex:1,boxShadow:`0 4px 20px ${c.sage}44`}}>{n}</div>
                <div style={{fontSize:15,fontWeight:600,color:c.ink,marginBottom:10}}>{t}</div>
                <p style={{fontSize:13,color:c.ink3,lineHeight:1.75,fontWeight:300}}>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DEMO */}
      <section style={{padding:'96px 40px',maxWidth:1200,margin:'0 auto'}}>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:64,alignItems:'center'}}>
          <div>
            <div style={{display:'inline-block',fontSize:11,fontWeight:600,color:c.sage,letterSpacing:'.08em',textTransform:'uppercase',marginBottom:14,padding:'4px 14px',background:c.sagePale,borderRadius:20,border:`1px solid ${c.sage}33`}}>Live example</div>
            <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:36,fontWeight:400,color:c.ink,letterSpacing:'-.02em',marginBottom:16}}>Precise, structured<br/>health guidance</h2>
            <p style={{fontSize:13,color:c.ink3,lineHeight:1.75,fontWeight:300,marginBottom:24}}>
              CureAI returns structured reports — not generic search results. Every response includes severity classification, Indian brand medicine names, and a follow-up question to refine the assessment.
            </p>
            {[['Severity tagging','LOW / MOD / HIGH on every response'],['Indian brand names','Paracetamol (Crocin / Dolo 650)'],['Structured advice','Clear numbered steps you can act on'],['Doctor referral','Explicit flag when professional care is needed']].map(([k,v])=>(
              <div key={k} style={{display:'flex',gap:12,marginBottom:12,alignItems:'flex-start'}}>
                <span style={{width:20,height:20,borderRadius:6,background:c.sagePale,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,marginTop:1}}><ChkSVG color={c.sage}/></span>
                <div><span style={{fontSize:13,fontWeight:600,color:c.ink}}>{k}</span><span style={{fontSize:13,color:c.ink3}}> — {v}</span></div>
              </div>
            ))}
          </div>
          <div style={{background:c.bg2,border:`1px solid ${c.border}`,borderRadius:18,overflow:'hidden',boxShadow:`0 20px 60px ${dark?'rgba(0,0,0,.35)':'rgba(26,23,20,.1)'}`}}>
            <div style={{padding:'14px 18px',borderBottom:`1px solid ${c.border}`,display:'flex',alignItems:'center',gap:10,background:dark?'#0C0F0D':'#FAFAF8'}}>
              <div style={{width:32,height:32,borderRadius:9,background:c.sage,display:'flex',alignItems:'center',justifyContent:'center'}}><HrtSVG color="#fff" size={13}/></div>
              <div>
                <div style={{fontSize:13,fontWeight:600,color:c.ink}}>CureAI Health Assistant</div>
                <div style={{fontSize:11,color:c.sage,display:'flex',alignItems:'center',gap:4}}><span style={{width:5,height:5,borderRadius:'50%',background:c.sage,display:'inline-block'}}/>Online · LLaMA 3.3 70B</div>
              </div>
            </div>
            <div style={{padding:18,display:'flex',flexDirection:'column',gap:12}}>
              <div style={{alignSelf:'flex-end',maxWidth:'78%',background:c.sage,color:'#fff',borderRadius:'12px 3px 12px 12px',padding:'10px 14px',fontSize:13,lineHeight:1.65}}>
                I have had fever for 2 days with headache and body ache. No cough.
              </div>
              <div style={{maxWidth:'92%',background:c.bg,border:`1px solid ${c.border}`,borderRadius:'3px 12px 12px 12px',padding:'11px 14px',fontSize:13,lineHeight:1.8,color:c.ink2}}>
                This presentation is consistent with viral fever.<br/><br/>
                <strong style={{color:c.ink}}>1.</strong> Paracetamol (Crocin 500mg) every 6 hours with food<br/>
                <strong style={{color:c.ink}}>2.</strong> ORS sachets — maintain hydration<br/>
                <strong style={{color:c.ink}}>3.</strong> Complete bed rest for 48 hours<br/><br/>
                Monitor for rash or bleeding gums — these may indicate dengue.
              </div>
              <div style={{display:'inline-flex',alignItems:'center',gap:6,fontSize:11,fontWeight:600,padding:'4px 10px',borderRadius:20,background:c.goldPale,color:c.gold,border:`1px solid ${c.gold}33`}}>
                <span style={{width:5,height:5,borderRadius:'50%',background:c.gold,display:'inline-block'}}/>MOD — Monitor closely, see doctor if worsening
              </div>
              <div style={{background:dark?'#0C0F0D':'#FAFAF8',border:`1px solid ${c.border}`,borderRadius:10,padding:'10px 14px',fontSize:12,color:c.ink3}}>
                Have you had any recent travel to a malaria-prone region in the last 14 days?
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TECH */}
      <section id="tech" style={{background:c.bg2,borderTop:`1px solid ${c.border}`,padding:'80px 40px'}}>
        <div style={{maxWidth:1100,margin:'0 auto'}}>
          <div style={{textAlign:'center',marginBottom:48}}>
            <div style={{display:'inline-block',fontSize:11,fontWeight:600,color:c.sage,letterSpacing:'.08em',textTransform:'uppercase',marginBottom:14,padding:'4px 14px',background:c.sagePale,borderRadius:20,border:`1px solid ${c.sage}33`}}>Technology</div>
            <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:36,fontWeight:400,color:c.ink,letterSpacing:'-.02em'}}>Built on production-grade infrastructure</h2>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12}}>
            {TECH.map(([name,desc])=>(
              <div key={name} style={{background:c.bg,border:`1px solid ${c.border}`,borderRadius:12,padding:'16px 18px',display:'flex',alignItems:'center',gap:14}}>
                <div style={{width:8,height:8,borderRadius:'50%',background:c.sage,flexShrink:0}}/>
                <div>
                  <div style={{fontSize:13,fontWeight:600,color:c.ink,fontFamily:"'JetBrains Mono',monospace"}}>{name}</div>
                  <div style={{fontSize:11,color:c.ink3,marginTop:2}}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DISCLAIMER */}
      <section style={{padding:'32px 40px',maxWidth:1000,margin:'0 auto'}}>
        <div style={{padding:'14px 20px',background:c.bg2,border:`1px solid ${c.border}`,borderRadius:10,fontSize:12,color:c.ink3,lineHeight:1.7,textAlign:'center'}}>
          <strong style={{color:c.ink}}>Medical disclaimer.</strong> CureAI provides general health information for educational purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider.
        </div>
      </section>

      {/* CTA */}
      <section style={{padding:'0 40px 80px'}}>
        <div style={{maxWidth:1120,margin:'0 auto',background:dark?'linear-gradient(135deg,#0A1F10 0%,#0E2318 100%)':'linear-gradient(135deg,#1E4433 0%,#2B5F45 100%)',borderRadius:20,padding:'60px 64px',display:'flex',alignItems:'center',justifyContent:'space-between',boxShadow:`0 20px 60px ${c.sage}33`}}>
          <div>
            <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:36,fontWeight:400,color:'#fff',lineHeight:1.2,marginBottom:10}}>Start monitoring your<br/><em style={{fontStyle:'italic',color:'rgba(255,255,255,.55)'}}>health today.</em></h2>
            <p style={{fontSize:14,color:'rgba(255,255,255,.45)',fontWeight:300}}>Free forever. Works in Hindi and English. No credit card required.</p>
          </div>
          <button className="hbtn" onClick={()=>nav('/signup')} style={{padding:'14px 32px',borderRadius:10,fontSize:15,fontWeight:600,background:'#fff',color:'#1E4433',border:'none',cursor:'pointer',fontFamily:f,whiteSpace:'nowrap',flexShrink:0,boxShadow:'0 4px 20px rgba(0,0,0,.2)'}}>
            Create free account
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{borderTop:`1px solid ${c.border}`,padding:'28px 40px',display:'flex',justifyContent:'space-between',alignItems:'center',background:c.bg2}}>
        <div style={{display:'flex',alignItems:'center',gap:9}}>
          <div style={{width:24,height:24,background:c.sage,borderRadius:6,display:'flex',alignItems:'center',justifyContent:'center'}}><HrtSVG color="#fff" size={11}/></div>
          <span style={{fontFamily:"'DM Serif Display',serif",fontSize:14,color:c.ink}}>CureAI</span>
        </div>
        <div style={{fontSize:12,color:c.ink3}}>AI health guidance for India · LLaMA 3.3 70B via Groq · Not a medical service</div>
        <div style={{fontSize:12,color:c.ink4}}>v2.0</div>
      </footer>
    </div>
  </>)
}

const HrtSVG  = ({color='currentColor',size=15})=><svg width={size} height={size} viewBox="0 0 15 15" fill={color}><path d="M7.5 13S1.5 9.5 1.5 5.5C1.5 3.01 3.26 1.5 5 1.5c1 0 2.1.6 2.5 1.5.4-.9 1.5-1.5 2.5-1.5 1.74 0 3.5 1.51 3.5 4C13.5 9.5 7.5 13 7.5 13Z"/></svg>
const BrainSVG = ({color})=><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 2C6.24 2 4 4.24 4 7c0 1.1.36 2.12.96 2.96L4 13h3l.5 1h3l.5-1h3l-.96-3.04A5 5 0 0 0 14 7c0-2.76-2.24-5-5-5Z" stroke={color} strokeWidth="1.3"/><path d="M6.5 7.5h5M9 5v5" stroke={color} strokeWidth="1.2" strokeLinecap="round"/></svg>
const MicSVG  = ({color})=><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="6" y="1.5" width="6" height="9" rx="3" stroke={color} strokeWidth="1.3"/><path d="M3 9c0 3.31 2.69 6 6 6s6-2.69 6-6M9 15v2" stroke={color} strokeWidth="1.3" strokeLinecap="round"/></svg>
const CamSVG  = ({color})=><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M2 5.5C2 4.67 2.67 4 3.5 4H5l1.5-2h5L13 4h1.5c.83 0 1.5.67 1.5 1.5v8c0 .83-.67 1.5-1.5 1.5h-11C2.67 15 2 14.33 2 13.5v-8Z" stroke={color} strokeWidth="1.3"/><circle cx="9" cy="9.5" r="2.5" stroke={color} strokeWidth="1.3"/></svg>
const PinSVG  = ({color})=><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 1.5C6.24 1.5 4 3.74 4 6.5c0 4.5 5 10 5 10s5-5.5 5-10c0-2.76-2.24-5-5-5Z" stroke={color} strokeWidth="1.3"/><circle cx="9" cy="6.5" r="2" stroke={color} strokeWidth="1.2"/></svg>
const PillSVG = ({color})=><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="2" y="7" width="14" height="4" rx="2" stroke={color} strokeWidth="1.3"/><path d="M9 7v4" stroke={color} strokeWidth="1.2" strokeLinecap="round"/></svg>
const ShieldSVG=({color})=><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 1.5l6 2.5v5c0 3.5-2.5 6.5-6 7.5-3.5-1-6-4-6-7.5v-5l6-2.5Z" stroke={color} strokeWidth="1.3"/><path d="M6.5 9l1.5 1.5 3-3" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
const ChkSVG  = ({color})=><svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="m2 5 2.5 2.5 3.5-4" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
