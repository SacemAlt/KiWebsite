import {
  Color,CylinderGeometry,DirectionalLight,DoubleSide,ExtrudeGeometry,Group,Mesh,MeshBasicMaterial,MeshPhysicalMaterial,MeshStandardMaterial,
  NeutralToneMapping,PCFShadowMap,PerspectiveCamera,PlaneGeometry,RepeatWrapping,Scene,ShadowMaterial,Shape,Path,TorusGeometry,WebGLRenderer
} from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {clamp,span,mix,inOut,outBack,texture,rounded,relief,shade,studio} from './flow-scene'

// Icon outlines on a 24px grid: order, warehouse, shipping, invoice.
const steps=[
  ['Bestellung','M2.5 3.5h2.6l2.5 11.4a1.6 1.6 0 0 0 1.6 1.3h8.5a1.6 1.6 0 0 0 1.6-1.25L21 7.5H6M10.7 20.2a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 1 1 2.2 0ZM18.5 20.2a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 1 1 2.2 0Z'],
  ['Lager','M12 2.8L20.5 7.4V16.6L12 21.2L3.5 16.6V7.4ZM3.5 7.4L12 12L20.5 7.4M12 12V21.2'],
  ['Versand','M14 17V6a1.5 1.5 0 0 0-1.5-1.5H3.5A1.5 1.5 0 0 0 2 6v9.5A1.5 1.5 0 0 0 3.5 17H5M9.2 17h5.6M14 8.5h3.6l4.4 4.4V15.5A1.5 1.5 0 0 1 20.5 17H19M9.1 17a2.1 2.1 0 1 1-4.2 0 2.1 2.1 0 1 1 4.2 0ZM19 17a2.1 2.1 0 1 1-4.2 0 2.1 2.1 0 1 1 4.2 0Z'],
  ['Rechnung','M5.5 2.5h13v19l-2.6-1.8-1.95 1.8-1.95-1.8-1.95 1.8-1.95-1.8L5.5 21.5ZM9 7.5h6M9 11h6M9 14.5h3.5']
]
const WHITE=new Color('#f3f5f0'),LIME=new Color('#cdf46c'),GREY=new Color('#7b857c'),DARK=new Color('#1c2a0c'),ALERT=new Color('#ff7a45')

