import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight,BookOpen,Bell,CalendarDays,Check,FileText,Folder,Mail as Letter,MessageCircle,Mic,Phone,Plus,ReceiptText} from 'lucide-react'

const at=(seconds,style)=>({'--at':seconds+'s',...style})
const Note=({icon:Icon=Check,logo,time,children})=><div className="pk-note" style={at(time)}>{logo?<img src={'/logos/'+logo+'.svg'} alt=""/>:<Icon/>}{children}</div>
const Say=({ai,time,children})=><p className={'pk-say'+(ai?' ai':'')} style={at(time)}>{children}</p>
const Voice=({icon:Icon,title,children})=><div className="pk-voice pk-rise" style={at(.1)}><i><Icon/></i><span><b>{title}</b>{children}</span><u>{[8,15,22,12,19,9,16,11].map((height,i)=><s key={i} style={{height:height/16+'em','--i':i}}/>)}</u></div>
const Fields=({rows,from=1})=><div className="pk-fields">{rows.map(([name,value],i)=><p key={name} style={at(from+i*.45)}><small>{name}</small>{value}</p>)}</div>

const mails=[['Familie Krüger','Was kostet ein neues Bad?','Anfrage'],['Holz Brandt','Rechnung für März','Rechnung'],['Super-Rabatte24','Nur heute: 70 Prozent!','Werbung']]
function Mail(){
  return <>
    <div className="pk-mails">{mails.map(([from,subject,kind],i)=><div key={from} className={'pk-mail '+kind.toLowerCase()} style={at(.1+i*.22)}>
      <span><b>{from}</b>{subject}</span><i style={at(1.2+i*.4)}>{kind}</i>
    </div>)}</div>
    <Note time={2.8}>Antwort an Familie Krüger liegt bereit</Note>
  </>
}
function Quote(){
  return <>
    <div className="pk-paper pk-quote pk-rise" style={at(.1)}>
      <b>Angebot</b><small>Familie Krüger</small>
      {[['Material','2.480 €'],['Arbeitszeit','3.120 €'],['Gesamt','5.600 €']].map(([name,price],i)=><p key={name} style={at(.8+i*.5)}><span>{name}</span><span>{price}</span></p>)}
    </div>
    <Note icon={Bell} time={2.9}>Nachfrage in 5 Tagen geplant</Note>
  </>
}
const busy=[0,2,4,6,7,10,11,14],chosen=8
function Calendar(){
  return <>
    <div className="pk-paper pk-week pk-rise" style={at(.1)}>
      {['Mo','Di','Mi','Do','Fr'].map(day=><small key={day}>{day}</small>)}
      {Array.from({length:15},(_,i)=><span key={i} className={i===chosen?'chosen':busy.includes(i)?'busy':''}>{i===chosen&&<b style={at(1.7)}>10:00</b>}</span>)}
    </div>
    <Note time={2.7}>Vorschlag an Frau Weber liegt bereit</Note>
  </>
}
function Invoice(){
  return <>
    <div className="pk-scan">
      <div className="pk-paper pk-rise" style={at(.1)}><FileText/>{[80,55,70,45,62].map((width,i)=><u key={i} style={{width:width+'%'}}/>)}<s/></div>
      <Fields rows={[['Lieferant','Holz Brandt'],['Betrag','742,00 €'],['Fällig am','14. April']]}/>
    </div>
    <Note logo="datev" time={2.8}>Bereit für die Buchhaltung</Note>
  </>
}
const Call=()=><>
  <Voice icon={Phone} title="Herr Yilmaz">ruft an</Voice>
  <Say ai time={.8}>Guten Tag, hier ist der KI-Assistent von Müller Haustechnik. Wie kann ich helfen?</Say>
  <Say time={1.8}>Meine Heizung ist ausgefallen.</Say>
  <Note time={2.8}>Rückruf für Sie notiert</Note>
</>
const Chat=()=><>
  <Say time={.2}>Haben Sie auch samstags offen?</Say>
  <Say ai time={1.2}>Ja, von 9 bis 13 Uhr. Soll ich Ihnen einen Termin vorschlagen?</Say>
  <Say time={2.2}>Ja, gern!</Say>
  <Note time={3}>Beantwortet um 22:14 Uhr</Note>
</>
const Report=()=><>
  <Voice icon={Mic} title="Sprachnotiz">32 Sekunden</Voice>
  <div className="pk-paper pk-report pk-rise" style={at(.9)}><b>Baustellenbericht</b>
    {['Fenster im 1. Stock eingebaut','Zwei Griffe fehlen noch','Weiter geht es am Montag'].map((line,i)=><p key={line} style={at(1.4+i*.45)}><Check/>{line}</p>)}
  </div>
</>
const Filing=()=><>
  <div className="pk-paper pk-file pk-rise" style={at(.1)}><FileText/><span><small>scan_0815.pdf</small><b style={at(1.1)}>Mietvertrag Lager 2026</b></span></div>
  <div className="pk-folders">{['Rechnungen','Verträge','Personal'].map((name,i)=><span key={name} className={i===1?'chosen':''} style={at(1.9)}><Folder/>{name}</span>)}</div>
  <Note time={2.7}>Richtig benannt und abgelegt</Note>
</>
const Wiki=()=><>
  <Say time={.2}>Wie viel Urlaub gibt es bei einem Umzug?</Say>
  <Say ai time={1.3}>Einen Tag Sonderurlaub. Bitte zwei Wochen vorher anmelden.</Say>
  <Note icon={FileText} time={2.4}>Quelle: Betriebshandbuch, Seite 12</Note>
</>

