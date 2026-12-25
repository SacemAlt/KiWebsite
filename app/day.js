import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight} from 'lucide-react'

const START=7,END=20
// One example day, told twice. Each task keeps its place in the list and changes its size: [from, to, label], first without AI, then with it.
const tasks=[
  [[7,8.5,'E-Mails beantworten'],[7,7.75,'Fertige Antworten prüfen']],
  [[12,13,'Verpasste Anrufe zurückrufen'],[12,12.75,'Anrufnotizen durchgehen']],
  [[16,17.5,'Rechnungen abtippen'],[16,16.75,'Rechnungen freigeben']],
  [[17.5,20,'Angebote schreiben'],[16.75,17.5,'Angebote prüfen und senden']]
]
const fixed=[[8.5,12,'Beim Kunden'],[13,16,'Beim Kunden']]
const free=[[7.75,8.5,'Kaffee mit dem Team'],[17.5,20,'Feierabend']]
const at=([from,to])=>({'--from':from-START,'--long':to-from})

export default function Day(){
  const day=useRef(null),timer=useRef(0)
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
      timer.current=setTimeout(()=>{setStage('');setAi(true)},3600)
    },{threshold:.45})
    io.observe(day.current)
    return ()=>{io.disconnect();clearTimeout(timer.current)}
  },[])
  const pick=value=>{clearTimeout(timer.current);setStage('');setAi(value)}
  return <section id="arbeitstag" className="block"><div className="wrap">
    <div className="dy-head">
      <h2>So kann Ihr Tag mit KI aussehen.</h2>
      <p>Derselbe Betrieb, dieselben Aufgaben. Nur dass die KI Ihnen die Vorarbeit abnimmt.</p>
    </div>
    <div className={'dy-card'+(ai?' dy-ai':'')+(stage?' dy-'+stage:'')}>
      <div className="dy-side">
        <div className="dy-switch" role="group" aria-label="Arbeitstag vergleichen">
          <button aria-pressed={!ai} onClick={()=>pick(false)}>Ohne KI</button>
          <button aria-pressed={ai} onClick={()=>pick(true)}>Mit KI</button>
        </div>
        <div className="dy-says">
          <div aria-hidden={ai}><h3><span>20 Uhr.</span> Sie schreiben noch Angebote.</h3><p>Tagsüber waren Sie beim Kunden. Anrufe, E-Mails und Rechnungen sind liegen geblieben.</p></div>
          <div aria-hidden={!ai}><h3><span>17:30 Uhr.</span> Feierabend.</h3><p>Anrufe, E-Mails, Rechnungen und Angebote hat die KI vorbereitet. Sie haben nur noch geprüft und freigegeben.</p></div>
        </div>
        <a className="btn" href="#kontakt">Erstgespräch anfragen<ArrowUpRight/></a>
      </div>
      <div className="dy-plan" ref={day} aria-hidden="true">
        {Array.from({length:END-START+1},(_,i)=><span key={i} className={'dy-hour'+(i%2?' dy-odd':'')} style={{'--from':i}}>{START+i}:00</span>)}
        <div className="dy-blocks">
          {free.map(block=><div key={block[2]} className="dy-free" style={at(block)}><b>{block[2]}</b></div>)}
          {fixed.map((block,i)=><div key={i} className="dy-fixed" style={at(block)}><b>{block[2]}</b></div>)}
          {tasks.map((pair,i)=><div key={i} className="dy-task" style={{...at(pair[ai?1:0]),'--i':i}}><b>{pair[0][2]}</b><b>{pair[1][2]}</b></div>)}
        </div>
      </div>
    </div>
    <p className="dy-note">Beispiel für einen Tag im Handwerksbetrieb.</p>
  </div></section>
}
