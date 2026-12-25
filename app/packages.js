import {useEffect,useRef,useState} from 'react'
import {flushSync} from 'react-dom'
import {ArrowUpRight,Check,ChevronRight,FileText,Phone,Plus,X} from 'lucide-react'

// Each picture shows the finished result. In the opened sheet it plays how that result comes about, in a loop:
// data-in is the moment a part arrives, data-show the span in which something is only passing through (both 0 to 1).
const Dots=({show})=><u className="pk-dots" data-show={show}><s/><s/><s/></u>
const Call=()=><div className="pk-view pk-call">
  <div className="pk-ring" data-in=".15 pop"><i><Phone/></i><span>KI spricht mit Frau Krüger</span><u>{[8,16,11,20,13,18,9].map((h,i)=><s key={i} data-wave={i} style={{height:h,'--i':i}}/>)}</u></div>
  <div className="pk-paper" data-in=".38"><small>Notiz für Sie</small><b data-in=".46 fade">Heizung ausgefallen</b><span data-in=".54 fade">Bittet heute um Rückruf</span></div>
</div>
const Reply=()=><div className="pk-view pk-mail">
  <div className="pk-paper" data-in=".14"><img src="/logos/outlook.svg" alt=""/><b>Thomas Berger</b><span>Was kostet eine Wartung?</span></div>
  <div className="pk-paper" data-in=".28"><small data-in=".46 fade">Antwort liegt bereit</small><span data-in=".46 fade">Guten Tag Herr Berger, eine Wartung kostet 180 €.</span><Dots show=".31 .45"/>
    <em data-in=".54 pop" data-press=".74">Senden<q data-show=".76 .97"><Check/></q><svg className="pk-hand" data-hand=".6 .82" viewBox="0 0 24 24"><path d="M4 3l16.5 7.2-7 2.4-3 6.9z"/></svg></em></div>
</div>
const Week=()=>{
  let free=0
  return <div className="pk-view pk-week"><div className="pk-paper">
    {['Mo','Di','Mi','Do','Fr'].map((day,i)=><div key={day}><small>{day}</small>{[[1,0,1],[0,1,1],[1,1,0],[1,0,1],[0,1,0]][i].map((busy,n)=>{
      if(i===3&&n===1)return <i key={n}><b data-in=".48 pop">10 Uhr</b></i>
      const at=.16+free*.06
      if(!busy)free++
      return <i key={n} className={busy?'busy':''}>{!busy&&at<.44&&<s data-show={at+' '+(at+.05)}/>}</i>
    })}</div>)}
  </div><div className="pk-tag" data-in=".6"><Check/>Termin für Frau Krüger</div></div>
}
const Quote=()=><div className="pk-view pk-quote"><div className="pk-paper">
  <b>Angebot</b><small>Malerarbeiten, 3 Büros</small>
  <p data-in=".22"><span>120 m² streichen</span><span>1.440 €</span></p><p data-in=".36"><span>Farbe und Material</span><span>380 €</span></p><p data-in=".56"><b>Gesamt</b><b>1.820 €</b></p>
  <Dots show=".42 .55"/>
</div></div>
const Receipt=()=><div className="pk-view pk-bill">
  <div className="pk-slip"><small>Rechnung</small><i/><i/><i/><b>238,00 €</b><u className="pk-scan" data-scan=".14 .54"/></div>
  <ul>{['Holz Meier','238,00 €','12. März'].map((value,i)=><li key={value} data-in={.24+i*.13} style={{'--i':i}}><Check/>{value}</li>)}</ul>
</div>
const Answer=()=><div className="pk-view pk-chat">
  <div data-in=".14">Welchen Rabatt bekommt Firma Berger?</div>
  <div data-in=".28"><strong data-in=".46 fade">5 Prozent ab 1.000 € Auftragswert.</strong><span data-in=".58 fade"><FileText/>Preisliste.pdf, Seite 4</span><Dots show=".31 .45"/></div>
</div>
const Idea=()=><div className="pk-view pk-idea">
  <div className="pk-paper" data-in=".14"><small>Ihre Aufgabe</small><b>Jeden Montag Stundenzettel abtippen</b></div>
  <div className="pk-ring" data-in=".36"><i data-in=".52 pop"><Check/></i><span>Übernimmt jetzt die KI</span></div>
</div>

