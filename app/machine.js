import {useEffect,useRef,useState} from 'react'
import {Matrix4,Euler} from 'three'
import {Check,Play,Pause,RotateCcw,MousePointer2,CalendarDays,TriangleAlert} from 'lucide-react'

const chapters=[
  {
    name:'Angebote',title:'Das Angebot ist schon geschrieben.',
    before:'Sobald eine Anfrage eingeht, entsteht aus den Kundendaten und Ihrer Preisliste ein Angebot.',
    captions:['Die Praxis Weber fragt nach zwölf Stühlen.','Der Preis wird automatisch eingesetzt.','Sie müssen das Angebot nur noch prüfen.'],
    outcome:'Sie geben das Angebot frei. Das Abtippen entfällt.'
  },
  {
    name:'Termine',title:'Ein Termin ohne Hin und Her.',
    before:'Ihre Kunden buchen direkt eine freie Zeit. Die Bestätigung und die Erinnerung am Vortag gehen automatisch raus.',
    captions:['Frau Sommer sieht nur freie Zeiten.','Sie wählt Dienstag um 10 Uhr.','Der Termin steht in beiden Kalendern.'],
    outcome:'Beide Seiten bekommen automatisch eine Erinnerung.'
  },
  {
    name:'Rechnungen',title:'Der falsche Betrag fällt sofort auf.',
    before:'Jede Rechnung wird mit der Bestellung verglichen. Ihr Team schaut nur dort genauer hin, wo etwas nicht stimmt.',
    captions:['Eine Rechnung über 980 € geht ein.','Bestellt wurde für 890 €.','Ihr Team sieht sofort, dass 90 € zu viel berechnet wurden.'],
    outcome:'Ihr Team prüft gezielt die Abweichung von 90 €.'
  }
]

// All choreography uses the same 15-second clock, including the pause control.
function pose(x,y,z){
  const matrix=new Matrix4().makeRotationFromEuler(new Euler(x,y,z))
  return 'matrix3d('+matrix.elements.join(',')+')'
}
const camera={'--first':pose(.14,-.24,-.055),'--second':pose(.04,.16,.047),'--last':pose(-.035,-.08,-.012)}

function Quote(){
  return <div className="paper quote">
    <div className="original">
      <small>Kontaktformular</small><h4>Neue Anfrage</h4>
      <div className="message">„Bitte schicken Sie uns ein Angebot für <b>12 Bürostühle.</b>“</div>
      
    </div>
    <h4 className="client">Praxis Weber</h4>
    <div className="quotation">
      <small>Angebot Nr. 104</small><div className="client-space"/>
      <div className="row head"><span>Artikel</span><span>Anzahl</span><span>Preis</span></div>
      <div className="row"><span>Bürostuhl</span><span>12</span><span className="price">150 €</span></div>
      <div className="sum"><span>Summe netto</span><b>1.800 €</b></div>
    </div>
    <div className="lookup"><small>Ihre Preisliste</small><div>Bürostuhl <b>150 €</b></div></div>
    <div className="scan"/>
    <div className="seal"><Check/>Bereit zur Freigabe</div>
  </div>
}
function Booking(){
  return <div className="paper booking">
    <small>Wartung vor Ort</small><h4>Dienstag, 16. Juni</h4>
    <div className="slots">{['08:30','10:00','13:30','15:00'].map(t=><b key={t}>{t}</b>)}</div>
    <MousePointer2 className="cursor"/>
    <div className="diary">
      <div>09:00</div><div>10:00</div><div>11:00</div>
      <strong>Wartung bei Frau Sommer</strong>
    </div>
    <div className="seal"><CalendarDays/>Termin bestätigt</div>
  </div>
}
function Audit(){
  return <div className="paper audit">
    <small>Lieferung Nr. 827</small><h4>Rechnung</h4>
    <div className="compare"><span>Rechnungsbetrag</span><b>980 €</b></div>
    <div className="compare order"><span>Bestellwert</span><b>890 €</b></div>
    <div className="difference"><TriangleAlert/>90 € zu viel berechnet</div>
    <div className="scan"/>
    <div className="seal">Freigabe gestoppt</div>
  </div>
}
const films=[Quote,Booking,Audit]
export default function Cinema(){
  const ref=useRef(null)
  const [chapter,select]=useState(0),[take,restart]=useState(0)
  const [playing,play]=useState(true),[visible,show]=useState(false)
  const [reduced,reduce]=useState(false)
  useEffect(()=>{
    const mq=matchMedia('(prefers-reduced-motion: reduce)')
    const sync=()=>{reduce(mq.matches);play(!mq.matches);restart(t=>t+1)}
    sync()
    mq.addEventListener('change',sync)
    const io=new IntersectionObserver(([entry])=>show(entry.isIntersecting),{threshold:.25})
    io.observe(ref.current)
    return ()=>{io.disconnect();mq.removeEventListener('change',sync)}
  },[])
  const Film=films[chapter]
  function choose(i){select(i);restart(t=>t+1);if(!reduced)play(true)}
  return <section id="beispiele" className="wrap block">
    <em>Automatisierung in der Praxis</em>
    <h2>Diese Arbeit können Sie abgeben.</h2>
    <div id="vorfuehrung" ref={ref} className={'screen'+(reduced?' still':'')} style={{...camera,'--state':visible&&playing?'running':'paused'}}>
      <div className="switcher">
        {chapters.map(({name},i)=><button key={i} aria-pressed={i===chapter} onClick={()=>choose(i)}><span>0{i+1}</span> {name}</button>)}
      </div>
      <div className="reel" key={take}>
        <div className="scripts">{chapters.map((item,i)=><div className="narration" key={i} hidden={i!==chapter}>
          <h3>{item.title}</h3>
          <p>{item.before}</p>
          <div className="captions">{item.captions.map((text,i)=><div key={i}>{text}</div>)}</div>
          <span className="accessible">{item.outcome}</span>
        </div>)}</div>
        <div className="visual" aria-hidden="true"><Film/></div>
        <div className="controls">
          <button aria-label={playing?'Pause':'Abspielen'} onClick={()=>{if(reduced){reduce(false);choose(chapter)}play(!playing)}}>{playing?<Pause/>:<Play/>}</button>
          <div className="track"><div onAnimationEnd={()=>choose((chapter+1)%chapters.length)}/></div>
          <button aria-label="Beispiel wiederholen" onClick={()=>{reduce(false);play(true);choose(chapter)}}><RotateCcw/></button>
        </div>
      </div>
    </div>
    <div className="breadth"><p>Auch für Lager, Personal und Kundenservice bauen wir passende Abläufe. Sie sagen uns, was sich wiederholt. Wir kümmern uns um die Umsetzung.</p><a href="#kontakt">Meine Aufgabe besprechen ↗</a></div>
  </section>
}


