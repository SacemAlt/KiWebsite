import {useEffect,useRef,useState} from 'react'
import {Check,FileText} from 'lucide-react'

function Saving(){
  return <div className="view saving">
    <b>Beispiel: Angebote schreiben</b>
    {[['Heute',6],['Mit KI',1]].map(([when,hours])=><div key={when}><span>{when}</span><span>{hours} Std. pro Woche</span><i style={{'--share':hours/6}}/></div>)}
  </div>
}
const reminder=[['Rechnung nicht bezahlt','1.480 €, seit 14 Tagen fällig','datev'],['Erinnerung geht automatisch raus','Per E-Mail, mit Rechnung im Anhang','outlook'],['Geld ist eingegangen','Niemand musste nachfassen']]
function Reminder(){
  return <ol className="view reminder">
    {reminder.map(([what,detail,logo])=><li key={what}><i>{logo?<img src={'/logos/'+logo+'.svg'} alt=""/>:<Check/>}</i><span>{what}<small>{detail}</small></span></li>)}
  </ol>
}
function Chat(){
  return <div className="view chat">
    <p>Wann läuft der Vertrag mit Firma Berger aus?</p>
    <p>Am 31. März. Kündigen können Sie noch bis Ende Dezember.<span><FileText/>Vertrag_Berger.pdf, Seite 4</span></p>
  </div>
}

const offers=[
  ['KI-Beratung',<>In einer <strong>Potenzialanalyse</strong> prüfen wir, welche Ihrer <strong>Geschäftsprozesse</strong> sich mit KI automatisieren lassen. Sie wissen vorab, was es kostet und was es Ihnen bringt.</>,Saving],
  ['Prozessautomatisierung',<><strong>Workflows</strong> und <strong>KI-Agenten</strong> erledigen wiederkehrende Aufgaben selbstständig. Ihre Programme tauschen Daten über <strong>Schnittstellen (APIs)</strong> aus, niemand tippt mehr etwas ab.</>,Reminder],
  ['KI-Wissensassistent',<>Ein <strong>KI-Chatbot</strong>, der Ihr Firmenwissen kennt. Dank <strong>RAG (Retrieval-Augmented Generation)</strong> sucht er zuerst in Ihren Dokumenten und nennt zu jeder Antwort die Quelle.</>,Chat]
]

export default function Offer(){
  const list=useRef(null)
  // Without JavaScript the finished pictures are visible. With it they wait, then play.
  const [stage,set]=useState('')
  useEffect(()=>{
    set('armed')
    const io=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){set('run');io.disconnect()}},{rootMargin:'0px 0px -35%'})
    io.observe(list.current)
    return ()=>io.disconnect()
  },[])
  return <section id="leistungen" className="wrap block">
    <h2>Unsere Leistungen</h2>
    <div className={'offers '+stage} ref={list}>
      {offers.map(([title,text,View])=><article key={title}><h3>{title}</h3><p>{text}</p><View/></article>)}
    </div>
  </section>
}
