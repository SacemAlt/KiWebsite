import {memo,useEffect,useRef,useState} from 'react'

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

const euro=value=>Math.round(value).toLocaleString('de-DE')
// The font has no digits of equal width. Places that count are all EVEN wide, so nothing wobbles, and once the amount stands
// each one glides to the width of its digit. Places that are not needed have no width.
const EVEN='.55em'
const PLACES=euro(WEEKS*MOST*90).length
const widths={0:.62,1:.27,2:.506,3:.525,4:.551,5:.544,6:.56,7:.465,8:.546,9:.56,'.':.145}
const places=value=>[...euro(value).padStart(PLACES)].map(sign=>({sign,width:(widths[sign]??0)+'em',opacity:sign===' '?0:1}))
// The amount counts as one number.
function Amount({value,live}){
  const number=useRef(null),run=useRef(null),[first]=useState(()=>places(value))
  useEffect(()=>{
    const count=run.current??={amount:value,speed:0,frame:0,moving:new Set()}
    const show=rest=>{
      if(rest)count.moving.clear()
      places(count.amount).forEach(({sign,width,opacity},i)=>{
        const place=number.current.children[i]
        if(sign!==' '&&place.textContent!==sign){place.textContent=sign;if(!rest&&sign!=='.')count.moving.add(i)}
        const wide=opacity&&count.moving.has(i)?EVEN:width
        if(place.style.width!==wide)Object.assign(place.style,{width:wide,opacity})
      })
    }
    cancelAnimationFrame(count.frame);count.held=null
    // The slow first count ends as soon as someone moves a slider.
    if(count.goal!==undefined&&count.goal!==value)count.intro=false
    count.goal=value
    if(!live||matchMedia('(prefers-reduced-motion: reduce)').matches){
      Object.assign(count,{amount:live?value:0,speed:0,intro:!live});show(true);return
    }
    const pull=count.intro?4:10
    let last=performance.now()
    // A spring without overshoot. It keeps its speed when the target moves, so dragging a slider never restarts the count.
    const step=now=>{
      if(count.away){count.held=step;return}
      const time=Math.min(.05,Math.max(0,(now-last)/1000));last=now
      const off=count.amount-value,push=(count.speed+pull*off)*time,fade=Math.exp(-pull*time)
      count.amount=value+(off+push)*fade
      count.speed=(count.speed-pull*push)*fade
      // The spring only creeps over the last euros, this small extra step brings it home.
      const left=value-count.amount,extra=Math.max(300,value*.05)*time
      if(Math.abs(left)<=extra)Object.assign(count,{amount:value,speed:0,intro:false})
      else{count.amount+=Math.sign(left)*extra;count.frame=requestAnimationFrame(step)}
      show(count.amount===value)
    }
    count.frame=requestAnimationFrame(step)
  },[value,live])
  // Out of view the count stands still, back in view it goes on.
  useEffect(()=>{
    const count=run.current
    const io=new IntersectionObserver(([{isIntersecting}])=>{
      count.away=!isIntersecting
      if(isIntersecting&&count.held){count.frame=requestAnimationFrame(count.held);count.held=null}
    })
    io.observe(number.current)
    return ()=>{io.disconnect();cancelAnimationFrame(count.frame)}
  },[])
  return <output><span className="yr-read">{euro(value)} €</span><span className="yr-count" aria-hidden="true"><span ref={number}>{first.map(({sign,width,opacity},i)=><b key={i} style={{width,opacity}}>{sign.trim()}</b>)}</span><span className="yr-euro">€</span></span></output>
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
  useEffect(()=>{
    const field=document.querySelector('#kontakt [name=aufgabe]')
    if(!field||!touched)return
    const text='Bei uns gehen etwa '+(time===1?'eine Stunde':time+' Stunden')+' pro Woche für Arbeit von Hand drauf.'
    const other=(sent.current?field.value.replace(sent.current,''):field.value).trim()
    field.value=[other,text].filter(Boolean).join('\n\n').slice(0,1000)
    sent.current=text
  },[time,touched])
  const slider=(label,value,set,min,max,unit)=>{
    const change=next=>{touch(true);set(Math.min(max,Math.max(min,next)))}
    const key=event=>{
      const way={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[event.key]
      if(way){event.preventDefault();change(Math.round(value)+way)}
    }
    return <label className="yr-set"><span>{label}</span><b>{Math.round(value)}{unit}</b>
      <input type="range" min={min} max={max} step="any" value={value} aria-valuetext={Math.round(value)+unit} style={{'--at':(value-min)/(max-min)}} onChange={event=>change(+event.target.value)} onKeyDown={key}/></label>
  }
  return <section id="kosten" className="block" aria-label="Was Arbeit von Hand im Jahr kostet"><div className="wrap">
    <div className={'yr-panel'+(touched?' yr-quick':'')}>
      <div className={'yr-sum'+(counting?'':' yr-wait')} ref={sum}><Amount value={time*WEEKS*pay} live={counting}/><p className="yr-what">im Jahr für Arbeit, die sich ständig wiederholt</p><p>Telefonate, E-Mails, Angebote, Rechnungen: Einzeln sind es nur ein paar Minuten. Übers Jahr kommt viel zusammen.</p></div>
      <div className="yr-sets">
        {slider('Stunden pro Woche im Team',hours,setHours,1,MOST,'\u00a0Std.')}
        {slider('Kosten pro Arbeitsstunde',wage,setWage,20,90,'\u00a0€')}
      </div>
      <div className={'yr-year'+(filling?'':' yr-wait')} ref={year}>
        <h3 className="yr-when"><span key={when}>{when}</span> arbeitet jemand nur dafür.</h3>
        <p>{days.toLocaleString('de-DE')} Arbeitstage mit je {DAY} Stunden</p>
        <Year filled={filling?filled:0}/>
      </div>
    </div>
    <p className="yr-note">45&nbsp;€ kostet eine Arbeitsstunde in Deutschland im Durchschnitt (Statistisches Bundesamt, 2025). Gerechnet mit {WEEKS} Arbeitswochen im Jahr, der Rest ist Urlaub, Feiertage und Krankheit.</p>
  </div></section>
}
