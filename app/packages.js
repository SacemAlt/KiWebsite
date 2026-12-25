import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight,Check,FileText,Phone,Plus} from 'lucide-react'

// Each picture shows the finished result, so the visitor sees what lands on the desk.
const Call=()=><div className="pk-view pk-call">
  <div className="pk-ring"><i><Phone/></i><span>KI spricht mit Frau Krüger</span><u>{[8,16,11,20,13,18,9].map((h,i)=><s key={i} style={{height:h,'--i':i}}/>)}</u></div>
  <div className="pk-paper"><small>Notiz für Sie</small><b>Heizung ausgefallen</b><span>Bittet heute um Rückruf</span></div>
</div>
const Reply=()=><div className="pk-view pk-mail">
  <div className="pk-paper"><img src="/logos/outlook.svg" alt=""/><b>Thomas Berger</b><span>Was kostet eine Wartung?</span></div>
  <div className="pk-paper"><small>Antwort liegt bereit</small><span>Guten Tag Herr Berger, eine Wartung kostet 180 €.</span><em>Senden</em></div>
</div>
const Week=()=><div className="pk-view pk-week"><div className="pk-paper">
  {['Mo','Di','Mi','Do','Fr'].map((day,i)=><div key={day}><small>{day}</small>{[[1,0,1],[0,1,1],[1,1,0],[1,0,1],[0,1,0]][i].map((busy,n)=>i===3&&n===1?<b key={n}>10 Uhr</b>:<i key={n} className={busy?'busy':''}/>)}</div>)}
</div><div className="pk-tag"><Check/>Termin für Frau Krüger</div></div>
const Quote=()=><div className="pk-view pk-quote"><div className="pk-paper">
  <b>Angebot</b><small>Malerarbeiten, 3 Büros</small>
  <p><span>120 m² streichen</span><span>1.440 €</span></p><p><span>Farbe und Material</span><span>380 €</span></p><p><b>Gesamt</b><b>1.820 €</b></p>
</div></div>
const Receipt=()=><div className="pk-view pk-bill">
  <div className="pk-slip"><small>Rechnung</small><i/><i/><i/><b>238,00 €</b></div>
  <ul>{['Holz Meier','238,00 €','12. März'].map((value,i)=><li key={value} style={{'--i':i}}><Check/>{value}</li>)}</ul>
</div>
const Answer=()=><div className="pk-view pk-chat">
  <div>Welchen Rabatt bekommt Firma Berger?</div>
  <div>5 Prozent ab 1.000 € Auftragswert.<span><FileText/>Preisliste.pdf, Seite 4</span></div>
</div>

const flows=[
  ['KI-Telefonassistent','Geht ans Telefon, wenn Sie gerade nicht können, und beantwortet einfache Fragen. Sie bekommen danach eine Notiz.','Sie oft unterwegs sind.',Call],
  ['KI-E-Mail-Assistent','Liest neue E-Mails und schreibt die passende Antwort vor. Verschickt wird sie erst, wenn Sie zustimmen.','Ihr Postfach immer voll ist.',Reply],
  ['KI-Terminassistent','Bietet Ihren Kunden freie Zeiten an, auch nach Feierabend. Der Termin steht danach in Ihrem Kalender.','Sie viele Termine haben.',Week],
  ['KI-Angebotsassistent','Macht aus einer Kundenanfrage ein fertiges Angebot mit Ihren Preisen. Sie prüfen es und schicken es ab.','Angebote oft liegen bleiben.',Quote],
  ['KI-Rechnungserfassung','Übernimmt Lieferant, Betrag und Datum aus jeder Rechnung. Ihre Buchhaltung bekommt alles vorbereitet.','Sie viele Belege abtippen.',Receipt],
  ['KI-Wissensassistent','Beantwortet Fragen Ihres Teams aus Ihren eigenen Unterlagen und zeigt, in welchem Dokument die Antwort steht.','Ihr Team oft nachfragt.',Answer],
  ['Eigene KI-Lösung','Ihre Aufgabe ist nicht dabei? Erzählen Sie uns, was Sie jede Woche Zeit kostet. Wir bauen den passenden Workflow für Ihren Betrieb.']
]

export default function Packages(){
  const grid=useRef(null),sent=useRef(''),[chosen,choose]=useState([])
  // Without JavaScript the finished pictures are visible. With it the result is added once, when it comes into view.
  useEffect(()=>{
    const cards=[...grid.current.querySelectorAll('.pk-card')]
    const io=new IntersectionObserver(entries=>entries.forEach(({isIntersecting,target})=>{if(isIntersecting){target.dataset.play='run';io.unobserve(target)}}),{threshold:.35})
    cards.forEach(card=>{if(card.getBoundingClientRect().top>innerHeight)card.dataset.play='wait';io.observe(card)})
    return ()=>io.disconnect()
  },[])
  const toggle=i=>choose(list=>list.includes(i)?list.filter(item=>item!==i):[...list,i])
  const names=[...chosen].sort().map(i=>flows[i][0]).join(', ')
  // Hands the selection to the contact form and leaves the visitor's own words there untouched.
  const ask=()=>{
    const field=document.querySelector('#kontakt [name=aufgabe]')
    if(!field)return
    const text='Ich interessiere mich für: '+names+'.'
    const other=(sent.current?field.value.replace(sent.current,''):field.value).trim()
    field.value=[text,other].filter(Boolean).join('\n\n').slice(0,1000)
    sent.current=text
  }
  return <section id="pakete" className="block"><div className="wrap">
    <div className="pk-head">
      <h2>Fertige KI-Workflows für Ihren Betrieb</h2>
      <p>Wählen Sie aus, was zu Ihnen passt, gerne auch mehrere. Wir richten alles für Sie ein.</p>
    </div>
    <div className="pk-grid" ref={grid}>{flows.map(([name,text,fit,View],i)=>{
      const on=chosen.includes(i)
      return <article key={name} className={'pk-card'+(View?'':' pk-own')+(on?' pk-on':'')}>
        {View&&<div className="pk-stage" aria-hidden="true"><View/></div>}
        <div className="pk-text"><h3>{name}</h3><p>{text}</p>{fit&&<p className="pk-fit">Ideal, wenn {fit}</p>}</div>
        <button aria-pressed={on} aria-label={name+(on?' ausgewählt':' auswählen')} onClick={()=>toggle(i)}>{on?<><Check/>Ausgewählt</>:<><Plus/>Auswählen</>}</button>
      </article>
    })}</div>
    {chosen.length>0&&<div className="pk-bar">
      <p aria-live="polite"><b>{chosen.length} ausgewählt</b><span>{names}</span></p>
      <a className="btn" href="#kontakt" onClick={ask}>Auswahl anfragen<ArrowUpRight/></a>
    </div>}
  </div></section>
}
