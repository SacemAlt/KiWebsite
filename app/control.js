import {useEffect,useRef,useState} from 'react'
import {Check,Sparkles} from 'lucide-react'

const rules=[
  ['Datenschutz nach DSGVO','Vor dem Start legen wir mit Ihnen fest, welche Daten die KI nutzt und wer darauf zugreifen darf.'],
  ['Rückfrage, wenn etwas fehlt','Ist eine Angabe unklar, hält der Ablauf an und fragt Ihr Team.'],
  ['Protokoll über jeden Schritt','Sie können jederzeit nachsehen, was die KI wann erledigt hat.']
]
const checks=[['Bestellung suchen','Bestellung gefunden'],['Garantie prüfen','Garantie gilt noch'],['Lager prüfen','Ersatz auf Lager']]
const wins=['Kundin glücklich','Zeit gespart','Alles protokolliert']
const answer='Guten Tag Frau Brandt, das tut uns leid. Wir schicken Ihnen kostenlos eine neue Lampe. Sie kommt am Donnerstag bei Ihnen an.'.split(' ')

const Tick=()=><svg className="tick" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.8l4.6 4.6L19 7.6"/></svg>

// Without the class "loop" the finished state is visible: without JavaScript and with reduced motion.
function Reply(){
  const stage=useRef(null)
  const [state,set]=useState('')
  useEffect(()=>{
    set('loop')
    const io=new IntersectionObserver(([entry])=>set(entry.isIntersecting?'loop':'loop paused'),{threshold:.35})
    io.observe(stage.current)
    return ()=>io.disconnect()
  },[])
  return <div className={'desk '+state} ref={stage} role="img" aria-label="Beispiel: Eine Kundin meldet eine kaputte Lampe. Die KI findet die Bestellung, prüft Garantie und Lager und schreibt eine Antwort. Verschickt wird sie erst, wenn ein Mensch auf Senden klickt. Die Kundin ist glücklich, Zeit ist gespart und alles ist protokolliert.">
    <div className="thread">
      <div className="inbox">
        <span className="face">SB</span>
        <div><strong>Sabine Brandt<small>09:12</small></strong><p>Guten Tag, die Lampe ist leider kaputt angekommen. Was kann ich tun?</p></div>
      </div>
      <div className="trail">{checks.map(([doing,done],i)=><div key={done} style={{'--i':i}}>
          <span className="node"><svg className="load" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7.5" pathLength="100"/></svg><Tick/></span>
          <span className="label"><span>{doing}</span><span>{done}</span></span>
        </div>)}</div>
      <div className="answer">
        <div className="status">
          <span className="writing"><Sparkles/>KI schreibt die Antwort</span>
          <span className="waiting"><Sparkles/>Entwurf wartet auf Sie</span>
          <span className="sent"><Check/>Gesendet um 09:13</span>
        </div>
        <p>{answer.map((word,i)=><span key={i} style={{'--i':i}}>{word} </span>)}</p>
        <div className="choice-row">
          <span className="edit">Ändern</span>
          <span className="approve">
            <span className="press"><span>Senden</span><span><Check/>Gesendet</span></span>
            <span className="hand"><svg viewBox="0 0 24 24"><path d="M4 3l16.5 7.2-7 2.4-3 6.9z"/></svg>Sie</span>
          </span>
        </div>
      </div>
    </div>
    <div className="success">
      <span className="bigtick"><Tick/></span>
      <strong>Erfolgreich erledigt</strong>
      <div className="wins">{wins.map((win,i)=><span key={win} style={{'--i':i}}><span className="node"><Tick/></span>{win}</span>)}</div>
    </div>
  </div>
}

export default function Control(){
  return <section id="kontrolle" className="wrap">
    <div className="sheetcard">
      <div className="promise">
        <h2>Die KI arbeitet. Sie&nbsp;entscheiden.</h2>
        <p>Fachleute nennen das <strong>Human in the Loop</strong>: Die KI erledigt die Vorarbeit, und bei allem Wichtigen haben Sie das letzte Wort. Wo die Grenze liegt, legen Sie selbst fest.</p>
        <ul>{rules.map(([name,text])=><li key={name}><h3>{name}</h3><p>{text}</p></li>)}</ul>
      </div>
      <Reply/>
    </div>
  </section>
}
