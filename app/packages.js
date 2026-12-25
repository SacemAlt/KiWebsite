import {useEffect,useRef,useState} from 'react'
import {flushSync} from 'react-dom'
import {ArrowUpRight,Check,ChevronRight,FileText,Phone,Plus,X} from 'lucide-react'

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

const Idea=()=><div className="pk-view pk-idea">
  <div className="pk-paper"><small>Ihre Aufgabe</small><b>Jeden Montag Stundenzettel abtippen</b></div>
  <div className="pk-ring"><i><Check/></i><span>Übernimmt jetzt die KI</span></div>
</div>

// The card says what it is and who it is for. The rest is shown once the card is opened.
const flows=[
  {name:'KI-Telefonassistent',View:Call,text:'Geht ans Telefon, wenn Sie gerade nicht können, und beantwortet einfache Fragen. Sie bekommen danach eine Notiz.',fit:'Sie oft unterwegs sind.',
    steps:[['Ein Kunde ruft an','Sie sind gerade auf der Baustelle.'],['Die KI nimmt ab','Sie fragt nach Name, Anliegen und Rückrufnummer.'],['Sie bekommen eine Notiz','Sie sehen sofort, was dringend ist, und rufen zurück.']],
    tools:'Ihrer bisherigen Telefonnummer',need:'Häufige Fragen Ihrer Kunden und die Zeiten, in denen die KI abnehmen soll'},
  {name:'KI-E-Mail-Assistent',View:Reply,text:'Liest neue E-Mails und schreibt die passende Antwort vor. Verschickt wird sie erst, wenn Sie zustimmen.',fit:'Ihr Postfach immer voll ist.',
    steps:[['Eine E-Mail kommt an','Die KI erkennt, worum es geht und was wichtig ist.'],['Die KI schreibt die Antwort vor','Mit den Angaben aus Ihren Unterlagen.'],['Sie klicken auf Senden','Oder ändern vorher noch einen Satz.']],
    tools:'Outlook oder Gmail',need:'Ihr Postfach und ein paar typische Antworten als Vorbild'},
  {name:'KI-Terminassistent',View:Week,text:'Bietet Ihren Kunden freie Zeiten an, auch nach Feierabend. Der Termin steht danach in Ihrem Kalender.',fit:'Sie viele Termine haben.',
    steps:[['Ein Kunde möchte einen Termin','Er schreibt Ihnen abends um halb neun.'],['Die KI schlägt freie Zeiten vor','Sie sieht in Ihrem Kalender, was wirklich frei ist.'],['Der Termin ist eingetragen','Der Kunde bekommt eine Bestätigung und eine Erinnerung.']],
    tools:'Outlook oder Google Kalender',need:'Ihren Kalender und wie lange ein Termin bei Ihnen dauert'},
  {name:'KI-Angebotsassistent',View:Quote,text:'Macht aus einer Kundenanfrage ein fertiges Angebot mit Ihren Preisen. Sie prüfen es und schicken es ab.',fit:'Angebote oft liegen bleiben.',
    steps:[['Eine Anfrage kommt an','„Drei Büros streichen, zusammen 120 m².“'],['Die KI schreibt das Angebot','Mit den Preisen aus Ihrer Liste und Ihrem Briefkopf.'],['Sie prüfen und verschicken es','Ihr Kunde muss nicht lange warten.']],
    tools:'Excel, Word und Outlook',need:'Ihre Preisliste und ein altes Angebot als Vorlage'},
  {name:'KI-Rechnungserfassung',View:Receipt,text:'Übernimmt Lieferant, Betrag und Datum aus jeder Rechnung. Ihre Buchhaltung bekommt alles vorbereitet.',fit:'Sie viele Belege abtippen.',
    steps:[['Eine Rechnung kommt an','Per E-Mail, als PDF oder als Foto.'],['Die KI trägt alles ein','Lieferant, Betrag, Datum und Steuersatz.'],['Sie geben sie frei','Ist etwas unklar, fragt die KI bei Ihnen nach.']],
    tools:'DATEV oder Excel',need:'Ein paar Ihrer Rechnungen als Muster'},
  {name:'KI-Wissensassistent',View:Answer,text:'Beantwortet Fragen Ihres Teams aus Ihren eigenen Unterlagen und zeigt, in welchem Dokument die Antwort steht.',fit:'Ihr Team oft nachfragt.',
    steps:[['Ein Mitarbeiter stellt eine Frage','So, wie er sie auch Ihnen stellen würde.'],['Die KI sucht in Ihren Unterlagen','In Verträgen, Preislisten und Anleitungen.'],['Die Antwort ist da','Mit Dokument und Seite zum Nachlesen.']],
    tools:'Teams, SharePoint oder Google Drive',need:'Die Dokumente, aus denen die KI antworten soll'},
  {name:'Eigene KI-Lösung',View:Idea,text:'Ihre Aufgabe ist nicht dabei? Wir bauen einen Workflow, der genau zu Ihrem Betrieb passt.',fit:'eine Arbeit jede Woche wiederkommt.',label:'So gehen wir vor',
    steps:[['Sie erzählen uns davon','Welche Arbeit kostet Sie jede Woche Zeit?'],['Wir schlagen eine Lösung vor','Sie wissen vorher, was sie kostet und was sie bringt.'],['Wir richten sie ein','Und testen sie mit Ihnen, bis alles läuft.']],
    tools:'Ihren vorhandenen Programmen',need:'Ein Gespräch, in dem Sie uns den Ablauf zeigen'}
]

