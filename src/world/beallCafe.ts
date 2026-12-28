import type {Section} from './construction'
import type {Inscriptions} from './craft'
import type {XYZ} from './mesh'
import {ALUMINUM,DISPLAY_GLASS,LIGHT,PLINTH_BLOCK,SANDED,SAIL} from './mesh'
import {base,cafe as b,cafeDoor as west,cafeBays,gallery as g} from './beallPlan'
import {bronze,lamp,pull,quarter,reveal} from './beallTrim'

export const lime='#89a94e'
const stone='#b9a385',frame='#dddcd2',rim='#4b413b',belt=.179
const steel='#493a31',threshold=b.floor
function wall(s:Section,a:number,z:number){
  s.face(a,z,base,belt,0,stone,PLINTH_BLOCK)
  s.face(a,z,belt,b.h-.073,0,lime,SANDED)
}
function window(s:Section,a:number,z:number,detail:boolean,doors=false){
  const head=2.169,d=.134,t=1.57
  s.face(a,z,base,threshold,0,stone,PLINTH_BLOCK)
  s.face(a,z,head,b.h-.073,0,lime,SANDED)
  reveal(s,a,z,threshold,head,d,stone)
  const pitch=(z-a)/4
  const rails=doors?[a,a+.968,a+1.942,a+2.964,z]:[a,a+pitch,a+pitch*2,a+pitch*3,z]
  const glass=['#506466','#44575b','#607477','#536363']
  for(let i=0;i<4;i++){
    const l=rails[i],r=rails[i+1]
    s.face(l,r,threshold,head,-d,glass[i],DISPLAY_GLASS,1,2)
    if(!detail)continue
    if(doors&&i<2){
      const edge=i===0?r-.076:l+.076
      s.box((r+l)/2,1.343,-.069,r-l,.322,.043,frame,ALUMINUM)
      s.box((r+l)/2,-.648,-.072,r-l,.269,.041,frame,ALUMINUM)
      s.box((r+l)/2,.246,-.066,r-l,.068,.061,frame,ALUMINUM)
      pull(s,edge,-.021,-.065,.626)
    }else s.box((r+l)/2,.212,-.076,r-l,.06,.04,frame,ALUMINUM)
  }
  for(const x of rails)s.box(x,(head+threshold)/2,-.081,.06,head-threshold,.124,frame,ALUMINUM)
  for(const h of [threshold+.045,t,head-.023])s.box((a+z)/2,h,-.076,z-a,.06,.128,frame,ALUMINUM)
}

function leafSign(t:Section,text:Inscriptions){
  // Illuminated oval with two overlapping leaves beside the west doors.
  const p=(x:number,h:number,d:number)=>t.at(x+.285,h+3.616,d)
  const edge=(j:number,v:number)=>{
    const a=Math.PI*j/12,z=Math.cos(a),y=Math.sin(a)
    return p(.817*z+.102*y,.112*z+.553*y,v)
  }
  for(let i=0;i<24;i++){
    t.g.quad(edge(i,.007),edge(i+1,.007),edge(i+1,.112),edge(i,.112),'#466b40',ALUMINUM)
    t.g.tri(p(0,0,.112),edge(i,.112),edge(i+1,.112),'#ffffda',LIGHT)
  }
  function leaf(x:number,y:number,a:number,h:number,r:number,tone:string){
    const shape=(j:number,k:number)=>{
      const f=j/9,w=k*Math.sin(f*Math.PI)*r
      return p(x+f*a-h*w,y+f*h+a*w,.125)
    }
    for(let j=0;j<9;j++){
      const u=shape(j,-1),v=shape(j+1,-1),w=shape(j+1,1),z=shape(j,1)
      if(j!==8)t.g.tri(u,v,w,tone)
      if(j!==0)t.g.tri(w,z,u,tone)
    }
  }
  leaf(-.246,-.391,.812,.819,.177,'#543827')
  leaf(-.314,-.354,-.231,.635,.181,'#497029')
  text.put(t.at(1.346,3.051,.028),t.grid.angle,'ecoGrounds',1.198,.141,'#2e4634')
}

