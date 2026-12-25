'use client'
import {useEffect,useState} from 'react'
import {ArrowUpRight,Play} from 'lucide-react'
import Flow from './flow'
import Offer from './offer'
import Control from './control'
import Packages from './packages'
import Cost from './cost'
import Day from './day'
import Steps from './steps'
import Faq from './faq'
import Header from './header'
import Footer from './footer'
import holdOffscreen from './offscreen'
// Not shown for now, see below: import Services from './services'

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

export default function Home(){
  useEffect(holdOffscreen,[])
  return <><Header/><main id="start">
    <div className="hero">
      <section className="pitch wrap">
        <div className="copy">
          <em>KI-Automatisierung für kleine und mittlere Unternehmen</em>
          <h1><span>Prozesse automatisieren.</span><span>Mehr Kapazität für Wachstum.</span></h1>
          <p>Wir entwickeln individuelle KI-Lösungen, die Ihre Arbeitsabläufe beschleunigen, Kosten senken und Ihre Mitarbeiter entlasten. Von der <span className="keep">KI-Beratung</span> bis zur Integration in Ihre bestehenden Systeme erhalten Sie alles aus einer Hand.</p>
          <div className="actions"><CTA label="Kostenloses Erstgespräch"/><a className="play" href="#leistungen"><i><Play/></i>Leistungen ansehen</a></div>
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
    {/* Kept for later, together with its import above: <Services/> */}
    <Footer/>
  </main></>
}