export default function Packages(){
  const grid=useRef(null),dialog=useRef(null),sent=useRef('')
  const [chosen,choose]=useState([]),[open,setOpen]=useState(-1)
  // Without JavaScript the finished pictures are visible. With it the result is added once, when it comes into view.
  useEffect(()=>{
    const cards=[...grid.current.querySelectorAll('.pk-card')]
    const io=new IntersectionObserver(entries=>entries.forEach(({isIntersecting,target})=>{if(isIntersecting){target.dataset.play='run';io.unobserve(target)}}),{threshold:.35})
    cards.forEach(card=>{if(card.getBoundingClientRect().top>innerHeight)card.dataset.play='wait';io.observe(card)})
    return ()=>io.disconnect()
  },[])
  const toggle=i=>choose(list=>list.includes(i)?list.filter(item=>item!==i):[...list,i])
  // The card itself grows into the sheet and shrinks back. Browsers that cannot do this simply open and close it.
  const morph=change=>document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches?document.startViewTransition(change).finished:Promise.resolve(change())
  const show=i=>{
    const card=grid.current.children[i]
    card.style.viewTransitionName='pk-sheet'
    // The page must not jump sideways when its scrollbar disappears behind the sheet.
    document.documentElement.style.setProperty('--scrollbar',innerWidth-document.documentElement.clientWidth+'px')
    morph(()=>{card.style.viewTransitionName='';flushSync(()=>setOpen(i));dialog.current.showModal()}).catch(()=>{})
  }
  const hide=pick=>{
    const i=open,card=grid.current.children[i]
    if(i<0)return
    morph(()=>{dialog.current.close();flushSync(()=>{setOpen(-1);if(pick)toggle(i)});card.style.viewTransitionName='pk-sheet'}).catch(()=>{}).finally(()=>{card.style.viewTransitionName=''})
  }
  const sorted=[...chosen].sort()
  // Hands the selection to the contact form and leaves the visitor's own words there untouched.
  const ask=()=>{
    const field=document.querySelector('#kontakt [name=aufgabe]')
    if(!field)return
    const text=chosen.length?'Ich interessiere mich für: '+sorted.map(i=>flows[i].name).join(', ')+'.':''
    const other=(sent.current?field.value.replace(sent.current,''):field.value).trim()
    field.value=[text,other].filter(Boolean).join('\n\n').slice(0,1000)
    sent.current=text
  }
  const pick=(i,action)=>{const on=chosen.includes(i);return <button className="pk-pick" aria-pressed={on} aria-label={flows[i].name+(on?' ausgewählt':' auswählen')} onClick={action}>{on?<><Check/>Ausgewählt</>:<><Plus/>Auswählen</>}</button>}
  const more=flows[open]
  return <section id="pakete" className="block"><div className="wrap">
    <div className="pk-head">
      <h2>Fertige KI-Workflows für Ihren Betrieb</h2>
      <p>Wählen Sie aus, was zu Ihnen passt, gerne auch mehrere. Wir richten alles für Sie ein.</p>
    </div>
    <div className="pk-shop">
      <div className="pk-grid" ref={grid}>{flows.map(({name,text,fit,View},i)=><article key={name} className={'pk-card'+(chosen.includes(i)?' pk-on':'')}>
        <div className="pk-stage" aria-hidden="true"><View/></div>
        <div className="pk-text">
          <h3>{name}</h3><p>{text}</p><p className="pk-fit">Ideal, wenn {fit}</p>
          <div className="pk-act">{pick(i,()=>toggle(i))}<button className="pk-open" aria-haspopup="dialog" aria-label={'Mehr über '+name} onClick={()=>show(i)}>Mehr erfahren<ChevronRight/></button></div>
        </div>
      </article>)}</div>
      <aside className="pk-side"><div>
        <h3>Ihre Auswahl</h3>
        {chosen.length?<ul>{sorted.map(i=><li key={i}><Check/><span>{flows[i].name}</span><button aria-label={flows[i].name+' entfernen'} onClick={()=>toggle(i)}><X/></button></li>)}</ul>
          :<p>Noch nichts ausgewählt. Unsicher, was zu Ihnen passt? Wir beraten Sie kostenlos.</p>}
        <a className="btn" href="#kontakt" onClick={ask}>{chosen.length?'Auswahl anfragen':'Erstgespräch anfragen'}<ArrowUpRight/></a>
      </div></aside>
    </div>
    {chosen.length>0&&<div className="pk-bar">
      <p aria-live="polite"><b>{chosen.length} ausgewählt</b><span>{sorted.map(i=>flows[i].name).join(', ')}</span></p>
      <a className="btn" href="#kontakt" onClick={ask}>Auswahl anfragen<ArrowUpRight/></a>
    </div>}
  </div>
  <dialog className="pk-more" ref={dialog} aria-labelledby="pk-title" onCancel={event=>{event.preventDefault();hide()}} onClose={()=>setOpen(-1)} onClick={event=>event.target===event.currentTarget&&hide()}>
    {more&&<div className="pk-sheet" data-play="run">
      <button className="pk-close" aria-label="Schließen" onClick={()=>hide()}><X/></button>
      <div className="pk-stage" aria-hidden="true"><more.View/></div>
      <div className="pk-info">
        <h3 id="pk-title">{more.name}</h3>
        <p>{more.text}</p>
        <h4>{more.label??'So läuft es ab'}</h4>
        <ol>{more.steps.map(([title,detail],n)=><li key={title}><i aria-hidden="true">{n+1}</i><span>{title}<small>{detail}</small></span></li>)}</ol>
        <dl><div><dt>Arbeitet mit</dt><dd>{more.tools}</dd></div><div><dt>Das brauchen wir von Ihnen</dt><dd>{more.need}</dd></div></dl>
      </div>
      <div className="pk-act">{pick(open,()=>chosen.includes(open)?toggle(open):hide(true))}</div>
    </div>}
  </dialog>
  </section>
}
