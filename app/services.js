import {useEffect,useRef} from 'react'

// A note appears at its second of the scene, some leave again. At rest, those that stay are visible.
const services=[
  {id:'prozesse',title:'Prozessautomatisierung',text:'Eine Bestellung geht ein, und der Rest folgt von allein: Das Lager weiß Bescheid, der Versand ist angemeldet, die Rechnung geschrieben.'},
  {id:'telefon',title:'KI-Assistent für Telefon und Chat',text:'Er beantwortet Fragen und vereinbart Termine, auch nach Feierabend. Schwierige Fälle gibt er an Ihr Team weiter.',
    notes:[[.7,'ask','Haben Sie am Freitag noch einen Termin frei?'],[3.1,'reply','Ja, um 10 Uhr. Soll ich ihn für Sie eintragen?']]},
  {id:'wissen',title:'Firmenwissen auf Abruf',text:'Ihr Team stellt eine Frage. Die KI sucht die Antwort in Ihren Unterlagen und nennt die Quelle.',
    notes:[[1,'ask','Wie oft muss Pumpe 4 gewartet werden?'],[3.6,'reply','Alle sechs Monate. Handbuch, Seite 34.']]},
  {id:'pruefung',title:'Qualitätsprüfung per Kamera',text:'Die KI sieht sich jedes Teil an. Fällt ihr ein Fehler auf, meldet sie ihn sofort.',
    notes:[[5.7,'alarm','Drei Zähne fehlen']]},
  {id:'bedarf',title:'Vorausschauende Bestellung',text:'Die KI erkennt an Ihren Verkaufszahlen, was bald ausgeht, und bereitet die Nachbestellung vor.',
    notes:[[2.4,'ask','Der Vorrat reicht noch vier Tage.',4.5],[4.8,'reply','Bestellung liegt zur Freigabe bereit.']]}
]
const REST=.6

export default function Services(){
  const grid=useRef(null)
  useEffect(()=>{
    const calm=matchMedia('(prefers-reduced-motion: reduce)')
    const tiles=[...grid.current.children].map(tile=>({tile,canvas:tile.querySelector('canvas'),notes:[...tile.querySelectorAll('[data-from]')],time:0,playing:false,seen:false}))
    let scenes,loading=false,cancelled=false,frame=0,last=0,wait=0,next=0,slow=0
    const show=(item,time)=>{
      scenes.draw(tiles.indexOf(item),item.canvas,time)
      item.notes.forEach(note=>note.classList.toggle('off',time>.12?time<+note.dataset.from||time>+note.dataset.to:!!note.dataset.to))
    }
    const rest=item=>{item.time=0;item.playing=false;show(item,0)}
    const play=item=>{if(scenes&&!calm.matches&&slow<30)item.playing=true}
    const tick=now=>{
      const gap=now-(last||now),delta=Math.min(.05,gap/1000);last=now
      // Too slow for live 3D: the pictures stay still.
      slow=gap>70?slow+1:Math.max(0,slow-1)
      if(slow>=30){tiles.forEach(rest);return}
      const busy=tiles.filter(item=>item.playing)
      busy.forEach(item=>{
        item.time+=delta
        if(item.time>=scenes.lengths[tiles.indexOf(item)])rest(item)
        else if(item.seen)show(item,item.time)
      })
      // Otherwise one picture after the other, only those on screen.
      if(busy.length)wait=REST
      else if((wait-=delta)<=0){
        for(let i=0;i<tiles.length;i++){
          const item=tiles[(next+i)%tiles.length]
          if(item.seen){play(item);next=(next+i+1)%tiles.length;break}
        }
      }
      frame=requestAnimationFrame(tick)
    }
    const sync=()=>{
      cancelAnimationFrame(frame);last=0
      if(!scenes)return
      if(calm.matches)tiles.forEach(rest)
      else if(slow<30&&tiles.some(item=>item.seen))frame=requestAnimationFrame(tick)
    }
    async function load(){
      if(loading||calm.matches)return
      loading=true
      try{
        const {createServices}=await import('./services-scene')
        if(cancelled)return
        const made=await createServices()
        if(cancelled)return made.dispose()
        scenes=made
        tiles.forEach(rest)
        grid.current.classList.add('live')
        sync()
      }catch(error){console.warn('Animation nicht verfügbar, Standbilder bleiben stehen.',error)}
    }
    const near=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){near.disconnect();load()}},{rootMargin:'600px'})
    const view=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{tiles.find(item=>item.tile===entry.target).seen=entry.isIntersecting})
      sync()
    },{threshold:.6})
    const size=new ResizeObserver(()=>{if(scenes)tiles.forEach(item=>show(item,item.time))})
    const change=()=>{load();sync()}
    const enter=tiles.map(item=>()=>play(item))
    near.observe(grid.current);size.observe(grid.current)
    tiles.forEach((item,i)=>{view.observe(item.tile);item.tile.addEventListener('pointerenter',enter[i])})
    calm.addEventListener('change',change)
    return ()=>{
      cancelled=true;cancelAnimationFrame(frame)
      near.disconnect();view.disconnect();size.disconnect()
      tiles.forEach((item,i)=>item.tile.removeEventListener('pointerenter',enter[i]))
      calm.removeEventListener('change',change)
      scenes?.dispose()
    }
  },[])
  return <section id="moeglichkeiten" className="wrap block">
    <div className="intro">
      <div><em>Was mit KI möglich ist</em><h2>KI-Automatisierung für Ihren ganzen Betrieb.</h2></div>
      <p>Ob im Lager, in der Fertigung, am Telefon oder im Büro: Wir planen die Lösung, richten sie ein und betreuen sie danach weiter.</p>
    </div>
    <div className="services" ref={grid}>
      {services.map(({id,title,text,notes=[]})=><article key={id} className={id}>
        <h3>{title}</h3><p>{text}</p>
        <div className="scene" aria-hidden="true">
          <img src={'/leistungen/'+id+'.webp'} alt="" loading="lazy"/><canvas/>
          {notes.map(([from,kind,note,to])=><span key={note} className={kind+(to?' off':'')} data-from={from} data-to={to}>{note}</span>)}
        </div>
      </article>)}
    </div>
  </section>
}
