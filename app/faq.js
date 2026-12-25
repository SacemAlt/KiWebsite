import {useState} from 'react'
import {ChevronDown} from 'lucide-react'

// Ordered the way doubts come up before an inquiry: money, time, effort, fit, data, mistakes, customers, afterwards.
const questions=[
  ['Was kostet eine KI-Automatisierung?','Das hängt davon ab, was die KI übernehmen soll und welche Programme dazugehören. Das Erstgespräch ist kostenlos. Danach bekommen Sie ein Angebot, in dem die einmaligen und die laufenden Kosten stehen. Erst dann entscheiden Sie.'],
  ['Wie lange dauert es, bis alles läuft?','Das hängt von der Aufgabe ab. Eine einzelne Automatisierung ist schneller eingerichtet als eine Lösung für mehrere Bereiche. Wir fangen mit einer Aufgabe an, damit Sie früh etwas davon haben. Den Zeitplan bekommen Sie zusammen mit dem Angebot.'],
  ['Was müssen wir selbst dafür tun?','Sie zeigen uns, wie die Arbeit heute läuft, und geben uns ein paar Beispiele, etwa alte Angebote oder typische E-Mails. Um die Technik kümmern wir uns. Vorkenntnisse brauchen Sie nicht.'],
  ['Können wir unsere Programme behalten?','In den meisten Fällen ja. Die KI arbeitet mit dem, was Sie schon haben, zum Beispiel Outlook, Excel oder DATEV. Ob Ihre Programme sich verbinden lassen, prüfen wir, bevor Sie etwas beauftragen.'],
  ['Was passiert mit unseren Daten?','Vor dem Start legen wir mit Ihnen fest, welche Daten die KI nutzt, wo sie gespeichert werden und wer darauf zugreifen darf. Dazu schließen wir einen Vertrag zur Auftragsverarbeitung, wie ihn die DSGVO verlangt. Zum Testen reichen Beispieldaten.'],
  ['Was ist, wenn die KI einen Fehler macht?','Bei allem Wichtigen haben Sie das letzte Wort: Ein Angebot zum Beispiel geht erst raus, wenn Sie zugestimmt haben. Ist eine Angabe unklar, hält der Ablauf an und fragt Ihr Team. Im Protokoll sehen Sie jederzeit, was die KI erledigt hat.'],
  ['Merken unsere Kunden, dass eine KI antwortet?','Ja. Am Telefon und im Chat sagt die KI gleich zu Beginn, dass sie eine KI ist. Das schreibt die EU seit August 2026 vor. Dafür bekommen Ihre Kunden auch dann eine Antwort, wenn Sie gerade unterwegs sind.'],
  ['Wer hilft uns, wenn sich später etwas ändert?','Wir bleiben Ihr Ansprechpartner. Kommen neue Preise, ein neues Programm oder neue Mitarbeiter dazu, passen wir den Ablauf an. Was die Betreuung kostet, steht schon im Angebot.']
]

export default function Faq(){
  const [open,setOpen]=useState(0)
  // Only one answer is open. When a long one above closes, the question just tapped must not slide under the header.
  const toggle=(i,button)=>{
    setOpen(open===i?-1:i)
    if(open===i)return
    const end=performance.now()+600
    const hold=now=>{
      const hidden=button.getBoundingClientRect().top-document.querySelector('.bar').offsetHeight-12
      if(hidden<0)scrollBy({top:hidden,behavior:'instant'})
      if(now<end)requestAnimationFrame(hold)
    }
    requestAnimationFrame(hold)
  }
  return <section id="fragen" className="block"><div className="wrap">
    <div className="fq-head">
      <h2>Häufige Fragen</h2>
      <p>Ihre Frage ist nicht dabei? Schreiben Sie sie einfach unten ins Formular.</p>
    </div>
    <div className="fq-list">
      {questions.map(([question,answer],i)=>{
        const on=open===i
        return <div key={question} className={'fq-item'+(on?' fq-open':'')}>
          <h3><button aria-expanded={on} aria-controls={'antwort-'+i} onClick={event=>toggle(i,event.currentTarget)}>{question}<i><ChevronDown/></i></button></h3>
          <div className="fq-answer" id={'antwort-'+i}><p>{answer}</p></div>
        </div>
      })}
    </div>
  </div></section>
}
