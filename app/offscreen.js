// Whatever moves in these parts stands still while the part is out of view, and goes on from there once it is back.
// The endless ones, the cube at the top and the e-mail example, take care of that themselves.
const parts='.offers article,.yr-sum,.yr-year,.dy-says,.dy-plan,.pk-card,.steps .result'

export default function holdOffscreen(){
  const held=new Map()
  const io=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
    // What was replaced in the meantime is no longer paused and must not start again.
    if(isIntersecting){
      held.get(target)?.forEach(move=>{if(move.playState==='paused')move.play()})
      held.set(target,[])
    }else if(held.has(target)){
      const moves=target.getAnimations({subtree:true}).filter(move=>move.playState==='running')
      moves.forEach(move=>move.pause())
      held.get(target).push(...moves)
    }
  }))
  document.querySelectorAll(parts).forEach(part=>io.observe(part))
  return ()=>io.disconnect()
}
