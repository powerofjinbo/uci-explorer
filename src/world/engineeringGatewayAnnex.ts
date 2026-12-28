import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,GLASS,LOUVER,RAIL_GLASS,MEMBRANE} from './mesh'
import {panels,band,rib,limestone,doorway} from './engineeringGatewayPanels'
import {east,horiba,utility,towers,stairSize} from './engineeringGatewayPlan'

const dark='#656968',blue='#187499',sky='#3282a1',aluminium='#c8cbc9'

export function horibaEntry(s:Section,film:Section|undefined,text?:Inscriptions){
  // The blue canopy steps twice along the diagonal edge of East Peltason.
  // Each plate terminates on a transverse beam and gets a thin clear edge.
  const {x,z}=towers[3],u=x+stairSize,v=z+stairSize
  const h=20.826
  function roof(a:number,b:number,c:number,d:number,cols:number,rows:number){
    const dx=(b-a)/cols,dz=(d-c)/rows
    for(let i=0;i<=cols;i++){
      const x=a+dx*i
      s.block(x-.052,x+.052,h-.177,h,c-.076,d+.094,i===0?blue:sky,ALUMINUM)
    }
    for(let j=0;j<=rows;j++){
      const z=c+dz*j
      s.block(a-.097,b+.092,h-.247,h-.061,z-.051,z+.051,blue,ALUMINUM)
      if(j===rows)continue
      for(let i=0;i<cols;i++){
        const l=a+dx*i,r=l+dx
        if(film){
          const a=l+.029,b=r-.029,v=z+.023,w=z+dz-.023
          film.lid(a,b,v,w,h-.036,'#bed9dd',RAIL_GLASS)
          const inner=(u:number,z:number)=>film.at(u,h-.052,z)
          film.g.quad(inner(a,v),inner(b,v),inner(b,w),inner(a,w),'#bed9dd',RAIL_GLASS)
        }else s.lid(l+.029,r-.029,z+.023,z+dz-.023,h-.036,'#92b1b8',GLASS)
      }
    }
  }
  roof(-62.326,u,v+.053,74.295,5,4)
  roof(-60.836,-55.329,74.395,75.896,5,2)
  roof(-59.224,-55.329,76.008,77.663,4,2)
  for(const [a,b] of [[-62.265,70.517],[-62.265,74.215],[-60.714,75.757],[-59.144,77.532],[-55.397,77.532]]){
    s.post(a,17.109,b,.063,3.61,blue,10,.063,ALUMINUM)
    if(text){
      s.post(a,17.162,b,.101,.047,dark)
      s.post(a,h-.323,b,.091,.09,sky)
    }
  }
  if(text){
    const f=s.turn(-62.386,72.363,Math.PI/2)
    text.put(f.at(0,21.087,.009),f.grid.angle,'HIMaC²',2.142,.497,'#477c8b')
    for(const x of [-.849,.81])f.box(x,20.914,0,.038,.342,.038,aluminium)
  }
}

