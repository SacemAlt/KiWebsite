import {useEffect,useRef,useState} from 'react'

// The still image shows this moment, so the live scene takes over without a jump.
const START=13.55

export default function Flow(){
  const stage=useRef(null),canvas=useRef(null)
  const [live,go]=useState(false)
  useEffect(()=>{
    const calm=matchMedia('(prefers-reduced-motion: reduce)')
    let flow,loading=false,frame=0,cancelled=false,visible=false,time=START,last=0
    let moved=performance.now(),waiting=null,timer=0
    const tick=now=>{
      time+=Math.min(.05,(now-(last||now))/1000);last=now
      if(!flow.render(time)){
        // Too slow for live 3D: keep the still image.
        go(false);flow.dispose();flow=null
        return
      }
      frame=requestAnimationFrame(tick)
    }
    const sync=()=>{
      cancelAnimationFrame(frame);last=0
      if(flow&&visible&&!calm.matches)frame=requestAnimationFrame(tick)
    }
    const move=e=>flow?.point(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1)
    // Building the scene costs time. So it goes on only while the cube is in view and the page stands still.
    const resume=()=>{
      clearTimeout(timer)
      if(waiting&&visible)timer=setTimeout(waiting,Math.max(0,moved+150-performance.now()))
    }
    const rest=()=>cancelled?Promise.resolve(false):new Promise(done=>{
      waiting=()=>{waiting=null;done(!cancelled)}
      requestAnimationFrame(resume)
    })
    const scroll=()=>{moved=performance.now();resume()}
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume();sync()})
    async function load(){
      if(loading||calm.matches)return
      loading=true
      try{
        if(!await rest())return
        const {createFlow}=await import('./flow-scene')
        if(!await rest())return
        const scene=await createFlow(canvas.current,rest)
        if(cancelled)return scene.dispose()
        flow=scene
        flow.render(time)
        go(true);sync()
      }catch(error){if(!cancelled)console.warn('Animation nicht verfügbar, Standbild bleibt stehen.',error)}
    }
    const change=()=>{load();sync()}
    load()
    io.observe(stage.current)
    calm.addEventListener('change',change)
    addEventListener('scroll',scroll,{passive:true})
    addEventListener('pointermove',move,{passive:true})
    return ()=>{
      cancelled=true;clearTimeout(timer);waiting?.();cancelAnimationFrame(frame);io.disconnect()
      calm.removeEventListener('change',change);removeEventListener('scroll',scroll);removeEventListener('pointermove',move)
      flow?.dispose()
    }
  },[])
  return <div ref={stage} className={'flow'+(live?' live':'')} role="img" aria-label="Unsortierte Aufgaben laufen in einen KI-Würfel und kommen geordnet und erledigt wieder heraus.">
    <img src="/flow.webp" alt="" width="1200" height="1000" fetchPriority="high"/>
    <canvas ref={canvas}/>
  </div>
}
