import {
  BackSide,BoxGeometry,BufferAttribute,BufferGeometry,CanvasTexture,Color,CylinderGeometry,DirectionalLight,ExtrudeGeometry,Group,Mesh,
  MeshBasicMaterial,MeshPhysicalMaterial,MeshStandardMaterial,NeutralToneMapping,PCFShadowMap,PerspectiveCamera,PlaneGeometry,PMREMGenerator,
  Quaternion,RepeatWrapping,Scene,Shape,ShapeGeometry,SphereGeometry,SpotLight,SRGBColorSpace,Vector3,WebGLRenderer
} from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Icon outlines on a 24px grid.
const icons=[
  'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM22 7l-9 5.7a2 2 0 0 1-2 0L2 7',
  'M8 2v4M16 2v4M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM3 10h18M8 15h3',
  'M18.5 6.2A7.8 7.8 0 1 0 18.5 17.8M3.5 10.3h9.5M3.5 13.7h9.5',
  'M12 3a9 9 0 0 0-7.8 13.5L3 21l4.5-1.2A9 9 0 1 0 12 3ZM8.5 12h.01M12 12h.01M15.5 12h.01',
  'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8ZM14 2v6h6M8 13h8M8 17h5',
  'M3 3v16a2 2 0 0 0 2 2h16M8 17v-3M13 17V9M18 17V5',
  'M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384',
  'M12 3a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4 21v-1a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v1',
  'M4 4h5l2.5 3H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z'
]
const BEAT=3.4

// The cube stands on the floor. Tasks drop in through the top and leave through the right side onto the belt.
const CUBE=2.4,HALF=CUBE/2,EDGE=.28,FLAT=HALF-EDGE
const TILE=1.04,DEPTH=.27,BELT=-.88,LINE=BELT+TILE/2+.004
const DOOR={w:.44,h:1.17,y:-.3},HATCH={w:1.2,h:.44}

// Each task moves one stop further per beat. They grow in at the first stop and leave through the faded right edge.
const stops=[
  {p:[-3.75,-1.15,.1],r:[.5,.1,.9]},
  {p:[-3.6,-.12,.15],r:[.16,.62,.3]},
  {p:[-3.15,1.42,-.1],r:[-.16,.2,-.2]},
  {p:[-1.72,2.42,-.05],r:[.12,.42,.13]},
  {p:[0,2.32,0],r:[0,0,0]},
  {p:[1.94,LINE,0],r:[0,0,0]},
  {p:[3.17,LINE,0],r:[0,0,0]},
  {p:[4.4,LINE,0],r:[0,0,0]},
  {p:[6.6,LINE,0],r:[0,0,0]}
]
const GATE=4

export const clamp=x=>Math.min(1,Math.max(0,x))
export const span=(x,a,b)=>clamp((x-a)/(b-a))
export const mix=(a,b,t)=>a+(b-a)*t
export const inOut=x=>x<.5?4*x**3:1-(-2*x+2)**3/2
export const outBack=x=>1+2.2*(x-1)**3+1.2*(x-1)**2
const bump=(x,a,b,c,d)=>inOut(span(x,a,b))-inOut(span(x,c,d))

export function texture(w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const map=new CanvasTexture(canvas)
  map.colorSpace=SRGBColorSpace
  map.anisotropy=16
  return map
}

export function rounded(w,h,r){
  const s=new Shape(),x=w/2,y=h/2
  s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0)
  s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2)
  s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI)
  s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5)
  return s
}
const shift=(shape,y)=>{const s=new Shape(shape.getPoints(24));s.curves.forEach(c=>{c.v1.y+=y;c.v2.y+=y});return s}