const LOOP=7600
function play(stage){
  const none={opacity:1,transform:'none'},hidden={rise:{opacity:0,transform:'translateY(14px)'},pop:{opacity:0,transform:'scale(.7)'},fade:{opacity:0,transform:'none'}}
  const parts=new Set(),easing='cubic-bezier(.3,.8,.3,1)'
  const run=(part,frames,options={})=>{parts.add(part);part.animate(frames,{duration:LOOP,iterations:Infinity,...options})}
  const each=(name,use)=>stage.querySelectorAll('[data-'+name+']').forEach(part=>use(part,...part.dataset[name].split(' ').map(value=>isNaN(value)?value:+value)))
  // Starts and ends with the finished picture, so the loop has no visible seam.
  each('in',(part,at,how='rise')=>run(part,[none,{...none,offset:.07},{opacity:0,transform:'none',offset:.11},{...hidden[how],offset:.12},{...hidden[how],offset:at,easing},{...none,offset:at+.07},none]))
  each('show',(part,from,to)=>run(part,[{opacity:0},{opacity:0,offset:from},{opacity:1,offset:from+.025},{opacity:1,offset:to},{opacity:0,offset:Math.min(1,to+.025)},{opacity:0}]))
  each('wave',(part,i)=>run(part,[{transform:'scaleY(1)'},{transform:'scaleY(.35)'}],{duration:480,delay:i*-170,direction:'alternate',easing:'ease-in-out'}))
  each('scan',(part,from,to)=>run(part,[{opacity:0,transform:'translateY(0)'},{opacity:0,transform:'translateY(0)',offset:from},{opacity:1,offset:from+.03},{opacity:1,offset:to-.03},{opacity:0,transform:'translateY(130px)',offset:to},{opacity:0,transform:'translateY(130px)'}]))
  each('hand',(part,from,to)=>run(part,[{opacity:0,transform:'translate(46px,34px)'},{opacity:0,transform:'translate(46px,34px)',offset:from,easing},{opacity:1,transform:'none',offset:from+.11},{opacity:1,transform:'scale(.86)',offset:from+.14},{opacity:1,transform:'none',offset:from+.17},{opacity:1,transform:'none',offset:to},{opacity:0,transform:'none',offset:to+.03},{opacity:0,transform:'none'}]))
  each('press',(part,at)=>run(part,[{scale:1},{scale:1,offset:at-.015},{scale:.93,offset:at},{scale:1,offset:at+.03},{scale:1}]))
  // Stops softly in the finished picture, which is the one on the card.
  return ()=>parts.forEach(part=>{
    const {opacity,transform}=getComputedStyle(part)
    part.getAnimations().forEach(move=>move.cancel())
    part.animate([{opacity,transform},{}],140)
  })
}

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
  {name:'Eigene KI-Lösung',View:Idea,text:'Ihre Aufgabe ist nicht dabei? Erzählen Sie uns davon, wir entwickeln die passende Automatisierung.',fit:'eine Arbeit jede Woche wiederkommt.',label:'So gehen wir vor',
    steps:[['Sie erzählen uns davon','Welche Arbeit kostet Sie jede Woche Zeit?'],['Wir schlagen eine Lösung vor','Sie wissen vorher, was sie kostet und was sie bringt.'],['Wir richten sie ein','Und testen sie mit Ihnen, bis alles läuft.']],
    tools:'Ihren vorhandenen Programmen',need:'Ein Gespräch, in dem Sie uns den Ablauf zeigen'}
]

const px=n=>Math.round(n*10)/10+'px'
const inset=(outer,inner)=>[inner.top-outer.top,outer.right-inner.right,outer.bottom-inner.bottom,inner.left-outer.left].map(px).join(' ')

