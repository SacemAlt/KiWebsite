'use client'
import {useState} from 'react'
import Image from 'next/image'
import {ArrowUpRight,ArrowUp,Play,Menu,X,Plus} from 'lucide-react'
import Cinema from './machine'
import studio from './studio.png'
import consult from './consult.png'

function Brand(){
  return <a className="brand" href="#start">
    <svg viewBox="0 0 52 42" aria-hidden="true" fill="currentColor">
      {[0,1,2].map(n=><path key={n} transform={'translate('+(-n*4)+' '+(n*12)+')'} d="M9 16C17 -5 35 13 51 0C44 23 25 4 9 16Z"/>)}
    </svg>Flusswerk
  </a>
}
function CTA({label='Erstgespräch anfragen'}){return <a className="btn" href="#kontakt">{label}<ArrowUpRight/></a>}
function Programs(){
  return <div className="strip"><div className="wrap programs"><small>Wir verbinden Ihre<br/> gewohnten Programme</small>
    <b><svg viewBox="0 0 36 32"><rect x="9" width="24" height="30" rx="3" fill="#0878d5"/><path fill="#50bafa" d="M10 8h24v22H10z"/><path fill="#0064bb" d="m9 12 25 17H9z"/><rect y="6" width="21" height="21" rx="2" fill="#0756af"/><circle cx="10.5" cy="16.5" r="5" stroke="white" fill="none" strokeWidth="2.5"/></svg>Outlook</b>
    <b><svg viewBox="0 0 36 32"><rect x="9" width="24" height="31" rx="2" fill="#185c37"/><path fill="#21a366" d="M10 1h23v15H10z"/><path fill="#33c481" d="M21 0h12v8H21z"/><path fill="#107c41" d="M21 16h12v8H21z"/><rect y="6" width="21" height="21" rx="2" fill="#107c41"/><path d="m7 11 7 11m0-11L7 22" stroke="white" strokeWidth="2.6"/></svg>Excel</b>
    <b><svg viewBox="0 0 36 32"><path fill="#00ac47" d="M12 1h12L6 31 0 21z"/><path fill="#ffba00" d="M12 1h12l12 20-6 10z"/><path fill="#2684fc" d="M0 21h36l-6 10H6z"/><path fill="#00832d" d="M0 21h12L6 31z"/><path fill="#ea4335" d="M24 21h12l-6 10z"/><path fill="#ff9500" d="M12 1h12l-6 10z"/></svg>Google Drive</b>
    <b className="datev">DATEV</b>
    <b><svg viewBox="0 0 36 32"><circle cx="20" cy="6" r="6" fill="#7b83eb"/><circle cx="31" cy="8" r="4" fill="#5059c9"/><rect x="24" y="14" width="12" height="13" rx="5" fill="#5059c9"/><path d="M10 13h19v9a9.5 9.5 0 0 1-19 0Z" fill="#7b83eb"/><rect y="7" width="19" height="19" rx="2" fill="#464eb8"/><path stroke="white" strokeWidth="2" d="M5 12h9m-4.5 0v10"/></svg>Teams</b>
  </div></div>
}
function ContactForm(){
  const [state,set]=useState('')
  async function submit(e){
    e.preventDefault()
    const data=Object.fromEntries(new FormData(e.currentTarget))
    set('busy')
    try{
      const response=await fetch('/api/anfrage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
      set(response.ok?'ok':'error')
    }catch{set('error')}
  }
  return <section id="kontakt"><div className="wrap block duo"><div><em>Kostenloses Erstgespräch</em><h2>Was kostet Ihr Team jeden Tag Zeit?</h2><p>Erzählen Sie uns von Ihrem Arbeitsalltag. Nach dem Gespräch wissen Sie, womit Sie anfangen können und wie viel Zeit Sie damit voraussichtlich sparen.</p></div>
  {state==='ok'?<h3 role="status">Vielen Dank! Ihre Anfrage ist eingegangen. Wir melden uns zur Terminabstimmung.</h3>:<form onSubmit={submit}>
    <label>Ihr Name<input name="name" required maxLength={100} autoComplete="name"/></label>
    <label>Ihre E-Mail-Adresse<input name="email" type="email" required maxLength={254} autoComplete="email"/></label>
    <label>Wann passt es Ihnen? <span>(optional)</span><input name="zeit" maxLength={150} placeholder="Zum Beispiel dienstags ab 10 Uhr"/></label>
    <label>Was würden Sie gern vereinfachen? <span>(optional)</span><textarea placeholder="Zum Beispiel Aufträge in drei Listen eintragen" name="aufgabe" maxLength={1000}/></label>
    <p className="hint">Wir schicken Ihnen einen Terminvorschlag per E-Mail.</p><button className="btn" disabled={state==='busy'}>{state==='busy'?'Wird gesendet …':'Erstgespräch anfragen'}<ArrowUpRight/></button>
    {state==='error'&&<p role="alert">Das hat leider nicht geklappt. Bitte prüfen Sie Ihre Angaben und versuchen Sie es erneut.</p>}
  </form>}</div></section>
}





const questions=[
  ['Ich weiß noch gar nicht, wo ich anfangen soll.','Das ist ein guter Ausgangspunkt. Erzählen Sie uns, welche Aufgaben sich oft wiederholen, wo Sie auf Rückmeldungen warten oder welche Daten Sie mehrfach eingeben. Wir helfen Ihnen bei der Auswahl.'],
  ['Können wir unsere Programme behalten?','Wir prüfen zuerst, wie Ihre Programme Daten austauschen können. Falls etwas fehlt oder zusätzliche Kosten entstehen, erfahren Sie das vor der Beauftragung.'],
  ['Was kostet die Automatisierung?','Das erste Gespräch ist kostenlos. Für die Umsetzung kommt es darauf an, wie viele Programme wir verbinden und welche Sonderfälle wir berücksichtigen müssen. Sie erhalten ein Angebot mit den einmaligen und laufenden Kosten.'],
  ['Was passiert mit unseren Daten?','Wir klären mit Ihnen, welche Daten nötig sind, wo sie verarbeitet werden und wer darauf zugreifen darf. Für den ersten Test können wir Beispieldaten verwenden.'],
  ['Was passiert, wenn Angaben fehlen?','Wir legen gemeinsam fest, wann der Ablauf stoppt und wen er benachrichtigt. Fehlt etwa ein Preis, bekommt der Vertrieb eine Rückfrage, bevor ein Angebot entsteht.']
]


function Header(){
  const [open,toggle]=useState(false)
  return <header className="wrap">
    <Brand/>
    <nav id="nav" className={open?'open':''} onClick={()=>toggle(false)}>
      <a href="#beispiele">Beispiele</a><a href="#rechner">Zeitersparnis</a><a href="#ablauf">So arbeiten wir</a><a href="#fragen">FAQ</a>
    </nav>
    <CTA label="Kontakt aufnehmen"/>
    <button className="menu" aria-controls="nav" aria-expanded={open} aria-label="Menü" onClick={()=>toggle(!open)}>{open?<X/>:<Menu/>}</button>
  </header>
}

function Calculator(){
  const [count,setCount]=useState(12),[minutes,setMinutes]=useState(5)
  const hours=count*minutes/3
  return <section id="rechner" className="wrap block">
    <div><em>Ihre Zeitersparnis</em>
      <h2>Fünf Minuten pro Auftrag. Was macht das im Monat?</h2>
      <p>Ihr Team übernimmt Daten von Hand in eine zweite Liste. Wie viel Zeit wäre frei, wenn dieser Schritt wegfiele?</p>
    </div>
    <div className="estimate">
      <div className="reading"><output>{hours.toLocaleString('de-DE',{maximumFractionDigits:1})}</output><span>{hours===1?'Stunde':'Stunden'}<br/>pro Monat</span></div>
      {[[count,setCount,100,'Vorgänge am Tag'],[minutes,setMinutes,60,'Minuten pro Vorgang']].map(([value,change,max,label])=><label key={label}>{label}<b>{value}</b><input type="range" min="1" max={max} value={value} onChange={e=>change(+e.target.value)}/></label>)}
      <small>Schätzung für 20 Arbeitstage mit Ihren Angaben.</small>
    </div>
  </section>
}

export default function Home(){
  return <main id="start">
    <div className="hero">
      <Image className="photo" src={studio} alt="" fill sizes="100vw" preload placeholder="blur"/>
      <Header/>
      <section className="pitch wrap">
        <h1><span>Weniger Büroarbeit.</span><span>Mehr Zeit für Kunden.</span></h1>
        <p>Wir automatisieren Ihre täglichen Aufgaben, vom Angebot bis zur Rechnungsprüfung. Sie behalten Ihre Programme und brauchen keine eigene IT.</p>
        <div className="actions"><CTA label="Kostenloses Erstgespräch"/><a className="play" href="#vorfuehrung"><i><Play/></i>Abläufe ansehen</a></div>
      </section>
      <Programs/>
    </div>
    <Cinema/>
    <Calculator/>
    <section className="wrap block duo" id="ablauf">
      <div className="portrait"><Image src={consult} alt="" fill sizes="(max-width: 860px) 100vw, 45vw" placeholder="blur"/></div>
      <div>
        <em>So arbeiten wir</em><h2>Sie kennen Ihren Betrieb. Wir übernehmen die Technik.</h2>
        <ol>
          <li><h3>Wir finden den ersten Schritt.</h3><p>Wo tippen Sie Daten doppelt ein? Worauf wartet Ihr Team? Wir gehen einen Arbeitstag mit Ihnen durch und empfehlen den Ablauf, bei dem sich der Einstieg lohnt.</p></li>
          <li><h3>Sie wissen vorab, was es kostet.</h3><p>Wir zeigen, was automatisch laufen kann und wo Sie entscheiden. Im Angebot stehen die einmaligen und die laufenden Kosten.</p></li>
          <li><h3>Wir richten alles ein.</h3><p>Ihr Team testet den Ablauf mit uns. Wir zeigen Ihnen, wie Sie bei Ausnahmen eingreifen. Erst wenn Sie zufrieden sind, starten wir.</p></li>
        </ol>
        <CTA label="Über meinen Betrieb sprechen"/>
      </div>
    </section>
    <section className="wrap block duo" id="fragen">
      <h2>Häufige Fragen</h2>
      <div>{questions.map(([q,a])=><details key={q}><summary>{q}<Plus/></summary><p>{a}</p></details>)}</div>
    </section>
    <ContactForm/>
    <footer className="wrap"><Brand/><a href="#start">Nach oben <ArrowUp/></a></footer>
  </main>
}



