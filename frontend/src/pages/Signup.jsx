import { useState } from 'react'
import api from '../utils/api'

const L={bg:'#F7F5F1',bg2:'#FFFFFF',border:'#E8E3D9',ink:'#1A1714',ink2:'#3D3830',ink3:'#8C857A',ink4:'#C0B8B0',sage:'#2B5F45',sagePale:'#EAF4EE',red:'#B82929',redPale:'#FBEAEA'}
const D={bg:'#0C0F0D',bg2:'#131A15',border:'#1E2B20',ink:'#EDF2EE',ink2:'#C4D0C6',ink3:'#6E8070',ink4:'#3A4A3C',sage:'#4ADE80',sagePale:'#0A1F10',red:'#F07070',redPale:'#1E0808'}
const GFONTS=`@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');`

export default function Signup() {
  const [form,setForm]=useState({name:'',email:'',password:''})
  const [err,setErr]=useState('')
  const [busy,setBusy]=useState(false)
  const [dark,setDark]=useState(()=>localStorage.getItem('cure_dark')==='1')
  const [show,setShow]=useState(false)
  const [hints,setHints]=useState({len:false,upper:false,num:false})
  const c=dark?D:L
  const f="'DM Sans',sans-serif"

  const checkPwd=(val)=>{
    setHints({len:val.length>=6,upper:/[A-Z]/.test(val),num:/[0-9]/.test(val)})
    setForm(p=>({...p,password:val}))
  }
  const allOk=hints.len&&hints.upper&&hints.num

  const submit=async e=>{
    e.preventDefault(); setErr('')
    if(!form.name.trim()||form.name.trim().length<2){setErr('Name must be at least 2 characters');return}
    if(!form.email.includes('@')){setErr('Please enter a valid email address');return}
    if(!allOk){setErr('Please fix the password requirements below');return}
    setBusy(true)
    try{
      const{data}=await api.post('/auth/signup',form)
      localStorage.setItem('cureai_user',JSON.stringify(data))
      window.location.href='/app'
    }catch(e){ setErr(e.response?.data?.detail||'Signup failed. Please try again.') }
    setBusy(false)
  }

  const inp={width:'100%',padding:'11px 14px',borderRadius:9,border:`1.5px solid ${c.border}`,fontSize:14,fontFamily:f,background:c.bg,color:c.ink,outline:'none',transition:'border-color .15s,box-shadow .15s',marginBottom:14}
  const Hint=({ok,text})=>(
    <div style={{display:'flex',alignItems:'center',gap:7,fontSize:12,color:ok?c.sage:c.ink4,marginBottom:4}}>
      <span style={{width:16,height:16,borderRadius:'50%',background:ok?c.sagePale:'transparent',border:`1px solid ${ok?c.sage:c.border}`,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
        {ok&&<ChkSVG color={c.sage}/>}
      </span>{text}
    </div>
  )

  return(<>
    <style>{`${GFONTS}*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}body{font-family:${f}}input:focus{border-color:${c.sage}!important;box-shadow:0 0 0 3px ${c.sage}22!important}@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}.hbtn{transition:all .15s}.hbtn:hover{filter:brightness(1.07);transform:translateY(-1px)}`}</style>
    <div style={{minHeight:'100vh',display:'grid',gridTemplateColumns:'420px 1fr',fontFamily:f,background:c.bg}}>

      {/* Left */}
      <div style={{background:dark?'#0A1F10':'#1E4433',padding:48,display:'flex',flexDirection:'column',justifyContent:'space-between',minHeight:'100vh'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
          <div onClick={()=>window.location.href='/'} style={{display:'flex',alignItems:'center',gap:9,cursor:'pointer'}}>
            <div style={{width:30,height:30,background:'rgba(255,255,255,.15)',borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center'}}><HrtSVG color="#fff"/></div>
            <span style={{fontFamily:"'DM Serif Display',serif",fontSize:16,color:'#fff',letterSpacing:'-.01em'}}>CureAI</span>
          </div>
          <button onClick={()=>setDark(d=>!d)} style={{padding:'5px 12px',borderRadius:7,fontSize:11,fontWeight:500,border:'1px solid rgba(255,255,255,.2)',background:'transparent',color:'rgba(255,255,255,.6)',cursor:'pointer',fontFamily:f}}>{dark?'Light':'Dark'}</button>
        </div>

        <div>
          <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:36,fontWeight:400,color:'#fff',lineHeight:1.2,marginBottom:16}}>
            Healthcare guidance,<br/><em style={{fontStyle:'italic',color:'rgba(255,255,255,.5)'}}>for everyone.</em>
          </h2>
          <div style={{display:'flex',flexDirection:'column',gap:10,marginTop:24}}>
            {['Free forever — no credit card required','Works in Hindi and English','Your data stays private and secure','No medical history required to start'].map(t=>(
              <div key={t} style={{display:'flex',alignItems:'center',gap:10,fontSize:13,color:'rgba(255,255,255,.55)',fontWeight:300}}>
                <span style={{width:5,height:5,borderRadius:'50%',background:'rgba(255,255,255,.4)',flexShrink:0}}/>
                {t}
              </div>
            ))}
          </div>
        </div>

        <div style={{background:'rgba(255,255,255,.06)',border:'1px solid rgba(255,255,255,.1)',borderRadius:14,padding:20}}>
          <div style={{display:'flex',flexDirection:'column',gap:8}}>
            {[['LLaMA 3.3 70B','Symptom analysis'],['LLaMA 4 Vision','Image assessment'],['Web Speech API','Voice recognition']].map(([k,v])=>(
              <div key={k} style={{display:'flex',justifyContent:'space-between',fontSize:12}}>
                <span style={{color:'rgba(255,255,255,.35)',fontFamily:"'JetBrains Mono',monospace"}}>{k}</span>
                <span style={{color:'rgba(255,255,255,.4)'}}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right */}
      <div style={{display:'flex',alignItems:'center',justifyContent:'center',background:c.bg2,padding:48,overflowY:'auto'}}>
        <div style={{width:'100%',maxWidth:400,animation:'fadeIn .4s ease'}}>
          <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:28,fontWeight:400,color:c.ink,marginBottom:6,letterSpacing:'-.02em'}}>Create your account</h2>
          <p style={{fontSize:14,color:c.ink3,marginBottom:32,fontWeight:300}}>Start getting health guidance in seconds</p>

          {err&&(
            <div style={{background:c.redPale,border:`1px solid ${c.red}44`,borderRadius:9,padding:'11px 14px',fontSize:13,color:c.red,marginBottom:18,display:'flex',alignItems:'center',gap:8}}>
              <WarnSVG color={c.red}/> {err}
            </div>
          )}

          <form onSubmit={submit}>
            <label style={{fontSize:12,fontWeight:500,color:c.ink3,display:'block',marginBottom:6,letterSpacing:'.01em'}}>FULL NAME</label>
            <input type="text" style={inp} value={form.name} placeholder="Aarav Sharma"
              onChange={e=>{setForm({...form,name:e.target.value});setErr('')}}/>

            <label style={{fontSize:12,fontWeight:500,color:c.ink3,display:'block',marginBottom:6,letterSpacing:'.01em'}}>EMAIL ADDRESS</label>
            <input type="email" style={inp} value={form.email} placeholder="you@example.com"
              onChange={e=>{setForm({...form,email:e.target.value});setErr('')}}/>

            <label style={{fontSize:12,fontWeight:500,color:c.ink3,display:'block',marginBottom:6,letterSpacing:'.01em'}}>PASSWORD</label>
            <div style={{position:'relative',marginBottom:10}}>
              <input type={show?'text':'password'} style={{...inp,marginBottom:0,paddingRight:44}} value={form.password} placeholder="Create a strong password"
                onChange={e=>checkPwd(e.target.value)}/>
              <button type="button" onClick={()=>setShow(s=>!s)} style={{position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',color:c.ink3,fontSize:12,fontFamily:f,padding:'2px 4px'}}>{show?'Hide':'Show'}</button>
            </div>

            <div style={{background:c.bg,border:`1px solid ${c.border}`,borderRadius:9,padding:'12px 14px',marginBottom:22}}>
              <div style={{fontSize:10,fontWeight:600,color:c.ink3,marginBottom:8,textTransform:'uppercase',letterSpacing:'.06em'}}>Password requirements</div>
              <Hint ok={hints.len}   text="At least 6 characters"/>
              <Hint ok={hints.upper} text="At least one uppercase letter (A-Z)"/>
              <Hint ok={hints.num}   text="At least one number (0-9)"/>
            </div>

            <button type="submit" disabled={busy||!allOk} className="hbtn" style={{width:'100%',padding:13,borderRadius:10,border:'none',background:allOk?c.sage:c.border,color:'#fff',fontSize:14,fontWeight:600,cursor:busy||!allOk?'not-allowed':'pointer',fontFamily:f,transition:'all .2s',boxShadow:allOk?`0 2px 12px ${c.sage}44`:'none'}}>
              {busy?'Creating account…':'Create free account'}
            </button>
          </form>

          <p style={{textAlign:'center',fontSize:13,color:c.ink3,marginTop:20}}>
            Already have an account?{' '}
            <span style={{color:c.sage,fontWeight:500,cursor:'pointer'}} onClick={()=>window.location.href='/login'}>Sign in</span>
          </p>
          <p style={{textAlign:'center',fontSize:13,marginTop:8}}>
            <span style={{color:c.ink3,cursor:'pointer'}} onClick={()=>window.location.href='/'}>← Back to home</span>
          </p>
        </div>
      </div>
    </div>
  </>)
}
const HrtSVG=({color='currentColor',size=15})=><svg width={size} height={size} viewBox="0 0 15 15" fill={color}><path d="M7.5 13S1.5 9.5 1.5 5.5C1.5 3.01 3.26 1.5 5 1.5c1 0 2.1.6 2.5 1.5.4-.9 1.5-1.5 2.5-1.5 1.74 0 3.5 1.51 3.5 4C13.5 9.5 7.5 13 7.5 13Z"/></svg>
const WarnSVG=({color})=><svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{flexShrink:0}}><path d="M7 1.5L1 12.5h12L7 1.5Z" stroke={color} strokeWidth="1.3" strokeLinejoin="round"/><path d="M7 6v3M7 10.5v.5" stroke={color} strokeWidth="1.3" strokeLinecap="round"/></svg>
const ChkSVG=({color})=><svg width="8" height="8" viewBox="0 0 8 8" fill="none"><path d="m1.5 4 2 2 3-3.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