const packages=[
  {name:'Kunden-Paket',tone:'lime',aim:'Keine Anfrage mehr verpassen',text:'Jede Anfrage bekommt sofort eine Antwort, auch wenn Sie gerade keine Zeit haben.',items:[
    {short:'Telefon',Icon:Phone,View:Call,name:'KI-Telefonassistent',does:'Geht ans Telefon und schreibt das Anliegen auf.'},
    {short:'Website-Chat',Icon:MessageCircle,View:Chat,name:'KI-Chatbot',does:'Beantwortet Fragen auf Ihrer Website, Tag und Nacht.'},
    {short:'Termine',Icon:CalendarDays,View:Calendar,name:'KI-Terminassistent',does:'Findet freie Zeiten in Ihrem Kalender.'}]},
  {name:'Büro-Paket',tone:'night',aim:'Weniger Papierkram am Schreibtisch',text:'Die KI bereitet E-Mails, Angebote und Rechnungen vor. Sie geben nur noch frei.',items:[
    {short:'E-Mails',Icon:Letter,View:Mail,name:'KI-E-Mail-Assistent',does:'Sortiert Ihr Postfach und schreibt Antworten vor.'},
    {short:'Angebote',Icon:FileText,View:Quote,name:'KI-Angebotsassistent',does:'Schreibt Angebote mit Ihren Preisen und fragt nach.'},
    {short:'Rechnungen',Icon:ReceiptText,View:Invoice,name:'KI-Rechnungserfassung',does:'Liest Rechnungen aus, niemand tippt sie ab.'}]},
  {name:'Team-Paket',tone:'sage',aim:'Weniger suchen, weniger tippen',text:'Ihr Team findet alles sofort und muss abends keine Berichte mehr schreiben.',items:[
    {short:'Berichte',Icon:Mic,View:Report,name:'KI-Berichte per Sprache',does:'Kurz ins Handy sprechen, der Bericht ist fertig.'},
    {short:'Dokumente',Icon:Folder,View:Filing,name:'KI-Dokumentenablage',does:'Benennt Dateien und legt sie richtig ab.'},
    {short:'Firmenwissen',Icon:BookOpen,View:Wiki,name:'KI-Wissensassistent',does:'Antwortet aus Ihren eigenen Unterlagen.'}]}
]
const STEP=6500
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Packages(){
  const kit=useRef(null),sent=useRef(''),moved=useRef(false)
  const [open,setOpen]=useState(0),[step,setStep]=useState(0),[auto,setAuto]=useState(true),[playing,setPlaying]=useState(false)
  useEffect(()=>{
    if(still())return
    const io=new IntersectionObserver(([entry])=>setPlaying(entry.isIntersecting),{threshold:.3})
    io.observe(kit.current)
    return ()=>io.disconnect()
  },[])
  // The open package walks through its three parts by itself, until the visitor picks one.
  useEffect(()=>{
    if(!playing||!auto)return
    const timer=setTimeout(()=>setStep(now=>(now+1)%3),STEP)
    return ()=>clearTimeout(timer)
  },[playing,auto,open,step])
  // Stacked on small screens, the closing package above would push the opened one out of view.
  useEffect(()=>{
    if(!moved.current)return
    const card=kit.current.children[open]
    if(card.getBoundingClientRect().top<80)card.scrollIntoView({block:'start',behavior:still()?'auto':'smooth'})
  },[open])
  const pick=i=>{moved.current=true;setOpen(i);setStep(0);setAuto(true)}
  // Hands the choice to the contact form and leaves the visitor's own words there untouched.
  const order=text=>{
    const field=document.querySelector('#kontakt [name=aufgabe]')
    if(!field)return
    const other=(sent.current?field.value.replace(sent.current,''):field.value).trim()
    field.value=[text,other].filter(Boolean).join('\n\n').slice(0,1000)
    sent.current=text
  }
  return <section id="pakete" className="block"><div className="wrap">
    <div className="pk-head">
      <h2>Drei KI-Pakete. Welches passt zu Ihnen?</h2>
      <p>Jedes Paket ist fertig vorbereitet. Wir richten es in Ihren Programmen ein und passen es an Ihren Betrieb an.</p>
    </div>
    <div className="pk-kit" ref={kit} data-open={open}>{packages.map(({name,tone,aim,text,items},i)=>{
      const on=open===i,{View,does,name:title}=items[on?step:0]
      return <article key={name} data-tone={tone} className={on?'on':''}>
        <button className="pk-mini" aria-expanded={on} onClick={()=>pick(i)}>
          <b>{name}</b><em>{aim}</em>
          <span>{items.map(({short,Icon})=><i key={short}><Icon aria-hidden="true"/>{short}</i>)}</span>
          <Plus aria-hidden="true"/>
        </button>
        <div className="pk-full">
          <div className="pk-text">
            <h3>{name}</h3><p>{text}</p>
            <div className="pk-parts">{items.map(({name,Icon},n)=><button key={name} aria-pressed={step===n} onClick={()=>{setStep(n);setAuto(false)}}>
              <Icon aria-hidden="true"/>{name}{on&&playing&&auto&&step===n&&<u/>}
            </button>)}</div>
            <a href="#kontakt" onClick={()=>order(`Ich interessiere mich für das ${name} (${items.map(item=>item.name).join(', ')}).`)}>{name} anfragen<ArrowUpRight/></a>
          </div>
          <div className="pk-show" key={title} aria-hidden="true">
            <div className={'pk-scene'+(on&&playing?' pk-play':'')}><View/></div>
            <p>{does}</p>
          </div>
        </div>
      </article>
    })}</div>
    <p className="pk-own">Nicht das Richtige dabei? Wir entwickeln auch eine Lösung nur für Ihren Betrieb. <a href="#kontakt" onClick={()=>order('Ich interessiere mich für eine eigene Lösung.')}>Eigene Lösung anfragen</a></p>
  </div></section>
}
