'use client'
import {useEffect,useRef,useState} from 'react'
import Image from 'next/image'
import {ArrowUpRight,ArrowUp,Play} from 'lucide-react'
import Cinema from './machine'
import Flow from './flow'
import Offer from './offer'
import Control from './control'
import Packages from './packages'
import Cost from './cost'
import Day from './day'
import Steps from './steps'
import Faq from './faq'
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
  return <section id="kontakt"><div className="wrap block duo"><div><em>Kostenloses Erstgespräch</em><h2>Lassen Sie uns über Ihr Unternehmen sprechen.</h2><p>Sie erzählen uns, welche Arbeit bei Ihnen zu viel Zeit kostet. Wir zeigen Ihnen, wo KI Sie entlasten kann und womit Sie am besten anfangen.</p></div>
  {state==='ok'?<h3 role="status">Vielen Dank für Ihre Anfrage. Wir schicken Ihnen einen Terminvorschlag per E-Mail.</h3>:<form onSubmit={submit}>
    <label>Ihr Name<input name="name" required maxLength={100} autoComplete="name"/></label>
    <label>Ihre E-Mail-Adresse<input name="email" type="email" required maxLength={254} autoComplete="email"/></label>
    <label>Wann passt Ihnen ein Gespräch? <span>(optional)</span><input name="zeit" maxLength={150} placeholder="Zum Beispiel dienstags ab 10 Uhr"/></label>
    <label>Was soll die KI für Sie übernehmen? <span>(optional)</span><textarea placeholder="Zum Beispiel Angebote schreiben oder Anrufe annehmen" name="aufgabe" maxLength={1000}/></label>
    <p className="hint">Kostenlos und unverbindlich. Wir schicken Ihnen einen Terminvorschlag per E-Mail.</p><button className="btn" disabled={state==='busy'}>{state==='busy'?'Wird gesendet …':'Erstgespräch anfragen'}<ArrowUpRight/></button>
    {state==='error'&&<p role="alert">Ihre Anfrage konnte nicht gesendet werden. Bitte prüfen Sie Ihre Angaben und versuchen Sie es noch einmal.</p>}
  </form>}</div></section>
}

// In the order of the page, so the marked link moves from left to right while scrolling.
// A third entry is the last section that still belongs to the link: it stays marked until there.
const links=[['leistungen','Leistungen','kosten'],['arbeitstag','KI im Alltag'],['pakete','KI-Workflows','kontrolle'],['arbeitsweise','So arbeiten wir'],['fragen','Häufige Fragen'],['kontakt','Kontakt']]
function Header(){
  const [open,toggle]=useState(false),[solid,setSolid]=useState(false),[active,setActive]=useState('')
  const button=useRef(null)
  const close=()=>toggle(false)
  useEffect(()=>{
    const ends='onscrollend' in window
    let timer,jumping=false
    const mark=()=>setActive(links.find(([id,,last=id])=>{
      const {top}=document.getElementById(id).getBoundingClientRect(),{bottom}=document.getElementById(last).getBoundingClientRect(),line=innerHeight*.35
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
    <Cost/>
    <Day/>
    <Packages/>
    <Control/>
    <Steps/>
    <Faq/>
    <ContactForm/>
    <Services/>
    <Cinema/>
    <Calculator/>
    <section className="wrap block duo" id="ablauf">
      <div className="portrait"><Image src={consult} alt="" fill sizes="(max-width: 860px) 100vw, 45vw" placeholder="blur"/></div>
      <div>
        <em>Zusammenarbeit</em><h2>Sie kennen Ihr Unternehmen. Wir übernehmen die Technik.</h2>
        <ol>
          <li><h3>Wir finden den ersten Schritt.</h3><p>Wo tippen Sie Daten doppelt ein? Worauf wartet Ihr Team? Wir gehen einen Arbeitstag mit Ihnen durch und empfehlen den Ablauf, bei dem sich der Einstieg lohnt.</p></li>
          <li><h3>Sie wissen vorab, was es kostet.</h3><p>Wir zeigen, was automatisch laufen kann und wo Sie entscheiden. Im Angebot stehen die einmaligen und die laufenden Kosten.</p></li>
          <li><h3>Wir richten alles ein.</h3><p>Ihr Team testet den Ablauf mit uns. Wir zeigen Ihnen, wie Sie bei Ausnahmen eingreifen. Erst wenn Sie zufrieden sind, starten wir.</p></li>
        </ol>
        <CTA label="Über meinen Betrieb sprechen"/>
      </div>
    </section>
    <footer className="wrap"><Brand/><a href="#start">Nach oben <ArrowUp/></a></footer>
  </main></>
}