function horibaAnnex(s:Section,text?:Inscriptions){
  const {edge,north,south}=horiba,w=edge-east
  const t=s.turn(east,south),back=s.turn(edge,north,Math.PI)
  const lights=Array.from({length:7},(_,i)=>({x:3.01+3.3528*i,w:1.708,
    kind:i%2===0?'blank' as const:'louvre' as const}))
  panels(t,w,10.388,21.336,[{base:17.675,top:19.865,lights}],!!text)
  for(const h of [16.719,20.986])band(t,0,w,h,!!text)
  for(const {x} of lights){
    rib(t,x,14.639,17.431,!!text)
    for(const u of [x-1.121,x+1.121])t.face(u-.017,u+.017,15.182,20.288,.021,'#b5ada1')
    for(const i of [-1,1])band(t,x+i*1.346-.318,x+i*1.346+.318,18.791,!!text)
  }
  if(text){
    const title='HORIBA Institute for Mobility and Connectivity²'
    text.put(t.at(w/2,20.604,.039),t.grid.angle,title,18.612,.491,'#635e55')
  }
  const road=s.turn(edge,south,-Math.PI/2)
  panels(road,south-north,10.389,21.411,[{base:12.66,top:17.456,lights:[{x:5.064,w:3.974,kind:'louvre'}]}],!!text)
  panels(back,w,10.387,21.351,[{base:12.567,top:17.361,lights:[
    {x:5.486,w:4.411,kind:'louvre'},{x:13.556,w:4.386,kind:'louvre'},
    {x:21.617,w:4.438,kind:'louvre'}]}],!!text)
  for(const [f,len] of [[back,w],[road,south-north]] as const){
    for(const h of [17.726,20.986])band(f,0,len,h,!!text)
    if(text)for(let x=1.081;x<len;x+=3.353)f.face(x-.014,x+.014,17.792,20.977,.016,'#b6ada2')
  }
  if(!text)return
  for(const x of [5.486,13.556,21.617]){
    const door=back.turn(x,0)
    for(let k=0;k<10;k++)door.box(0,12.826+.446*k,-.087,4.33,.032,.024,aluminium)
    for(const u of [-2.573,2.573])door.post(u,12.523,.516,.084,.896,'#dba33f')
    door.box(0,17.68,.256,4.859,.156,.557,aluminium,ALUMINUM)
  }
  s.block(-41.003,-39.819,21.553,21.889,64.706,65.811,'#737570',LOUVER)
  s.lid(-40.947,-39.872,64.754,65.764,21.897,'#404446')
  for(const [a,b,c,d,y] of [[-32.85,-28.18,70.598,72.591,17.045],[-28.16,-20.854,69.912,73.381,17.268]]){
    s.block(a,b,14.307,y-.091,c,d,'#b7b8af',LOUVER)
    s.box((a+b)/2,y-.045,(c+d)/2,b-a+.081,.091,d-c+.077,aluminium,ALUMINUM)
    for(let x=a+.26;x<b;x+=.756)s.box(x,y+.008,(c+d)/2,.048,.021,d-c,aluminium,ALUMINUM)
  }
}

function loading(s:Section,near:boolean){
  const {edge,north,south}=utility,w=edge-east,d=south-north
  // The terminal portal belongs to 323. This wall ends at its west jamb.
  const a=s.turn(edge,north,Math.PI)
  // The campus map view from ELF shows a blind scored wall between
  // the projecting steel gate jambs and the bicycle stand.
  a.face(0,w,10.86,15.586,0,'#dfd5bd')
  for(const y of [13.964,15.126])a.face(0,w,y-.026,y+.026,.012,'#a89e84')
  for(const x of [2.408,4.815])a.face(x-.013,x+.013,11.8,15.585,.009,'#b6a88f')
  s.turn(east,south).face(0,w,11.084,15.586,0,limestone)
  s.turn(edge,south,-Math.PI/2).face(0,d,10.86,15.586,0,limestone)
  s.lid(east,edge,north,south,15.602,'#bdbbb1',MEMBRANE)
  s.curb(east,edge,north,south,15.586,16.072,'#dfd5bd','#b6b3aa',.161)
  const canopy=s.turn(east,8.027,-Math.PI/2)
  canopy.block(0,12.719,16.037,16.224,0,2.39,'#bcbbb6',ALUMINUM)
  if(near){
    for(const x of [.12,4.27,8.413,12.578]){
      canopy.box(x,15.978,1.172,.118,.163,2.344,dark,ALUMINUM)
      canopy.pipe([x,15.159,.039],[x,15.959,1.832],.046,aluminium)
    }
    doorway(canopy,4.753,8.062,12.613,15.471,.052,true)
    s.turn(east,south).face(1.54,3.937,13.022,15.16,.016,'#898f8d',LOUVER)
  }
}
export function gatewayAnnex(s:Section,film?:Section,text?:Inscriptions){
  loading(s,!!text)
  horibaAnnex(s,text)
  horibaEntry(s,film,text)
}