// Every scene starts and ends in the same pose, so it can stop there and serve as the still image.
export async function createServices(){
  await document.fonts.load('600 100px "DM Sans Variable"')
  const renderer=new WebGLRenderer({alpha:true,antialias:true})
  renderer.toneMapping=NeutralToneMapping
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=PCFShadowMap
  const environment=studio(renderer),trash=[environment]
  const keep=x=>{trash.push(x);return x}
  const paint=(...args)=>keep(texture(...args))
  const add=(parent,geometry,material,x=0,y=0,z=0,cast=true)=>{
    const mesh=new Mesh(keep(geometry),keep(material))
    mesh.position.set(x,y,z);mesh.castShadow=cast;mesh.receiveShadow=true
    parent.add(mesh)
    return mesh
  }
  const satin=new MeshPhysicalMaterial({color:'#5b5f62',roughness:.38,metalness:.65,clearcoat:.35,clearcoatRoughness:.45})
  const steel=new MeshStandardMaterial({color:'#b9c1ba',roughness:.3,metalness:.95})
  const glass=new MeshPhysicalMaterial({color:'#090b0b',roughness:.3,clearcoat:1,clearcoatRoughness:.12})
  const skin=color=>new MeshPhysicalMaterial({color,roughness:.36,clearcoat:.5,clearcoatRoughness:.28})
  const soft=color=>new MeshPhysicalMaterial({color,vertexColors:true,roughness:.36,clearcoat:.5,clearcoatRoughness:.28})
  const block=(w,h,d,r)=>shade(new RoundedBoxGeometry(w,h,d,8,r),.86)

  function stage(ratio,from,at,fov,floor,dark){
    const scene=new Scene(),camera=new PerspectiveCamera(fov,ratio,1,60)
    scene.environment=environment.texture
    camera.position.set(...from);camera.lookAt(...at)
    const key=keep(new DirectionalLight('#fffdf5',2)),fill=keep(new DirectionalLight('#f4fff0',1))
    key.position.set(-3.5,10,6.5);key.castShadow=true
    key.shadow.mapSize.set(2048,2048);key.shadow.radius=9;key.shadow.intensity=.6;key.shadow.bias=-.0003;key.shadow.normalBias=.025
    Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:24})
    fill.position.set(7,4,12)
    scene.add(key,fill)
    if(floor!==undefined){
      const ground=add(scene,new PlaneGeometry(30,30),new ShadowMaterial({color:dark?'#000':'#2c3a20',opacity:dark?.5:.34}),0,floor,0,false)
      ground.rotation.x=-Math.PI/2
    }
    return {scene,camera}
  }

  // 1 One order sets off everything that follows.
  function process(){
    const S=1.72,{scene,camera}=stage(2.1,[-2.6,3.1,13.6],[0,-.12,0],16,-1.06)
    add(scene,new RoundedBoxGeometry(S*4+.1,.56,1.5,8,.13),satin,0,-.78,0)
    const LONG=S*3+.9,start=-LONG/2
    add(scene,new RoundedBoxGeometry(LONG+.1,.03,.17,4,.014),glass,0,-.495,.5,false)
    const glow=new MeshBasicMaterial({color:'#b9ee45'})
    const bar=add(scene,new RoundedBoxGeometry(1,.03,.09,4,.012).translate(.5,0,0),glow,start,-.48,.5,false)
    const cap=skin('#f7faf4'),ink=new MeshStandardMaterial({color:'#18200f',roughness:.45})
    const body=block(1.16,1.16,.3,.13),disc=new CylinderGeometry(.19,.19,.07,48).rotateX(Math.PI/2),tick=relief('M6 12.6l4 4L18 8',.29,.022)
    const tiles=steps.map(([name,path],i)=>{
      const x=(i-1.5)*S,group=new Group(),face=soft(WHITE),mark=new MeshStandardMaterial({roughness:.4})
      add(group,body,face);add(group,relief(path,.66,.025),mark,0,0,.15,false)
      const badge=new Group()
      add(badge,disc,cap).receiveShadow=false;add(badge,tick,ink,0,0,.045,false)
      badge.position.set(.49,.49,.17);group.add(badge);group.position.x=x;scene.add(group)
      const label=paint(512,128,(c,w,h)=>{c.fillStyle='#fff';c.font='540 78px "DM Sans Variable"';c.textAlign='center';c.textBaseline='middle';c.letterSpacing='-2px';c.fillText(name,w/2,h/2)})
      add(scene,new PlaneGeometry(1.36,.34),new MeshBasicMaterial({map:label,transparent:true,depthWrite:false}),x,-.79,.755,false).receiveShadow=false
      return {group,face,mark,badge}
    })
    const at=i=>1.25+i*1.05
    return {scene,camera,length:6.8,pose(t){
      const reach=[0,1,2,3].reduce((sum,i)=>sum+inOut(span(t,at(i)-.55,at(i)+.05))*(i?S:.45),0)
      bar.scale.x=Math.max(.001,mix(LONG,0,inOut(span(t,.1,.7)))+(reach?reach+inOut(span(t,at(3),at(3)+.5))*.45:0))
      tiles.forEach(({group,face,mark,badge},i)=>{
        const back=inOut(span(t,.1+i*.07,.6+i*.07)),go=inOut(span(t,at(i)-.05,at(i)+.6)),done=1-back+go
        const hop=Math.sin(span(t,at(i)-.05,at(i)+.6)*Math.PI)
        group.position.y=.085+hop*.3
        group.rotation.y=go*Math.PI*2
        face.color.lerpColors(WHITE,LIME,done);mark.color.lerpColors(GREY,DARK,done)
        const pop=Math.max(1-span(t,.1+i*.07,.35+i*.07),outBack(span(t,at(i)+.45,at(i)+.8)))
        badge.visible=pop>.02;badge.scale.setScalar(Math.max(pop,.02))
      })
    }}
  }

  // 2 A caller asks, the assistant answers.
  function phone(){
    const {scene,camera}=stage(1.48,[-3.4,1.5,12.5],[-1.05,.1,0],20)
    const set=new Group();scene.add(set)
    const W=1.86,H=3.7
    add(set,new ExtrudeGeometry(rounded(W,H,.3),{depth:.14,bevelThickness:.05,bevelSize:.05,bevelSegments:8,curveSegments:32}),satin,0,0,-.1)
    add(set,new ExtrudeGeometry(rounded(W-.06,H-.06,.28),{depth:.01,bevelThickness:.01,bevelSize:.01,bevelSegments:3,curveSegments:32}),glass,0,0,.082,false)
    const face=paint(744,1480,(c,w)=>{
      c.textAlign='center';c.fillStyle='#fff'
      c.font='520 150px "DM Sans Variable"';c.letterSpacing='-8px';c.fillText('22:14',w/2,390)
      c.letterSpacing='-1px';c.fillStyle='#b9c4b6';c.font='480 56px "DM Sans Variable"';c.fillText('Anruf wird beantwortet',w/2,490)
      c.fillStyle='#050706';c.beginPath();c.roundRect(w/2-95,62,190,52,26);c.fill()
    })
    add(set,new PlaneGeometry(W-.06,H-.06),new MeshBasicMaterial({map:face,transparent:true,depthWrite:false}),0,0,.106,false).receiveShadow=false
    const wave=new MeshBasicMaterial({color:'#c6f557'}),pill=new RoundedBoxGeometry(.075,1,.03,5,.014)
    const bars=Array.from({length:11},(_,i)=>add(set,pill,wave,(i-5)*.13,-.12,.125,false))
    const caller=new Color('#ffffff'),bot=new Color('#c6f557')
    set.position.set(.72,-.62,0)
    return {scene,camera,length:7,pose(t){
      const asks=inOut(span(t,.7,.9))*(1-inOut(span(t,2.5,2.8))),says=inOut(span(t,3.1,3.3))*(1-inOut(span(t,5.4,5.9)))
      wave.color.lerpColors(bot,caller,inOut(span(t,.1,.5))*(1-inOut(span(t,2.7,3.1))))
      bars.forEach((bar,i)=>{
        const calm=.16+.5*Math.exp(-(((i-5)/2.6)**2))*(.55+.45*Math.cos(i*2.3)**2)
        const talk=.12+.62*Math.exp(-(((i-5)/3.4)**2))*Math.abs(Math.sin(t*7.5+i*1.35)*Math.cos(t*4.1+i*.7))
        bar.scale.y=mix(calm,talk,Math.max(asks,says))
      })
      const ring=span(t,.05,.7),shake=Math.sin(ring*Math.PI*9)*Math.sin(ring*Math.PI)
      set.rotation.set(-.12,.2,-.1+shake*.022)
    }}
  }

  // 3 The right folder comes forward.
  function folders(){
    const {scene,camera}=stage(1.02,[-4.6,3.5,11.6],[.05,.62,0],22,-.95)
    const names=['Verträge','Preislisten','Normen','Projekte','Handbuch','Wartung','Einkauf'],W=.47,H=1.9,PICK=4
    const cover=block(W-.03,H,1.42,.045),ring=new TorusGeometry(.085,.018,12,40)
    const items=names.map((name,i)=>{
      const group=new Group(),hue=i===PICK?LIME:new Color(['#f3f5f0','#4a504b','#dfe4d8','#f3f5f0','','#4a504b','#e8ece2'][i])
      const face=soft(hue);add(group,cover,face)
      const label=paint(160,512,(c,w,h)=>{
        c.fillStyle='#fbfcf9';c.beginPath();c.roundRect(0,0,w,h,20);c.fill()
        c.translate(w/2,h/2);c.rotate(-Math.PI/2);c.fillStyle='#1b231f';c.textAlign='center';c.textBaseline='middle';c.letterSpacing='-3px'
        c.font='580 86px "DM Sans Variable"';c.fillText(name,0,4)
      })
      add(group,new PlaneGeometry(.3,.96),new MeshBasicMaterial({map:label,transparent:true}),0,.3,.713,false)
      add(group,ring,steel,0,-.6,.715,false)
      group.position.set((i-3)*W,0,0);scene.add(group)
      return {group,face,hue}
    })
    const pale=new Color('#e8ece2')
    return {scene,camera,length:7,pose(t){
      const out=1-inOut(span(t,.1,.8))+inOut(span(t,2.9,3.7))
      items.forEach(({group,face},i)=>{
        const look=Math.sin(span(t,1.7+i*.13,2.25+i*.13)*Math.PI)
        group.position.y=look*.16
        if(i!==PICK)return
        group.position.z=out*.98;group.position.y+=out*.1;group.rotation.x=out*.1
        face.color.lerpColors(pale,LIME,out)
      })
    }}
  }

  // 4 A camera looks at every part. The one with missing teeth is flagged.
  function inspection(){
    const {scene,camera}=stage(1.02,[-5.2,6.4,10.4],[0,.72,0],22.5,-.95,true),S=1.9,BEAT=1.55
    add(scene,new RoundedBoxGeometry(12,.3,1.9,6,.08),satin,0,-.8,0)
    const ribs=paint(64,8,(c,w,h)=>{c.fillStyle='#161a17';c.fillRect(0,0,w,h);const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#0c0f0d');g.addColorStop(.16,'#0c0f0d');g.addColorStop(.3,'#2c332e');g.addColorStop(1,'#1d221f');c.fillStyle=g;c.fillRect(0,0,w,h)})
    ribs.wrapS=RepeatWrapping;ribs.repeat.set(12/.16,1)
    add(scene,new PlaneGeometry(12,1.62),new MeshStandardMaterial({map:ribs,roughness:.62,metalness:.1}),0,-.645,0,false).rotation.x=-Math.PI/2
    const gear=broken=>{
      const s=new Shape(),n=12,R=.7,r=.55,p=(a,d)=>[Math.cos(a)*d,Math.sin(a)*d]
      for(let i=0;i<n;i++){
        const a=i/n*Math.PI*2,k=Math.PI*2/n,gone=broken&&(i===8||i===9||i===10),top=gone?[.4,.33,.42][i-8]:R
        s[i?'lineTo':'moveTo'](...p(a-k*.27,gone?.44:r));s.lineTo(...p(a-k*.17,top));s.lineTo(...p(a+k*.17,top));s.lineTo(...p(a+k*.27,gone?.37:r))
      }
      s.closePath();s.holes.push(new Path().absarc(0,0,.2,0,Math.PI*2,true))
      return new ExtrudeGeometry(s,{depth:.2,bevelThickness:.025,bevelSize:.025,bevelSegments:4,curveSegments:32}).rotateX(-Math.PI/2)
    }
    const whole=gear(false),faulty=gear(true),parts=Array.from({length:8},(_,i)=>{
      const bad=i%4===0,face=skin(WHITE)
      return {bad,face,mesh:add(scene,bad?faulty:whole,face,0,-.61,0)}
    })
    // Camera on a bracket behind the belt
    add(scene,new RoundedBoxGeometry(.2,3.3,.2,5,.05),satin,0,.72,-1.28)
    add(scene,new RoundedBoxGeometry(.2,.2,1.35,5,.05),satin,0,2.28,-.7)
    add(scene,new RoundedBoxGeometry(.86,.62,.86,8,.12),satin,0,2.16,0)
    add(scene,new CylinderGeometry(.27,.3,.2,48),glass,0,1.78,0)
    const light=new MeshBasicMaterial({color:'#c6f557'})
    add(scene,new TorusGeometry(.31,.03,14,64).rotateX(Math.PI/2),light,0,1.7,0,false)
    const fade=paint(8,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffffffb0');g.addColorStop(1,'#ffffff12');c.fillStyle=g;c.fillRect(0,0,w,h)})
    const cone=new MeshBasicMaterial({map:fade,transparent:true,opacity:.3,side:DoubleSide,depthWrite:false})
    const shaft=add(scene,new CylinderGeometry(.27,.9,2.3,64,1,true),cone,0,.52,0,false);shaft.receiveShadow=false
    const spot=new MeshBasicMaterial({transparent:true,opacity:.9,depthWrite:false})
    add(scene,new TorusGeometry(.9,.014,8,96).rotateX(Math.PI/2),spot,0,-.62,0,false)
    return {scene,camera,length:BEAT*4,pose(t){
      const beat=Math.min(3,Math.floor(t/BEAT)),u=t>=BEAT*4?1:t/BEAT-beat,move=beat+inOut(span(u,.06,.5)),verdict=span(u,.62,.78)
      ribs.offset.x=-move*S/.16%1
      let flag=0
      parts.forEach(({mesh,face,bad},i)=>{
        // Part 0 lies under the camera at the start and again after four beats.
        const place=((i+move+4)%8+8)%8-4
        mesh.position.x=place*S;mesh.rotation.y=-.05+i%4*.4
        const under=Math.abs(place)<.01
        const seen=place>.01||under&&u<.5?1:under?verdict:0
        face.color.lerpColors(WHITE,bad?ALERT:LIME,seen)
        if(bad&&Math.abs(place)<.5)flag=Math.max(flag,(1-Math.abs(place)*2)*seen)
      })
      light.color.lerpColors(LIME,ALERT,flag);cone.color.copy(light.color);spot.color.copy(light.color)
      cone.opacity=.16+.2*(u<.5?1-span(u,0,.12):inOut(span(u,.5,.62)))
    }}
  }

  // 5 Stock runs down, the next delivery is already prepared.
  function stock(){
    const {scene,camera}=stage(1.02,[-4.7,3.1,11.8],[0,.66,0],24,-1.3)
    const levels=[-1.02,.42],W=.98
    for(const x of [-1.62,1.62])for(const z of [-.52,.52])add(scene,new RoundedBoxGeometry(.11,3.15,.11,5,.03),satin,x,.27,z)
    for(const y of [...levels,1.8])add(scene,new RoundedBoxGeometry(3.36,.11,1.2,5,.03),satin,0,y,0)
    const box=block(.86,.82,.88,.06),tape=new RoundedBoxGeometry(.17,.83,.89,3,.02)
    const items=[0,1,2,3,4,5].map(i=>{
      const group=new Group(),face=soft(WHITE),band=skin('#cfd6c8')
      add(group,box,face);add(group,tape,band,0,.002,.003,false)
      const x=(i%3-1)*W,y=levels[i<3?1:0]+.47
      group.position.set(x,y,0);scene.add(group)
      return {group,face,band,x,y}
    })
    // These leave one after another and come back fresh.
    const order=[2,1,5],strap=new Color('#cfd6c8'),fresh=new Color('#8fbd34')
    return {scene,camera,length:7,pose(t){
      items.forEach(({group,face,band,x,y},i)=>{
        const n=order.indexOf(i)
        if(n<0)return
        const leave=inOut(span(t,.8+n*.55,1.45+n*.55)),back=inOut(span(t,4.1+n*.3,4.85+n*.3)),t0=back>0
        const away=t0?1-back:leave
        group.visible=away<.995
        group.position.set(x+(t0?0:away*.5),y+Math.sin(away*Math.PI)*.06,away*(t0?2.6:2.2))
        group.scale.setScalar(clamp(1.02-away**3))
        const mint=t0?1:1-inOut(span(t,.1,.6))
        face.color.lerpColors(WHITE,LIME,mint);band.color.lerpColors(strap,fresh,mint)
      })
    }}
  }

  const scenes=[process(),phone(),folders(),inspection(),stock()]
  let width=0,height=0
  return {
    lengths:scenes.map(s=>s.length),
    // One renderer serves all pictures. Each result is copied into the picture's own canvas.
    draw(index,canvas,time){
      const {scene,camera,pose}=scenes[index],dense=Math.min(2,Math.max(1.5,devicePixelRatio))
      const w=Math.round(canvas.clientWidth*dense),h=Math.round(canvas.clientHeight*dense)
      if(!w||!h)return
      if(w>width||h>height){width=Math.max(w,width);height=Math.max(h,height);renderer.setSize(width,height,false)}
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
      renderer.setViewport(0,0,w,h)
      pose(time)
      renderer.render(scene,camera)
      const c=canvas.getContext('2d')
      c.clearRect(0,0,w,h)
      c.drawImage(renderer.domElement,0,height-h,w,h,0,0,w,h)
    },
    dispose(){new Set(trash).forEach(item=>item.dispose());renderer.dispose()}
  }
}
