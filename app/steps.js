import {useState} from 'react'
import {Check} from 'lucide-react'

const work=[['Mitarbeiter einplanen','Excel, Telefon und Nachrichten',9],['Aufträge erfassen','Aus E-Mails abgetippt',7],['Rechnungen prüfen','Von Hand mit der Bestellung verglichen',5],['Berichte erstellen','Zahlen aus drei Programmen kopiert',4]]
const total=work.reduce((sum,[,,hours])=>sum+hours,0)
const choice=[
  ['Behalten','Was gut funktioniert, bleibt.',['Outlook','Excel','DATEV']],
  ['Ergänzen','Nur was wirklich fehlt, kommt dazu.',['KI-Assistent','Digitaler Einsatzplan']],
  ['Weglassen','Was niemand braucht, kostet nichts mehr.',['Doppelte Listen','Ungenutzte Abos']]
]
const morning=[['6:42','Eine Krankmeldung kommt herein.'],['6:43','Die KI schlägt drei Kollegen vor, die frei sind und die Aufgabe beherrschen.'],['6:45','Sie wählen mit einem Klick aus.',true],['6:49','Jana Keller sagt zu. Der Einsatzplan ist angepasst.'],['6:50','Der Kunde weiß, wer heute kommt.']]
const after=[['Üben an echten Aufgaben','Ihr Team arbeitet mit dem neuen Ablauf, bis er sitzt.'],['Anleitung ohne Fachwörter','Jeder kann nachlesen, was zu tun ist.'],['Ein fester Ansprechpartner','Bei Fragen wissen Sie, wen Sie anrufen.'],['Anpassung bei Veränderungen','Ihr Unternehmen verändert sich, der Ablauf zieht mit.']]

const steps=[
  {id:'analyse',title:'Analyse',text:'Wir gehen Ihren Arbeitsalltag durch und halten fest, wo viel von Hand gemacht wird.',
    result:<><strong>{total} Stunden</strong> Handarbeit pro Woche</>,
    body:<ul className="hours">{work.map(([name,how,hours])=><li key={name}><span>{name}<small>{how}</small></span><b>{hours} Std.</b><i style={{'--share':hours/work[0][2]}}/></li>)}</ul>},
  {id:'beratung',title:'Beratung',text:'Sie erfahren, welche Programme Sie brauchen, was sie kosten und womit Sie anfangen sollten.',
    result:'Ihre Programme, einmal aufgeräumt',
    body:<ul className="choice">{choice.map(([name,why,items])=><li key={name}><b>{name}</b><small>{why}</small><div>{items.map(item=><span key={item}>{item}</span>)}</div></li>)}</ul>},
  {id:'automatisierung',title:'Automatisierung',text:'Wir richten den Ablauf ein und testen ihn mit Ihnen, bis er zuverlässig läuft.',
    result:'Ein Mitarbeiter fällt aus. Acht Minuten später ist der Einsatz besetzt.',
    body:<ol className="morning">{morning.map(([time,what,you],i)=><li key={time} className={you?'you':''} style={{'--i':i}}><time>{time}</time><span>{what}</span></li>)}</ol>},
  {id:'einweisung',title:'Einweisung und Betreuung',text:'Ihr Team lernt den neuen Ablauf in Ruhe kennen. Danach bleiben wir für Sie erreichbar.',
    label:'Das bekommen Sie',result:'Ihr Team kommt damit zurecht',
    body:<ul className="after">{after.map(([name,what])=><li key={name}><Check aria-hidden="true"/><span>{name}<small>{what}</small></span></li>)}</ul>}
]

export default function Steps(){
  const [active,select]=useState('analyse')
  return <section id="arbeitsweise" className="wrap block">
    <em>So arbeiten wir</em><h2>Von der ersten Analyse bis zum fertigen Ablauf.</h2>
    <div className="steps">
      {steps.map(({id,title,text,label='Beispiel',result,body},i)=>{
        const open=id===active
        return <article key={id} className={open?'open':''}>
          <div className="step">
            <i aria-hidden="true">{i+1}</i>
            <h3><button aria-expanded={open} aria-controls={'ergebnis-'+id} onClick={()=>select(id)}>{title}</button></h3>
            <p>{text}</p>
          </div>
          <div className="result" id={'ergebnis-'+id} hidden={!open}>
            <div className="sheet"><small>{label}</small><h4>{result}</h4>{body}</div>
          </div>
        </article>
      })}
    </div>
  </section>
}