// The card becomes the sheet: its picture glides to its new place, the white surface grows with it, the text follows.
// Backwards it is the same motion and ends exactly on the card. The header is never covered on the way.
function morph(card,dialog,back){
  const $=name=>dialog.querySelector('.pk-'+name),box=element=>element.getBoundingClientRect()
  const frame=$('frame'),sheet=$('sheet'),stage=$('sheet .pk-stage'),info=$('info'),scroll=$('scroll'),scrolled=scroll.scrollTop
  const picture=card.querySelector('.pk-stage'),bar=document.querySelector('.pk-bar')
  sheet.classList.add('pk-moving')
  const from=box(card),to=box(sheet),small=box(picture),large=box(stage),fit=box($('same')),header=box(document.querySelector('.bar')).bottom
  const x=Math.round(small.left)-(fit.left+fit.right-small.width)/2,y=Math.round(small.top)-(fit.top+fit.bottom-small.height)/2
  // The words of the card fade out where they stand, the selection bar steps aside.
  const copy=(element,parent)=>{
    const at=box(element),ghost=element.cloneNode(true)
    ghost.classList.add('pk-ghost')
    Object.assign(ghost.style,{left:px(at.left),top:px(at.top),width:px(at.width),height:px(at.height),visibility:'visible'})
    parent.append(ghost)
    return ghost
  }
  const words=copy(card.querySelector('.pk-text'),$('back')),strip=bar?.offsetHeight?copy(bar,dialog):null
  words.querySelector('h3').style.font=getComputedStyle(card.querySelector('h3')).font
  card.style.visibility='hidden'
  if(strip)bar.style.visibility='hidden'
  // On phones the text may be scrolled. What was out of view stays out of view.
  const view=box(scroll).height?box(scroll):to,head=px(scrolled)
  const over=element=>px(Math.max(0,view.top+scrolled-box(element).top)),cut=px(Math.max(0,box(info).bottom-scrolled-view.bottom))
  const timing={duration:back?360:460,easing:'cubic-bezier(.3,.75,.15,1)',direction:back?'reverse':'normal',fill:'both'}
  const linear={...timing,easing:'linear'},ring=getComputedStyle(card).boxShadow
  frame.style.clipPath=`inset(${px(header)} 0px 0px)`
  const moves=[
    $('dim').animate([{opacity:0},{opacity:1}],linear),
    $('back').animate([{inset:inset(to,from),borderRadius:'24px',boxShadow:card.classList.contains('pk-on')?ring:'0 0 0 0 #0000'},{inset:'0px',borderRadius:'28px',boxShadow:'0 0 0 0 #0000'}],timing),
    stage.animate([{transform:`translate(${px(x)},${px(y)})`,clipPath:`inset(${inset({left:large.left+x,right:large.right+x,top:large.top+y,bottom:large.bottom+y},small)} round 15px)`},{transform:`translate(0px,-${head})`,clipPath:`inset(${over(stage)} 0px 0px 0px round 15px)`}],timing),
    $('same').animate([{scale:1},{scale:getComputedStyle($('same')).scale}],timing),
    words.animate([{opacity:1},{opacity:0,offset:.22},{opacity:0}],linear),
    info.animate([{opacity:0,transform:`translateY(${px(14-scrolled)})`,clipPath:`inset(${over(info)} 0px ${cut} 0px)`},{opacity:0,transform:`translateY(${px(14-scrolled)})`,offset:.38},{opacity:1,transform:`translateY(-${head})`,clipPath:`inset(${over(info)} 0px ${cut} 0px)`}],linear),
    ...[$('sheet>.pk-act'),$('close')].map(part=>part.animate([{opacity:0},{opacity:0,offset:.55},{opacity:1}],linear))
  ]
  if(strip)moves.push(strip.animate([{transform:'none'},{transform:`translateY(${px(innerHeight-box(strip).top+20)})`}],timing))
  return Promise.all(moves.map(move=>move.finished)).then(()=>{
    // Back on the card, the sheet hands over softly, because browsers round half pixels differently while something moves.
    if(!back)return
    card.style.visibility=''
    moves.push(sheet.animate([{opacity:1},{opacity:0}],{duration:110,fill:'both'}))
    return moves.at(-1).finished
  }).catch(()=>{}).then(()=>()=>{
    moves.forEach(move=>move.cancel())
    words.remove()
    strip?.remove()
    frame.style.clipPath=''
    sheet.classList.remove('pk-moving')
    scroll.scrollTop=scrolled
    if(back){card.style.visibility='';if(bar)bar.style.visibility=''}
  })
}

