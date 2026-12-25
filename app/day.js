import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight,Check} from 'lucide-react'

const START=7,END=20
// One example day, told twice. Each task keeps its place in the list and changes its size: [from, to, label], first without AI, then with it.
// A task without a second label is gone with AI. Its work shows up as a line in the hours at the customer.
const tasks=[
  [[7,8.5,'E-Mails beantworten'],[7,7.75,'E-Mails freigeben']],
  [[12,13,'Verpasste Anrufe zurückrufen'],[12,12]],
  [[16,17.5,'Rechnungen abtippen'],[16,16.75,'Angebote freigeben']],
  [[17.5,20,'Angebote schreiben'],[16.75,16.75]]
]
// What the AI does meanwhile. The same work as in the ready-made workflows below.
const fixed=[
  [8.5,12,'Beim Kunden',['KI geht ans Telefon','KI trägt Termine ein','KI bereitet E-Mails vor']],
  [13,16,'Beim Kunden',['KI erfasst Rechnungen','KI schreibt Angebote vor']]
]
const free=[[7.75,8.5,'Kaffee mit dem Team'],[12,13,'Mittagspause'],[16.75,20,'Feierabend']]
const at=([from,to])=>({'--from':from-START,'--long':to-from})

export default function Day(){
  const day=useRef(null),timer=useRef(null)
  // Without JavaScript, or without motion, the better day is shown from the start.
  const [ai,setAi]=useState(true),[stage,setStage]=useState('')
  useEffect(()=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches||day.current.getBoundingClientRect().top<innerHeight)return
    setAi(false);setStage('wait')
    const io=new IntersectionObserver(([{isIntersecting}])=>{
      if(!isIntersecting)return
      io.disconnect()
      // The full day builds up, stays for a moment, then the AI takes over.
      setStage('run')
      // An empty animation as the clock: it stands still with the others while the day is out of view.
      timer.current=day.current.animate([],3600)
      timer.current.onfinish=()=>{setStage('');setAi(true)}
    },{threshold:.45})
    io.observe(day.current)
    return ()=>{io.disconnect();timer.current?.cancel()}
  },[])
  const pick=value=>{timer.current?.cancel();setStage('');setAi(value)}
  return <section id="arbeitstag" className="block"><div className="wrap">
    <div className="dy-head">
      <h2>So kann Ihr Tag mit KI aussehen.</h2>
      <p>Derselbe Betrieb, dieselben Aufgaben. Nur dass die KI Ihnen die Arbeit abnimmt.</p>
    </div>
    <div className={'dy-card'+(ai?' dy-ai':'')+(stage?' dy-'+stage:'')}>
      <div className="dy-side">
        <div className="dy-switch" role="group" aria-label="Arbeitstag vergleichen">
          <button aria-pressed={!ai} onClick={()=>pick(false)}>Ohne KI</button>
          <button aria-pressed={ai} onClick={()=>pick(true)}>Mit KI</button>
        </div>
        <div className="dy-says">
          <div aria-hidden={ai}><h3><span>20 Uhr.</span> Sie schreiben noch Angebote.</h3><p>Tagsüber waren Sie beim Kunden. Anrufe, E-Mails und Rechnungen sind liegen geblieben.</p></div>
          <div aria-hidden={!ai}><h3><span>16:45 Uhr.</span> Feierabend.</h3><p>Während Sie beim Kunden waren, hat die KI die Büroarbeit erledigt. Sie haben nur noch geprüft und freigegeben.</p></div>
        </div>
        <a className="btn" href="#kontakt">Erstgespräch anfragen<ArrowUpRight/></a>
      </div>
      <div className="dy-plan" ref={day} aria-hidden="true">
        {Array.from({length:END-START+1},(_,i)=><span key={i} className={'dy-hour'+(i%2?' dy-odd':'')} style={{'--from':i}}>{START+i}:00</span>)}
        <div className="dy-blocks">
          {free.map(block=><div key={block[2]} className="dy-free" style={at(block)}><b>{block[2]}</b></div>)}
          {fixed.map((block,i)=><div key={i} className="dy-fixed" style={at(block)}><b>{block[2]}</b><div className="dy-ki">{block[3].map((work,n)=><span key={work} style={{'--n':n}}><Check/>{work}</span>)}</div></div>)}
          {tasks.map((pair,i)=><div key={i} className={'dy-task'+(pair[1][2]?'':' dy-gone')} style={{...at(pair[ai?1:0]),'--i':i}}><b>{pair[0][2]}</b><b>{pair[1][2]}</b></div>)}
        </div>
      </div>
    </div>
    <p className="dy-note">Beispiel für einen Handwerksbetrieb, in dem Telefon, Termine, E-Mails, Rechnungen und Angebote mit KI automatisiert sind.</p>
  </div></section>
}
