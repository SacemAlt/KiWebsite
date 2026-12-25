'use client'
import {useEffect,useRef,useState} from 'react'
import Image from 'next/image'
import {ArrowUpRight,ArrowUp,Play,Plus} from 'lucide-react'
import Cinema from './machine'
import Flow from './flow'
import Offer from './offer'
import Control from './control'
import Packages from './packages'
import Cost from './cost'
import Steps from './steps'
import Services from './services'
import consult from './consult.png'

function Brand({onClick}){
  return <a className="brand" href="#start" onClick={onClick}>
    <svg viewBox="0 0 52 42" aria-hidden="true" fill="currentColor">
      {[0,1,2].map(n=><path key={n} transform={'translate('+(-n*4)+' '+(n*12)+')'} d="M9 16C17 -5 35 13 51 0C44 23 25 4 9 16Z"/>)}
    </svg>Flusswerk
  </a>
}
function CTA({label='Erstgespräch anfragen'}){return <a className="btn" href="#kontakt">{label}<ArrowUpRight/></a>}
const programs=[['Outlook','outlook'],['Excel','excel'],['Google Drive','google-drive'],['DATEV','datev'],['Teams','teams']]
function Programs(){
  return <div className="strip"><div className="wrap programs"><small>Wir verbinden Ihre<br/> gewohnten Programme</small>
    {programs.map(([name,file])=><b key={file}><img src={'/logos/'+file+'.svg'} alt=""/>{name}</b>)}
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


const links=[['leistungen','Leistungen'],['arbeitsweise','So arbeiten wir'],['beispiele','Beispiele'],['rechner','Zeitersparnis'],['fragen','Häufige Fragen']]
function Header(){
  const [open,toggle]=useState(false),[solid,setSolid]=useState(false),[active,setActive]=useState('')
  const button=useRef(null)
  const close=()=>toggle(false)
  useEffect(()=>{
    const ends='onscrollend' in window
    let timer,jumping=false
    const mark=()=>setActive(links.find(([id])=>{
      const {top,bottom}=document.getElementById(id).getBoundingClientRect(),line=innerHeight*.35
      return top<=line&&bottom>line
    })?.[0]??'')
    const arrive=()=>{jumping=false;mark()}
    const scroll=()=>{
      setSolid(scrollY>8)
      if(!jumping)return mark()
      // Older Safari has no scrollend event.
      if(!ends){clearTimeout(timer);timer=setTimeout(arrive,150)}
    }
    // A jump marks its target at once. The sections it passes on the way stay unmarked.
    const jump=e=>{
      const id=e.target.closest('a[href^="#"]')?.hash.slice(1)
      if(!id||e.metaKey||e.ctrlKey||e.shiftKey)return
      jumping=true;setActive(links.some(([link])=>link===id)?id:'')
    }
    scroll()
    addEventListener('scroll',scroll,{passive:true})
    addEventListener('scrollend',arrive)
    document.addEventListener('click',jump)
    return ()=>{
      clearTimeout(timer);removeEventListener('scroll',scroll)
      removeEventListener('scrollend',arrive)
      document.removeEventListener('click',jump)
    }
  },[])
  useEffect(()=>{
    if(!open)return
    const main=document.querySelector('main'),root=document.documentElement,wide=matchMedia('(min-width: 981px)')
    const key=e=>{if(e.key==='Escape'){close();button.current.focus()}}
    main.inert=true;root.style.overflow='hidden'
    addEventListener('keydown',key);wide.addEventListener('change',close)
    return ()=>{main.inert=false;root.style.overflow='';removeEventListener('keydown',key);wide.removeEventListener('change',close)}
  },[open])
  return <header className={'bar'+(solid?' solid':'')+(open?' open':'')}>
    <div className="wrap">
      <Brand onClick={close}/>
      <div className="panel" id="menu">
        <nav aria-label="Hauptmenü">
          {links.map(([id,name])=><a key={id} href={'#'+id} aria-current={active===id?'location':undefined} onClick={close}>{name}</a>)}
        </nav>
        <div className="invite"><p>Das erste Gespräch ist kostenlos.</p><a className="btn" href="#kontakt" onClick={close}>Erstgespräch anfragen</a></div>
      </div>
      <a className="btn" href="#kontakt" onClick={close}>Erstgespräch<span> anfragen</span></a>
      <button ref={button} className="menu" aria-controls="menu" aria-expanded={open} aria-label={open?'Menü schließen':'Menü öffnen'} onClick={()=>toggle(!open)}><i/></button>
    </div>
    <div className="veil" onClick={close}/>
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
  return <><Header/><main id="start">
    <div className="hero">
      <section className="pitch wrap">
        <div className="copy">
          <em>KI-Automatisierung für kleine und mittlere Unternehmen</em>
          <h1><span>Prozesse automatisieren.</span><span>Mehr Kapazität für Wachstum.</span></h1>
          <p>Wir entwickeln individuelle KI-Lösungen, die Ihre Arbeitsabläufe beschleunigen, Kosten senken und Ihre Mitarbeiter entlasten. Von der <span className="keep">KI-Beratung</span> bis zur Integration in Ihre bestehenden Systeme erhalten Sie alles aus einer Hand.</p>
          <div className="actions"><CTA label="Kostenloses Erstgespräch"/><a className="play" href="#vorfuehrung"><i><Play/></i>Abläufe ansehen</a></div>
        </div>
        <Flow/>
      </section>
      <Programs/>
    </div>
    <Offer/>
    <Control/>
    <Packages/>
    <Cost/>
    <Steps/>
    <Services/>
    <Cinema/>
    <Calculator/>
    <section className="wrap block duo" id="ablauf">
      <div className="portrait"><Image src={consult} alt="" fill sizes="(max-width: 860px) 100vw, 45vw" placeholder="blur"/></div>
      <div>
        <em>Zusammenarbeit</em><h2>Sie kennen Ihren Betrieb. Wir übernehmen die Technik.</h2>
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
  </main></>
}



