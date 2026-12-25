'use client'
import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import Link from 'next/link'
import Brand from './brand'
import glide from './glide'

// In the order of the page, so the marked link moves from left to right while scrolling.
// A third entry is the last section that still belongs to the link: it stays marked until there.
const links=[['leistungen','Leistungen','kosten'],['arbeitstag','KI im Alltag'],['pakete','KI-Workflows','kontrolle'],['arbeitsweise','So arbeiten wir'],['fragen','Häufige Fragen'],['kontakt','Kontakt']]
// The section a visitor on another page has chosen. The start page opens at the top and glides there.
let coming=''
// On the other pages home is '/': there the links lead back to the section on the start page.
export default function Header({home=''}){
  const Tag=home?Link:'a'
  const to=id=>home?{href:home+'#'+id,scroll:false,onNavigate:()=>{coming=id}}:{href:'#'+id}
  const [open,toggle]=useState(false),[solid,setSolid]=useState(false),[active,setActive]=useState('')
  const button=useRef(null)
  const close=()=>toggle(false)
  // Layout effect: it has to end before the sections disappear, when the visitor opens another page.
  useLayoutEffect(()=>{
    let stop
    const mark=()=>home||setActive(links.find(([id,,last=id])=>{
      const {top}=document.getElementById(id).getBoundingClientRect(),{bottom}=document.getElementById(last).getBoundingClientRect(),line=innerHeight*.35
      return top<=line&&bottom>line
    })?.[0]??'')
    const scroll=()=>{
      setSolid(scrollY>8)
      if(!stop)mark()
    }
    // A jump marks its target at once. The sections it passes on the way stay unmarked.
    const travel=(target,id)=>{
      stop?.()
      setActive(links.some(([link])=>link===id)?id:'')
      stop=glide(target,'#'+id,()=>{stop=null;mark()})
    }
    const jump=e=>{
      const hash=e.target.closest('a[href^="#"]')?.hash,id=hash?.slice(1),target=id&&document.getElementById(id)
      if(!target||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
      e.preventDefault()
      travel(target,id)
    }
    scroll()
    if(!home&&coming){
      scrollTo({top:0,behavior:'instant'})
      travel(document.getElementById(coming),coming)
      // Not at once: in development React runs this effect twice in a row.
      queueMicrotask(()=>{coming=''})
    }
    addEventListener('scroll',scroll,{passive:true})
    document.addEventListener('click',jump)
    return ()=>{
      stop?.();removeEventListener('scroll',scroll)
      document.removeEventListener('click',jump)
    }
  },[home])
  useEffect(()=>{
    if(!open)return
    const main=document.querySelector('main'),root=document.documentElement,wide=matchMedia('(min-width: 981px)')
    const key=e=>{if(e.key==='Escape'){close();button.current.focus()}}
    main.inert=true;root.style.overflow='hidden'
    addEventListener('keydown',key);wide.addEventListener('change',close)
    return ()=>{main.inert=false;root.style.overflow='';removeEventListener('keydown',key);wide.removeEventListener('change',close)}
  },[open])
  return <header className={'bar'+(home||solid?' solid':'')+(open?' open':'')}>
    <div className="wrap">
      <Brand href={home||undefined} onClick={close}/>
      <div className="panel" id="menu">
        <nav aria-label="Hauptmenü">
          {links.map(([id,name])=><Tag key={id} {...to(id)} aria-current={active===id?'location':undefined} onClick={close}>{name}</Tag>)}
        </nav>
        <div className="invite"><p>Das erste Gespräch ist kostenlos.</p><Tag className="btn" {...to('kontakt')} onClick={close}>Erstgespräch anfragen</Tag></div>
      </div>
      <Tag className="btn" {...to('kontakt')} onClick={close}>Erstgespräch<span> anfragen</span></Tag>
      <button ref={button} className="menu" aria-controls="menu" aria-expanded={open} aria-label={open?'Menü schließen':'Menü öffnen'} onClick={()=>toggle(!open)}><i/></button>
    </div>
    <div className="veil" onClick={close}/>
  </header>
}
