import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight,CalendarDays,Check,Lightbulb,Phone,Plus} from 'lucide-react'

// What the visitor picks, what it brings, and which workflow goes well with it.
const flows=[
  {name:'KI-Telefonassistent',Icon:Phone,gain:'Kein Anruf geht verloren',next:2},
  {name:'KI-E-Mail-Assistent',logo:'outlook',gain:'Antworten liegen bereit',next:3},
  {name:'KI-Terminassistent',Icon:CalendarDays,gain:'Termine ohne Hin und Her',next:0},
  {name:'KI-Angebotsassistent',logo:'excel',gain:'Schneller beim Kunden',next:4},
  {name:'KI-Rechnungserfassung',logo:'datev',gain:'Kein Abtippen mehr',next:3},
  {name:'KI-Wissensassistent',logo:'teams',gain:'Antworten fürs ganze Team',next:1},
  {name:'Eigene KI-Lösung',Icon:Lightbulb,gain:'Genau für Ihren Ablauf',next:5}
]
const OWN=flows.length-1,ROW=60,GAP=10,HEIGHT=flows.length*(ROW+GAP)-GAP,CORE=66,STEP=2600
const y=i=>i*(ROW+GAP)+ROW/2
const curve=(x1,y1,x2,y2)=>{const m=(x1+x2)/2;return `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`}

export default function Packages(){
  const panel=useRef(null),wires=useRef(null),sent=useRef('')
  const [chosen,choose]=useState([]),[touched,touch]=useState(false),[hint,setHint]=useState(-1),[width,setWidth]=useState(440)
  useEffect(()=>{
    const size=new ResizeObserver(([entry])=>entry.contentRect.width&&setWidth(Math.round(entry.contentRect.width)))
    size.observe(wires.current)
    return ()=>size.disconnect()
  },[])
  // Until the first click, the panel presents one workflow after another by itself.
  useEffect(()=>{
    if(touched||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    let timer
    const io=new IntersectionObserver(([entry])=>{
      clearInterval(timer)
      if(!entry.isIntersecting)return setHint(-1)
      setHint(0)
      timer=setInterval(()=>setHint(i=>(i+1)%flows.length),STEP)
    },{threshold:.35})
    io.observe(panel.current)
    return ()=>{clearInterval(timer);io.disconnect();setHint(-1)}
  },[touched])
  const toggle=i=>{touch(true);choose(list=>list.includes(i)?list.filter(item=>item!==i):[...list,i])}
  const idea=[...chosen].reverse().map(i=>flows[i].next).find(i=>!chosen.includes(i))
  // Hands the selection to the contact form and leaves the visitor's own words there untouched.
  const ask=()=>{
    const field=document.querySelector('#kontakt [name=aufgabe]')
    if(!field)return
    const text=chosen.length?'Ich interessiere mich für: '+[...chosen].sort().map(i=>flows[i].name).join(', ')+'.':''
    const other=(sent.current?field.value.replace(sent.current,''):field.value).trim()
    field.value=[text,other].filter(Boolean).join('\n\n').slice(0,1000)
    sent.current=text
  }
  const state=i=>chosen.includes(i)?'on':hint===i?'pk-now':''
  return <section id="pakete" className="block"><div className="wrap">
    <div className="pk-head">
      <h2>Was soll die KI für Sie übernehmen?</h2>
      <p>KI-Workflows, die wir in Ihren Programmen einrichten. Wählen Sie einen oder gleich mehrere.</p>
    </div>
    <div className="pk-panel" ref={panel}>
      <div className="pk-map">
        <div className="pk-list">{flows.map(({name,logo,Icon,gain},i)=><button key={name} className={state(i)} aria-pressed={chosen.includes(i)} onClick={()=>toggle(i)}>
          <i>{logo?<img src={'/logos/'+logo+'.svg'} alt=""/>:<Icon/>}</i>
          <span>{name}<small>{gain}</small></span>
          <u>{chosen.includes(i)?<Check/>:<Plus/>}</u>
        </button>)}</div>
        <div className="pk-wires" ref={wires} aria-hidden="true">
          <svg width={width} height={HEIGHT} viewBox={`0 0 ${width} ${HEIGHT}`}>{flows.map((_,i)=>{
            const c=HEIGHT/2+(i-OWN/2)*12,left=curve(0,y(i),width/2-CORE,c),right=curve(width/2+CORE,c,width,y(i))
            return <g key={i} className={state(i)}>
              <path d={left}/><path d={right}/>
              <path className="run" pathLength="100" d={left}/><path className="run out" pathLength="100" d={right}/>
            </g>
          })}</svg>
          <div className={'pk-core'+(chosen.length||hint>=0?' live':'')}>KI</div>
        </div>
        <ul className="pk-gains" aria-hidden="true">{flows.map(({name,gain},i)=><li key={name} className={state(i)}><Check/>{gain}</li>)}</ul>
      </div>
      <div className="pk-foot">
        <p aria-live="polite">{chosen.length?<b>{chosen.length} ausgewählt</b>:'Unsicher, womit Sie anfangen sollen? Wir beraten Sie kostenlos.'}</p>
        {idea!==undefined&&<button key={idea} onClick={()=>toggle(idea)}>Passt gut dazu: <b>{flows[idea].name}</b><Plus/></button>}
        <a className="btn" href="#kontakt" onClick={ask}>{chosen.length?'Auswahl anfragen':'Erstgespräch anfragen'}<ArrowUpRight/></a>
      </div>
    </div>
  </div></section>
}