// The west canopy tapers towards the entrance corner. Its sharp end is
// just above the place where the shade frames turn onto the patio.
function westAwning(t:Section,detail:boolean){
  const p=t.at,l=-5.837,r=1.926,ul=l-.269,ur=r-.061
  const deep=1.412,end=.187,h=2.852,y=h-.215
  t.g.quad(p(l,h,0),p(ul,h,deep),p(ur,h,end),p(r,h,0),rim,ALUMINUM)
  t.g.quad(p(l,y,0),p(r,y,0),p(ur,y,end),p(ul,y,deep),'#746456',ALUMINUM)
  for(const [a,b,c,d] of [[l,0,ul,deep],[ul,deep,ur,end],[ur,end,r,0]]){
    t.g.quad(p(a,y,b),p(c,y,d),p(c,h,d),p(a,h,b),bronze,ALUMINUM)
    if(detail)t.run(a,b,c,d,h-.023,.071,.052,'#705849',ALUMINUM)
  }
  if(detail)for(const u of [-4.069,-2.079])t.box(u,y-.011,.425,.138,.036,.138,lamp,LIGHT)
}

export const shadeRow=(u:number)=>6.783-.177*(u+27.901)
export const patioPosts=[-27.879,-22.957,-18.034]
function framework(s:Section,detail:boolean){
  const station=(j:number)=>patioPosts[0]+j*2.46125
  const h=2.688
  for(const x of patioPosts){
    const v=shadeRow(x)
    s.box(x,.808,v,.121,3.905,.122,steel,ALUMINUM)
    if(detail)s.box(x,-.842,v,.211,.213,.214,bronze,ALUMINUM)
  }
  s.run(-28.093,shadeRow(-28.093),-17.83,shadeRow(-17.83),h,.134,.148,steel,ALUMINUM)
  for(let j=0;j<=4;j++){
    const x=station(j),v=shadeRow(x)
    s.run(x-.157*(v-b.s),b.s,x+.026,v+.13,h,.108,.123,steel,ALUMINUM)
    if(!detail)continue
    s.box(x-.157*(v-b.s),h,.057+b.s,.157,.259,.131,bronze,ALUMINUM)
  }
  // Individual fabric panels have a scallop on the free edge. Leave a
  // slit of daylight on either side of each steel beam.
  const slices=detail?8:4
  for(let j=0;j<4;j++){
    const sample=(k:number,back:boolean)=>{
      const a=k/slices,x=station(j)+.094+a*2.273,v=shadeRow(x)
      const z=back?b.s+.19: v-.137-.173*Math.sin(a*Math.PI)
      return s.at(x-.157*(v-z),2.771-.097*Math.sin(a*Math.PI),z)
    }
    for(let k=0;k<slices;k++){
      const a=sample(k,true),b=sample(k,false),c=sample(k+1,false),d=sample(k+1,true)
      s.g.quad(a,b,c,d,'#8ba495',SAIL)
      s.g.quad(b,a,d,c,'#93a18a',SAIL)
    }
  }
  if(!detail)return
  // Strings span the open ends of the roof, with individual pendant bulbs.
  for(let k=0;k<=4;k++){
    const x=station(k),v=shadeRow(x)
    const pin=(n:number):XYZ=>{
      const f=n/6,z=b.s+.172+(v-b.s-.36)*f
      return [x-.157*(v-z),2.594-.074*Math.sin(Math.PI*f),z]
    }
    for(let n=1;n<=6;n++){
      const a=pin(n)
      s.pipe(pin(n-1),a,.007,'#322f2b',4)
      if(n===6)continue
      const [x,h,z]=a
      s.post(x,h-.057,z,.019,.06,steel,5)
      s.post(x,h-.122,z,.032,.069,lamp,6,.042,LIGHT)
    }
  }
}

export function beallCafe(s:Section,text?:Inscriptions){
  const t=s.turn(b.w,0,quarter),f=s.turn(0,b.s)
  wall(t,b.n,west.a)
  window(t,west.a,west.b,!!text,true)
  wall(t,west.b,b.s)
  westAwning(t,!!text)
  if(text)leafSign(t,text)
  let start=b.w
  for(const [a,z] of cafeBays){
    wall(f,start,a)
    window(f,a,z,!!text)
    start=z
  }
  wall(f,start,b.e)
  wall(s.turn(0,b.n,Math.PI),-b.e,-b.w)
  wall(s.turn(b.e,0,-quarter),-g.n,-b.n)
  framework(s,!!text)
}