export default function Packages(){
  const grid=useRef(null),dialog=useRef(null),sent=useRef(''),moving=useRef(false),stop=useRef(null)
  const [chosen,choose]=useState([]),[open,setOpen]=useState(-1)
  // Without JavaScript the finished pictures are visible. With it the result is added once, when it comes into view.
  useEffect(()=>{
    const cards=[...grid.current.querySelectorAll('.pk-card')]
    const io=new IntersectionObserver(entries=>entries.forEach(({isIntersecting,target})=>{if(isIntersecting){target.dataset.play='run';io.unobserve(target)}}),{threshold:.35})
    cards.forEach(card=>{if(card.getBoundingClientRect().top>innerHeight)card.dataset.play='wait';io.observe(card)})
    return ()=>io.disconnect()
  },[])
  const toggle=i=>choose(list=>list.includes(i)?list.filter(item=>item!==i):[...list,i])
  const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
  const show=async i=>{
    if(moving.current||open>=0)return
    // The page must not jump sideways when its scrollbar disappears behind the sheet.
    document.documentElement.style.setProperty('--scrollbar',innerWidth-document.documentElement.clientWidth+'px')
    flushSync(()=>setOpen(i))
    // The picture keeps the size and colour it has on the card.
    const card=grid.current.children[i],picture=card.querySelector('.pk-stage'),stage=dialog.current.querySelector('.pk-stage')
    stage.style.cssText=`--fit-w:${picture.clientWidth}px;--fit-h:${picture.clientHeight}px;background:${getComputedStyle(picture).backgroundColor}`
    dialog.current.showModal()
    // The browser would focus the button, and Safari outlines it even after a click. The title is the better start for screen readers too.
    dialog.current.querySelector('#pk-title').focus({preventScroll:true})
    // Where the sheet has more room than the card, the picture grows.
    const view=picture.querySelector('.pk-view'),{paddingLeft}=getComputedStyle(view)
    stage.style.setProperty('--grow',Math.min(1.25,Math.max(1,(stage.clientWidth-56)/(view.clientWidth-2*parseFloat(paddingLeft)))))
    if(calm())return
    moving.current=true
    const done=await morph(card,dialog.current)
    done()
    stop.current=play(stage)
    moving.current=false
  }
  const hide=async pick=>{
    if(moving.current||open<0)return
    const card=grid.current.children[open]
    if(pick)flushSync(()=>toggle(open))
    if(!calm()){
      moving.current=true
      stop.current?.()
      const done=await morph(card,dialog.current,true)
      dialog.current.close()
      done()
      moving.current=false
    }else dialog.current.close()
    setOpen(-1)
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
      <h2>KI-Workflows, startklar für Ihr Unternehmen</h2>
      <p>Wählen Sie aus, was zu Ihnen passt, gerne auch mehrere. Wir richten alles für Sie ein.</p>
    </div>
    <div className="pk-shop">
      <div className="pk-grid" ref={grid}>{flows.map(({name,text,fit,View},i)=><article key={name} className={'pk-card'+(chosen.includes(i)?' pk-on':'')}>
        <div className="pk-stage" aria-hidden="true"><View/></div>
        <div className="pk-text">
          <h3>{name}</h3><p>{text}</p><p className="pk-fit">Ideal, wenn {fit}</p>
          <div className="pk-act">{pick(i,()=>toggle(i))}<button className="pk-open" aria-haspopup="dialog" aria-label={'Mehr über '+name} onClick={()=>show(i)}>Mehr erfahren<ChevronRight/></button></div>
        </div>
      </article>)}
        <div className="pk-ask"><h3>Unsicher, was zu Ihnen passt?</h3><p>Im kostenlosen Erstgespräch schauen wir gemeinsam, wo die KI Ihnen am meisten Arbeit abnimmt.</p><a className="btn" href="#kontakt">Erstgespräch anfragen<ArrowUpRight/></a></div>
      </div>
      <aside className="pk-side"><div>
        <h3>Ihre Auswahl</h3>
        {chosen.length?<ul>{sorted.map(i=><li key={i}><Check/><span>{flows[i].name}</span><button aria-label={flows[i].name+' entfernen'} onClick={()=>toggle(i)}><X/></button></li>)}</ul>
          :<p>Noch leer. Klicken Sie bei einer Karte auf „Auswählen“, dann erscheint sie hier.</p>}
        {chosen.length>0&&<a className="btn" href="#kontakt" onClick={ask}>Auswahl anfragen<ArrowUpRight/></a>}
      </div></aside>
    </div>
    {chosen.length>0&&<div className="pk-bar">
      <p aria-live="polite"><b>{chosen.length} ausgewählt</b><span>{sorted.map(i=>flows[i].name).join(', ')}</span></p>
      <a className="btn" href="#kontakt" onClick={ask}>Auswahl anfragen<ArrowUpRight/></a>
    </div>}
  </div>
  <dialog className="pk-more" ref={dialog} aria-labelledby="pk-title" onCancel={event=>{if(event.cancelable){event.preventDefault();hide()}}} onClose={()=>{if(!moving.current)setOpen(-1)}}>
    <div className="pk-dim" onClick={()=>hide()}/>
    {more&&<div className="pk-frame" onClick={event=>event.target===event.currentTarget&&hide()}><div className="pk-sheet">
      <div className="pk-back"/>
      <div className="pk-scroll">
        <div className="pk-stage" aria-hidden="true"><div className="pk-same"><more.View/></div></div>
        <div className="pk-info">
          <h3 id="pk-title" tabIndex={-1}>{more.name}</h3>
          <p>{more.text}</p>
          <h4>{more.label??'So läuft es ab'}</h4>
          <ol>{more.steps.map(([title,detail],n)=><li key={title}><i aria-hidden="true">{n+1}</i><span>{title}<small>{detail}</small></span></li>)}</ol>
          <dl><div><dt>Arbeitet mit</dt><dd>{more.tools}</dd></div><div><dt>Das brauchen wir von Ihnen</dt><dd>{more.need}</dd></div></dl>
        </div>
      </div>
      <div className="pk-act">{pick(open,()=>chosen.includes(open)?toggle(open):hide(true))}</div>
      <button className="pk-close" aria-label="Schließen" onClick={()=>hide()}><X/></button>
    </div></div>}
  </dialog>
  </section>
}