// Rounded cube with two real openings: the flat centre of a face is swapped for one with a hole.
function shell(){
  const box=new RoundedBoxGeometry(CUBE,CUBE,CUBE,12,EDGE),p=box.attributes.position,n=box.attributes.normal
  const pos=[],nor=[]
  for(let i=0;i<p.count;i+=3){
    const flat=axis=>[0,1,2].every(k=>p.getComponent(i+k,axis)>HALF-1e-4&&n.getComponent(i+k,axis)>.9999)
    if(flat(0)||flat(1))continue
    for(let k=0;k<3;k++){
      pos.push(p.getX(i+k),p.getY(i+k),p.getZ(i+k));nor.push(n.getX(i+k),n.getY(i+k),n.getZ(i+k))
    }
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new BufferAttribute(new Float32Array(pos),3))
  g.setAttribute('normal',new BufferAttribute(new Float32Array(nor),3))
  box.dispose()
  const plate=hole=>{
    const s=rounded(FLAT*2,FLAT*2,1e-4);s.holes.push(hole)
    const f=new ShapeGeometry(s,24).toNonIndexed();f.deleteAttribute('uv')
    return f
  }
  const side=plate(shift(rounded(DOOR.w,DOOR.h,.1),DOOR.y)).rotateY(Math.PI/2).translate(HALF,0,0)
  const top=plate(rounded(HATCH.w,HATCH.h,.1)).rotateX(-Math.PI/2).translate(0,HALF,0)
  return mergeGeometries([g,side,top])
}
// Frame that lines an opening.
function sleeve(w,h,lip,inner,depth){
  const s=rounded(w+lip*2,h+lip*2,.1+lip);s.holes.push(rounded(w-inner*2,h-inner*2,.1-inner))
  return new ExtrudeGeometry(s,{depth,bevelThickness:.012,bevelSize:.012,bevelOffset:-.012,bevelSegments:4,curveSegments:20})
}

// Turns outline drawings into raised, round-edged lines.
const probe=()=>document.createElementNS('http://www.w3.org/2000/svg','path')
export function relief(path,size,weight){
  const parts=[],k=size/24,up=new Vector3(0,1,0)
  for(const sub of path.split(/(?=M)/)){
    const el=probe();el.setAttribute('d',sub)
    const length=el.getTotalLength(),steps=Math.max(1,Math.round(length/.3)),raw=[]
    for(let i=0;i<=steps;i++){const q=el.getPointAtLength(length*i/steps);raw.push(new Vector3((q.x-12)*k,(12-q.y)*k,0))}
    const dots=raw.filter((q,i)=>!i||i===raw.length-1||q.clone().sub(raw[i-1]).normalize().dot(raw[i+1].clone().sub(q).normalize())<.99999)
    dots.forEach((q,i)=>{
      parts.push(new SphereGeometry(weight,12,8).translate(q.x,q.y,0))
      const next=dots[i+1]
      if(!next||next.distanceTo(q)<1e-4)return
      const d=next.clone().sub(q),mid=q.clone().add(next).multiplyScalar(.5)
      parts.push(new CylinderGeometry(weight,weight,d.length(),12,1,true).applyQuaternion(new Quaternion().setFromUnitVectors(up,d.normalize())).translate(mid.x,mid.y,0))
    })
  }
  const g=mergeGeometries(parts)
  parts.forEach(part=>part.dispose())
  return g.scale(1,1,.55)
}
// Soft shading along one axis, painted into the geometry.
export function shade(g,low,axis='y',flip=false){
  g.computeBoundingBox()
  const {min,max}=g.boundingBox,p=g.attributes.position,k='xyz'.indexOf(axis),c=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){
    const v=span(p.getComponent(i,k),min[axis],max[axis])
    c.fill(mix(low,1,flip?1-v:v),i*3,i*3+3)
  }
  g.setAttribute('color',new BufferAttribute(c,3))
  return g
}

