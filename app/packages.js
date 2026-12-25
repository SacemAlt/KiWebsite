import {useEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowRight,Bell,Check,FileText,Star} from 'lucide-react'

const at=(seconds,style)=>({'--at':seconds+'s',...style})
const Note=({icon:Icon=Check,logo,time,children})=><div className="pk-note" style={at(time)}>{logo?<img src={'/logos/'+logo+'.svg'} alt=""/>:<Icon/>}{children}</div>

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
    <Note icon={Bell} time={2.7}>Erinnerung am Vortag geht raus</Note>
  </>
}
function Invoice(){
  return <>
    <div className="pk-scan">
      <div className="pk-paper pk-rise" style={at(.1)}><FileText/>{[80,55,70,45,62].map((width,i)=><u key={i} style={{width:width+'%'}}/>)}<s/></div>
      <div className="pk-fields">{[['Lieferant','Holz Brandt'],['Betrag','742,00 €'],['Fällig am','14. April']].map(([name,value],i)=><p key={name} style={at(1+i*.45)}><small>{name}</small>{value}</p>)}</div>
    </div>
    <Note logo="datev" time={2.8}>Bereit für die Buchhaltung</Note>
  </>
}
function Review(){
  return <div className="pk-paper pk-review pk-rise" style={at(.1)}>
    <small>Neue Bewertung für Ihren Betrieb</small>
    <div>{[0,1,2,3,4].map(i=><span key={i}><Star/><Star style={at(.8+i*.22)}/></span>)}</div>
    <p style={at(2.2)}>„Pünktlich, freundlich und sauber gearbeitet. Gern wieder!“</p>
  </div>
}

const packages=[
  {name:'E-Mail-Paket',View:Mail,text:<>Die KI sortiert Ihren <strong>Posteingang</strong> und schreibt Antworten vor. Sie prüfen den Text und klicken auf Senden.</>,
    items:['Erkennt Anfrage, Rechnung, Werbung','Antworten in Ihrem Stil','Für Outlook und Gmail']},
  {name:'Angebots-Paket',View:Quote,text:<>Aus einer Anfrage wird ein fertiges Angebot. Kommt keine Antwort, fragt das System freundlich nach (<strong>Follow-up</strong>).</>,
    items:['Rechnet mit Ihrer Preisliste','Fertiges PDF mit Ihrem Logo','Fragt automatisch nach']},
  {name:'Termin-Paket',View:Calendar,text:<>Kunden <strong>buchen online</strong> einen freien Termin, auch abends und am Wochenende. Das Hin und Her am Telefon entfällt.</>,
    items:['Buchungsseite für Ihre Website','Abgleich mit Ihrem Kalender','Erinnerung per E-Mail oder SMS']},
  {name:'Rechnungs-Paket',View:Invoice,text:<>Die KI liest Rechnungen per <strong>Texterkennung (OCR)</strong> aus und bereitet sie für die Buchhaltung vor.</>,
    items:['Liest PDF, Scan und E-Rechnung','Erkennt doppelte Rechnungen','Übergabe an DATEV oder Excel']},
  {name:'Bewertungs-Paket',View:Review,text:<>Nach dem Auftrag bittet das System Ihre Kunden um eine <strong>Google‑Bewertung</strong>. So sehen neue Kunden, wie gut Sie arbeiten.</>,
    items:['Fragt zum richtigen Zeitpunkt','Nur an Kunden, die zugestimmt haben','Meldet Ihnen jede neue Bewertung']}
]
const LENGTH=4800,PAUSE=700,FADE=240

// Fills the open question of the contact form, unless the visitor already wrote something there.
function ask(name){
  const field=document.querySelector('#kontakt [name=aufgabe]')
  if(field&&(!field.value||field.value.startsWith('Ich interessiere mich für das ')))field.value='Ich interessiere mich für das '+name+'.'
}

export default function Packages(){
  const track=useRef(null),start=useRef(()=>{})
  const [now,set]=useState({}),[ends,setEnds]=useState([true,false])
  // One picture plays at a time: the next one in view, or the one under the pointer. At rest all show their finished state.
  useEffect(()=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const cards=[...track.current.children],seen=new Set()
    let timer,current=-1,running=false
    const play=index=>{
      if(running&&index===current)return
      clearTimeout(timer);running=true;current=index
      set({index,phase:'pk-out'})
      timer=setTimeout(()=>{
        set({index,phase:'pk-play'})
        timer=setTimeout(()=>{running=false;set({});timer=setTimeout(next,PAUSE)},LENGTH)
      },FADE)
    }
    const next=()=>{
      const index=cards.map((_,i)=>(current+1+i)%cards.length).find(i=>seen.has(i))
      if(index!==undefined)play(index)
    }
    const io=new IntersectionObserver(entries=>{
      entries.forEach(entry=>seen[entry.isIntersecting?'add':'delete'](cards.indexOf(entry.target)))
      if(!running){clearTimeout(timer);timer=setTimeout(next,PAUSE/2)}
    },{threshold:.6})
    cards.forEach(card=>io.observe(card))
    start.current=play
    return ()=>{clearTimeout(timer);io.disconnect();start.current=()=>{}}
  },[])
  useEffect(()=>{
    const el=track.current
    const check=()=>setEnds([el.scrollLeft<8,el.scrollLeft>el.scrollWidth-el.clientWidth-8])
    const size=new ResizeObserver(check)
    size.observe(el);el.addEventListener('scroll',check,{passive:true})
    return ()=>{size.disconnect();el.removeEventListener('scroll',check)}
  },[])
  const move=way=>{
    const [a,b]=track.current.children
    track.current.scrollBy({left:way*(b.offsetLeft-a.offsetLeft),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
  }
  return <section id="pakete" className="block">
    <div className="wrap pk-head">
      <h2>Fertige KI-Pakete für Ihren Alltag.</h2>
      <p>Jedes Paket nimmt Ihnen eine Aufgabe ab, die in fast jedem Betrieb anfällt. Wir verbinden es mit Ihren Programmen, testen es mit Ihnen und zeigen Ihrem Team, wie es geht.</p>
    </div>
    <div className="pk-track" ref={track} role="region" aria-label="Fertige KI-Pakete" tabIndex={0}>
      {packages.map(({name,text,items,View},i)=><article key={name} onPointerEnter={e=>e.pointerType==='mouse'&&start.current(i)}>
        <div className={'pk-stage'+(now.index===i?' '+now.phase:'')} aria-hidden="true"><div><View/></div></div>
        <h3>{name}</h3>
        <p>{text}</p>
        <ul>{items.map(item=><li key={item}><Check aria-hidden="true"/>{item}</li>)}</ul>
        <a href="#kontakt" onClick={()=>ask(name)}>Paket anfragen<span className="pk-hidden">: {name}</span></a>
      </article>)}
    </div>
    <div className="wrap pk-arrows">
      <button aria-label="Vorherige Pakete" disabled={ends[0]} onClick={()=>move(-1)}><ArrowLeft/></button>
      <button aria-label="Weitere Pakete" disabled={ends[1]} onClick={()=>move(1)}><ArrowRight/></button>
    </div>
  </section>
}
