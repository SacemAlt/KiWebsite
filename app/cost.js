import {Fragment,memo,useEffect,useRef,useState} from 'react'
import {ArrowUpRight} from 'lucide-react'

// The amount and the calendar share one calculation: hours a week x weeks = working days x hours a day.
const WEEKS=44,DAY=8,MOST=40
const names=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember']
// Every weekday of a year. The year itself is not shown, a fixed one keeps server and browser in step.
const months=[]
let total=0
names.forEach((name,month)=>{
  const days=[]
  for(let date=1;;date++){
    const day=new Date(Date.UTC(2027,month,date))
    if(day.getUTCMonth()!==month)break
    if(day.getUTCDay()%6)days.push({date,column:day.getUTCDay(),index:total++})
  }
  months.push({name,days})
})
const all=months.flatMap(({name,days})=>days.map(({date})=>(date<11?'Anfang ':date<21?'Mitte ':'Ende ')+name))

// True once the element is in view. Without JavaScript, or without motion, everything is in its final state from the start.
function useLive(ref,threshold){
  const [live,setLive]=useState(true)
  useEffect(()=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches||ref.current.getBoundingClientRect().top<innerHeight)return
    setLive(false)
    const io=new IntersectionObserver(([{isIntersecting}])=>{if(isIntersecting){io.disconnect();setLive(true)}},{threshold,rootMargin:'0px 0px -10%'})
    io.observe(ref.current)
    return ()=>io.disconnect()
  },[ref,threshold])
  return live
}

// Every digit is a strip from 0 to 9 that rolls to its place and takes the width of the digit it shows (in em, DM Sans).
const wide=[.62,.258,.506,.525,.551,.544,.56,.465,.546,.56]
function Amount({value,live}){
  const digits=String(value).padStart(6,'0').split('').map(Number),first=6-String(value).length
  return <output><span className="yr-read">{value.toLocaleString('de-DE')} €</span><span className="yr-count" aria-hidden="true">
    {digits.map((digit,i)=><Fragment key={i}>
      {i===3&&<span className={'yr-dot'+(first>2?' yr-off':'')} style={{'--i':i,'--w':first>2?0:.145}}>.</span>}
      <span style={{'--i':i,'--w':i<first?0:wide[live?digit:0]}} className={i<first?'yr-off':''}>
        <span style={{transform:'translateY('+(live?digit*-10:0)+'%)'}}>{[0,1,2,3,4,5,6,7,8,9].map(n=><b key={n}>{n}</b>)}</span>
      </span>
    </Fragment>)}<span className="yr-euro">€</span>
  </span></output>
}

// The days change one after another, starting where the last change ended.
const Year=memo(function Year({filled}){
  const last=useRef(0),from=last.current
  useEffect(()=>{last.current=filled},[filled])
  const pace=Math.min(24,900/Math.max(1,Math.abs(filled-from)))
  const wait=index=>index>=Math.min(from,filled)&&index<Math.max(from,filled)?Math.round((filled>from?index-from:from-1-index)*pace):0
  return <div className="yr-months" aria-hidden="true">{months.map(({name,days},i)=><div key={name} style={{'--i':i}} className={days[0].index<filled?'yr-on':''}>
    <small>{name.slice(0,3)}</small>
    <div>{days.map(({date,column,index})=><i key={date} className={index<filled?index===filled-1?'yr-on yr-last':'yr-on':''} style={{'--wait':wait(index)+'ms',gridColumn:date<4?column:undefined}}/>)}</div>
  </div>)}</div>
})

export default function Cost(){
  const sum=useRef(null),year=useRef(null),sent=useRef('')
  const [hours,setHours]=useState(6),[wage,setWage]=useState(45),[touched,touch]=useState(false)
  const counting=useLive(sum,1),filling=useLive(year,.3)
  // The sliders glide without steps, the values stay whole.
  const time=Math.round(hours),pay=Math.round(wage)
  const days=time*WEEKS/DAY,filled=Math.round(days),when='Bis '+all[filled-1]
  // Takes the visitor's own number along to the form. An untouched example is not their number.
  const ask=()=>{
    const field=document.querySelector('#kontakt [name=aufgabe]')
    if(!field||!touched)return
    const text='Bei uns gehen etwa '+(time===1?'eine Stunde':time+' Stunden')+' pro Woche für Arbeit von Hand drauf.'
    const other=(sent.current?field.value.replace(sent.current,''):field.value).trim()
    field.value=[other,text].filter(Boolean).join('\n\n').slice(0,1000)
    sent.current=text
  }
  const slider=(label,value,set,min,max,unit)=>{
    const change=next=>{touch(true);set(Math.min(max,Math.max(min,next)))}
    const key=event=>{
      const way={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[event.key]
      if(way){event.preventDefault();change(Math.round(value)+way)}
    }
    return <label className="yr-set"><span>{label}</span><b>{Math.round(value)}{unit}</b>
      <input type="range" min={min} max={max} step="any" value={value} aria-valuetext={Math.round(value)+unit} style={{'--at':(value-min)/(max-min)}} onChange={event=>change(+event.target.value)} onKeyDown={key}/></label>
  }
  return <section id="kosten" className="block"><div className="wrap">
    <div className="yr-head">
      <h2>Was kostet Sie die Arbeit von Hand?</h2>
      <p>Telefonate, E-Mails, Angebote, Rechnungen: Einzeln sind es nur ein paar Minuten. Übers Jahr kommt viel zusammen.</p>
    </div>
    <div className={'yr-panel'+(touched?' yr-quick':'')}>
      <div className={'yr-sum'+(counting?'':' yr-wait')} ref={sum}><Amount value={time*WEEKS*pay} live={counting}/><p>im Jahr für Arbeit, die sich ständig wiederholt</p></div>
      <div className="yr-sets">
        {slider('Stunden pro Woche im Team',hours,setHours,1,MOST,'\u00a0Std.')}
        {slider('Kosten pro Arbeitsstunde',wage,setWage,20,90,'\u00a0€')}
      </div>
      <div className={'yr-year'+(filling?'':' yr-wait')} ref={year}>
        <h3 className="yr-when"><span key={when}>{when}</span> arbeitet jemand nur dafür.</h3>
        <p>{days.toLocaleString('de-DE')} Arbeitstage mit je {DAY} Stunden</p>
        <Year filled={filling?filled:0}/>
      </div>
      <div className="yr-next">
        <p>Holen Sie sich diese Zeit zurück. Im kostenlosen Erstgespräch zeigen wir Ihnen, wo KI Sie entlasten kann.</p>
        <a className="btn" href="#kontakt" onClick={ask}>Erstgespräch anfragen<ArrowUpRight/></a>
      </div>
    </div>
    <p className="yr-note">45&nbsp;€ kostet eine Arbeitsstunde in Deutschland im Durchschnitt (Statistisches Bundesamt, 2025). Gerechnet mit {WEEKS} Arbeitswochen im Jahr, der Rest ist Urlaub, Feiertage und Krankheit.</p>
  </div></section>
}