// Photo studio: large panels that fade out towards their edges, so reflections never show a hard border.
export function studio(renderer){
  const room=new Scene(),plane=new PlaneGeometry()
  const fade=texture(256,256,(c,w)=>{
    c.fillStyle='#000';c.fillRect(0,0,w,w)
    c.globalCompositeOperation='lighter'
    const g=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2)
    for(let i=0;i<=16;i++){const v=Math.round(255*Math.cos(i/16*Math.PI/2)**2);g.addColorStop(i/16,`rgb(${v},${v},${v})`)}
    c.fillStyle=g;c.fillRect(0,0,w,w)
  })
  const walls=new Mesh(new BoxGeometry(40,40,40),new MeshBasicMaterial({color:'#3b3e40',side:BackSide}))
  room.add(walls)
  for(const [color,power,x,y,z,w,h] of [
    ['#ffffff',7,-2,12,3,22,16],['#f2f7ff',3.2,-13,4,5,12,20],['#ffffff',2.6,13,5,3,9,20],['#f4ffe2',1.5,3,2,15,20,12],['#ffffff',3,2,7,-14,26,8],
    ['#f6f8fa',1.5,-11,-5,13,24,13],['#f4f7fa',4.2,12,-6,-12,22,12]
  ]){
    const panel=new Mesh(plane,new MeshBasicMaterial({map:fade,color,blending:2,transparent:true,depthWrite:false,side:2}))
    panel.material.color.multiplyScalar(power)
    panel.position.set(x,y,z);panel.scale.set(w,h,1);panel.lookAt(0,0,0)
    room.add(panel)
  }
  const pmrem=new PMREMGenerator(renderer),target=pmrem.fromScene(room,.02)
  pmrem.dispose();fade.dispose()
  room.children.forEach(m=>{m.geometry.dispose();m.material.dispose()})
  return target
}

