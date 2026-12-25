// Safari rushes through a smooth scroll in a quarter of a second, Chrome takes up to one and a half.
// So links within the page glide by themselves, equally in every browser.
const ease=x=>x<.5?4*x*x*x:1-(2-2*x)**3/2
const stops=['wheel','touchstart','pointerdown','keydown']

// Calls done at the end, or as soon as the visitor scrolls, taps or types. Returns a function that ends it early.
export default function glide(target,hash,done){
  const from=scrollY
  // First the browser jumps by itself: that sets the address, the way back and the keyboard position, and shows where the target
  // ends up with all margins. Then back to where we were. Nothing of this is painted.
  if(location.hash!==hash)location.hash=hash
  target.scrollIntoView({behavior:'instant'})
  const way=scrollY-from
  scrollTo({top:from,behavior:'instant'})
  const time=matchMedia('(prefers-reduced-motion: reduce)').matches||!way?0:Math.min(1200,480+Math.abs(way)*.12)
  let frame,last,passed=0
  const end=()=>{
    cancelAnimationFrame(frame)
    stops.forEach(name=>removeEventListener(name,end))
    done()
  }
  const step=now=>{
    // If the page stalls for a moment, the glide waits instead of leaping.
    passed+=Math.min(34,now-(last??now));last=now
    const part=time?Math.min(1,passed/time):1
    scrollTo({top:from+way*ease(part),behavior:'instant'})
    if(part<1)frame=requestAnimationFrame(step)
    else end()
  }
  stops.forEach(name=>addEventListener(name,end,{passive:true}))
  frame=requestAnimationFrame(step)
  return end
}