// Built in small steps. rest() lets the page draw in between and says whether the cube is still wanted.
export async function createFlow(canvas,rest){
  await document.fonts.load('600 100px "DM Sans Variable"')
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
  renderer.toneMapping=NeutralToneMapping
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=PCFShadowMap
  const trash=[]
  const dispose=()=>{
    new Set(trash).forEach(item=>item.dispose())
    renderer.dispose()
  }
  const step=async()=>{if(!await rest()){dispose();throw new Error('Nicht mehr gebraucht')}}
  await step()
  const scene=new Scene(),environment=studio(renderer)
  trash.push(environment)
  await step()
  scene.environment=environment.texture
  const camera=new PerspectiveCamera(21,1,4,50)
  const keep=x=>{trash.push(x);return x}
  const paint=(...args)=>keep(texture(...args))

  const key=keep(new DirectionalLight('#fffdf5',2))
  key.position.set(-3.5,10,5.5);key.castShadow=true
  key.shadow.mapSize.set(2048,2048);key.shadow.radius=9;key.shadow.intensity=.6;key.shadow.bias=-.0003;key.shadow.normalBias=.025
  Object.assign(key.shadow.camera,{left:-6,right:8,top:6,bottom:-6,near:1,far:22})
  const fill=keep(new DirectionalLight('#f4fff0',1.15))
  fill.position.set(7,4,12)
  scene.add(key,fill)

  const add=(parent,geometry,material,x=0,y=0,z=0,cast=true)=>{
    const mesh=new Mesh(keep(geometry),keep(material))
    mesh.position.set(x,y,z);mesh.castShadow=cast;mesh.receiveShadow=true
    parent.add(mesh)
    return mesh
  }
  const satin=new MeshPhysicalMaterial({color:'#5b5f62',roughness:.38,metalness:.65,clearcoat:.35,clearcoatRoughness:.45})
  const steel=new MeshStandardMaterial({color:'#b9c1ba',roughness:.3,metalness:.95})
  const glass=new MeshPhysicalMaterial({color:'#090b0b',roughness:.3,metalness:0,clearcoat:1,clearcoatRoughness:.12})

  // Cube
  const inside=new MeshBasicMaterial({vertexColors:true,side:BackSide})
  const cube=new Group()
  scene.add(cube)
  add(cube,shell(),satin)
  await step()
  const chamber=shade(new BoxGeometry(CUBE-.3,CUBE-.3,CUBE-.3,1,8,1),.45)
  add(cube,chamber,inside,0,0,0,false)
  // Each opening: a slim steel lip, then a wall lit by the light inside
  const wall=new MeshBasicMaterial({vertexColors:true})
  for(const [w,h,x,y,rx,ry] of [[DOOR.w,DOOR.h,1,DOOR.y,0,Math.PI/2],[HATCH.w,HATCH.h,0,0,-Math.PI/2,0]])
    for(const [lip,inner,depth,material] of [[.04,.004,.04,steel],[.06,.002,.15,wall]]){
      const at=HALF-depth+(material===steel?.018:-.02)
      add(cube,shade(sleeve(w,h,lip,inner,depth),.3,'z',true),material,x?at:0,x?y:at,0,false).rotation.set(rx,ry,0)
    }

  await step()

  // Front: a glass plate with the lettering lit from behind
  const front=new ExtrudeGeometry(rounded(1.8,1.8,.2),{depth:.012,bevelThickness:.012,bevelSize:.012,bevelSegments:4,curveSegments:24})
  add(cube,front,glass,0,0,HALF-.004,false)
  const lettering=(c,w,blur,color)=>{
    const spark=(x,y,r)=>{
      const k=r*.14
      c.beginPath();c.moveTo(x,y-r)
      c.quadraticCurveTo(x+k,y-k,x+r,y);c.quadraticCurveTo(x+k,y+k,x,y+r)
      c.quadraticCurveTo(x-k,y+k,x-r,y);c.quadraticCurveTo(x-k,y-k,x,y-r)
      c.fill()
    }
    c.fillStyle=color;c.shadowColor=color;c.shadowBlur=blur
    c.font=`600 ${w*.52}px "DM Sans Variable"`;c.textAlign='center';c.textBaseline='alphabetic'
    c.fillText('AI',w*.47,w*.7)
    spark(w*.79,w*.29,w*.085)
  }
  const sign=(map,z)=>add(cube,new PlaneGeometry(1.8,1.8),new MeshBasicMaterial({map,transparent:true,depthWrite:false}),0,0,HALF+.02+z,false).material
  const aura=sign(paint(1024,1024,(c,w)=>{lettering(c,w,150,'#b6f23a');lettering(c,w,60,'#b6f23a')}),.002)
  const letters=sign(paint(1024,1024,(c,w)=>lettering(c,w,0,'#fff')),.004)

  await step()

  // Belt with fine ribs; they travel with the tasks
  const LONG=9
  add(scene,new RoundedBoxGeometry(LONG,.26,1,6,.07),satin,HALF+LONG/2-.06,BELT-.145,0)
  const ribs=paint(64,8,(c,w,h)=>{
    c.fillStyle='#161a17';c.fillRect(0,0,w,h)
    const g=c.createLinearGradient(0,0,w,0)
    g.addColorStop(0,'#0c0f0d');g.addColorStop(.16,'#0c0f0d');g.addColorStop(.3,'#2c332e');g.addColorStop(1,'#1d221f')
    c.fillStyle=g;c.fillRect(0,0,w,h)
  })
  ribs.wrapS=RepeatWrapping;ribs.repeat.set(LONG/.13,1)
  const belt=add(scene,new PlaneGeometry(LONG,.72),new MeshStandardMaterial({map:ribs,roughness:.62,metalness:.1}),HALF+LONG/2-.06,BELT-.012,0,false)
  belt.rotation.x=-Math.PI/2

  // Floor: only a soft contact shadow
  const soft=paint(512,256,(c,w,h)=>{
    c.shadowColor='#000';c.fillStyle='#000'
    const blot=(x,y,ww,hh,blur,a)=>{c.globalAlpha=a;c.shadowBlur=blur;c.shadowOffsetX=2000;c.fillRect(x-2000,y,ww,hh)}
    blot(120,86,88,84,70,.8);blot(134,98,64,60,24,.9);blot(190,108,330,40,34,.75)
  })
  const floor=add(scene,new PlaneGeometry(14,7),new MeshBasicMaterial({map:soft,transparent:true,depthWrite:false}),2.52,-HALF-.004,0,false)
  floor.rotation.x=-Math.PI/2;floor.receiveShadow=false;floor.renderOrder=-1

  // Light that really shines out of the two openings
  const beam=(from,to,angle,reach)=>{
    const lamp=keep(new SpotLight('#c2f74e',0,reach,angle,.9,1.6))
    lamp.position.set(...from);lamp.target.position.set(...to)
    scene.add(lamp,lamp.target)
    return lamp
  }
  const out=beam([.5,.1,0],[3,-.9,0],.62,4),rise=beam([0,.3,0],[0,3,0],.55,2.6)

  await step()

  // Tasks
  const body=shade(new RoundedBoxGeometry(TILE,TILE,DEPTH,9,.12),.86)
  const disc=new RoundedBoxGeometry(.36,.36,.1,9,.05)
  const round=new CylinderGeometry(.17,.17,.05,48).rotateX(Math.PI/2)
  const tick=relief('M6 12.6l4 4L18 8',.26,.02)
  disc.dispose()
  const cap=new MeshPhysicalMaterial({color:'#f7faf4',roughness:.32,clearcoat:.6,clearcoatRoughness:.2})
  const ink=new MeshStandardMaterial({color:'#18200f',roughness:.45})
  const rim=mergeGeometries([round,new SphereGeometry(.17,40,16,0,Math.PI*2,0,Math.PI/2).rotateX(Math.PI/2).scale(1,1,.16).translate(0,0,.025)])
  round.dispose()
  const clay=new Color('#f3f5f0'),lime=new Color('#cdf46c'),clayInk=new Color('#7b857c'),limeInk=new Color('#1c2a0c')
  const contact=paint(128,64,(c,w,h)=>{c.shadowColor='#000';c.shadowBlur=16;c.shadowOffsetX=500;for(let i=0;i<2;i++)c.fillRect(24-500,24,80,16)})
  const tasks=[]
  for(const path of icons){
    await step()
    const group=new Group()
    const skin=new MeshPhysicalMaterial({vertexColors:true,roughness:.36,clearcoat:.5,clearcoatRoughness:.28}),mark=new MeshStandardMaterial({roughness:.4})
    add(group,body,skin)
    add(group,relief(path,.56,.0225),mark,0,0,DEPTH/2,false)
    const badge=new Group()
    add(badge,rim,cap).receiveShadow=false;add(badge,tick,ink,0,0,.05,false)
    badge.position.set(TILE/2-.09,TILE/2-.09,DEPTH/2+.02)
    group.add(badge)
    const under=add(scene,new PlaneGeometry(TILE*1.5,DEPTH*2.6),new MeshBasicMaterial({map:contact,transparent:true,depthWrite:false,opacity:.75}),0,BELT-.008,0,false)
    under.rotation.x=-Math.PI/2
    scene.add(group)
    tasks.push({group,skin,mark,badge,under})
  }

  const pointer={x:0,y:0,tx:0,ty:0},dim=new Color('#7fb32b'),hot=new Color('#bdf047')
  function pose(time){
    const beat=Math.floor(time/BEAT),u=time/BEAT-beat,n=stops.length
    const advance=inOut(span(u,.65,.89)) // belt and outgoing task share one motion
    tasks.forEach(({group,skin,mark,badge,under},i)=>{
      const at=((beat-i)%n+n)%n,from=stops[at],to=stops[(at+1)%n]
      group.visible=at!==n-1;under.visible=false
      if(!group.visible)return
      const done=at>GATE
      let t=done?advance:inOut(span(u,.24+(GATE-1-at)*.05,.62+(GATE-1-at)*.05)),x=mix(from.p[0],to.p[0],t),y=mix(from.p[1],to.p[1],t),turn=done?1:0
      if(at===GATE){
        const drop=inOut(span(u,.02,.24))
        // While the cube works, the task moves up to the door unseen.
        x=mix(.6*inOut(span(u,.46,.61)),to.p[0],advance);y=mix(from.p[1],to.p[1],drop)
        t=1;turn=inOut(span(u,.3,.55))
      }else if(!done)y+=Math.sin(t*Math.PI)*.12
      const float=at<GATE-1?1:at===GATE-1?1-t:0
      group.position.set(x,y+Math.sin(time*1.1+i*2.1)*.055*float,mix(from.p[2],to.p[2],t))
      group.rotation.set(
        mix(from.r[0],to.r[0],t)+Math.sin(time*.8+i)*.05*float,
        mix(from.r[1],to.r[1],t)+Math.cos(time*.7+i*1.7)*.07*float,
        mix(from.r[2],to.r[2],t)+Math.sin(time*.75+i*2.6)*.04*float)
      group.scale.setScalar(at?1:Math.max(t,.001))
      skin.color.lerpColors(clay,lime,turn)
      mark.color.lerpColors(clayInk,limeInk,turn)
      const pop=done?1:at===GATE?outBack(span(u,.87,1)):0
      badge.visible=pop>.02;badge.scale.setScalar(Math.max(pop,.02))
      under.visible=x>HALF-.2&&(done||at===GATE);under.position.x=x
    })
    ribs.offset.x=-((beat+advance)*1.23/.13)%1
    // The cube at work: it takes the task with a small dip, rocks from edge to edge, then pushes the result out.
    const p=span(u,.27,.6),swell=Math.sin(p*Math.PI)**1.2,rock=Math.sin(p*Math.PI*8)*swell
    const dip=bump(u,.17,.23,.23,.32)*.045,brace=bump(u,.57,.64,.64,.71)*.05,push=bump(u,.66,.73,.75,.88)*.028
    const tall=1-dip-brace+push+Math.abs(rock)*.028,wide=1/Math.sqrt(tall),tilt=rock*.062
    // Turning about the lower edge that stays on the floor, so the cube never sinks in.
    cube.rotation.set(0,Math.sin(p*Math.PI*4)*swell*.035,tilt)
    cube.scale.set(wide,tall,wide)
    cube.position.set(-Math.sin(tilt)*HALF*tall,(Math.cos(tilt)*tall-1)*HALF+Math.abs(Math.sin(tilt))*FLAT*wide,0)
    const work=bump(u,.12,.3,.66,.95)*(1-.22*swell*(1-Math.abs(rock)))
    inside.color.lerpColors(dim,hot,work)
    wall.color.copy(inside.color).multiplyScalar(.9)
    out.intensity=5+work*26;rise.intensity=5+bump(u,0,.14,.24,.6)*16
    aura.opacity=.38+work*.62
    letters.color.set('#dcf79a').lerp(cap.color,work*.7)
  }

  let width=0,height=0,ratio=2,frames=0,since=0,last=-1e4,slow=0
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h||w===width&&h===height)return
    width=w;height=h
    renderer.setPixelRatio(ratio) // 2 also on 1x screens: smooths the fine edges
    renderer.setSize(w,h,false)
    camera.aspect=w/h;camera.updateProjectionMatrix()
  }
  // Slow device: after two slow seconds in a row draw fewer pixels. Returns false if even that is hopeless.
  function adapt(){
    const now=performance.now(),paused=now-last>1500
    last=now
    if(paused){since=now;frames=slow=0;return true}
    frames++
    if(now-since<1000)return true
    const pace=(now-since)/frames
    since=now;frames=0
    slow=pace>24?slow+1:0
    if(slow<2)return true
    slow=0
    if(ratio===1)return pace<70
    ratio=pace>70?1:ratio-.5;width=0
    return true
  }
  function aim(){
    const angle=.6+pointer.x*.06
    camera.position.set(.95+Math.sin(angle)*18,7.4-pointer.y*.5,Math.cos(angle)*18)
    camera.lookAt(.95,.45,0)
  }
  // The graphics card gets its programs and pictures ahead of the first frame.
  await step()
  resize();aim();pose(0)
  await renderer.compileAsync(scene,camera)
  for(const map of [aura.map,letters.map,ribs,soft,contact]){
    await step()
    renderer.initTexture(map)
  }
  await step()
  return {
    point(x,y){pointer.tx=x;pointer.ty=y},
    render(time){
      const ok=adapt()
      resize()
      pointer.x+=(pointer.tx-pointer.x)*.04;pointer.y+=(pointer.ty-pointer.y)*.04
      aim()
      pose(time)
      renderer.render(scene,camera)
      return ok
    },
    dispose
  }
}
