import type {Section} from './construction'
import {ALUMINUM,CHECK_TILE,EXPOSED,GLASS,GRANITE,LIGHT,SANDED,SMOKED_GLASS,shade} from './mesh'
import {bays,chequer,cornerPost,court,east,hall,north,pierLines,pierN,pierS,recessN,recessS,soffitN,soffitS,south,
  span,terrace,west} from './merageTwoPlan'
import {brown,navy,pierce,plaster,tint,under,type Opening} from './merageTwoWall'

const granite='#8d867d',slab='#b4ac9c',soffit=shade(plaster,.87).getStyle()
// Photo 14 shows timber-coloured doors in the west bay of the court. The
// other three pairs repeat them at the ends and are not directly visible.
export const doorBays=[0,7]
export const shopHalf=1.93

type Storey={floor:number,top:number,back:number,front:number,ceiling:number,flip:boolean}
export const arcades:Storey[]=[
  {floor:court,top:8.72,back:recessN,front:north,ceiling:soffitN,flip:true},
  {floor:terrace,top:12.72,back:recessS,front:south,ceiling:soffitS,flip:false},
]

function storefront(s:Section,film:Section|undefined,h:Opening,doors:boolean,detail:boolean){
  const {a,b,y,top}=h,v=-.12,w=b-a,p=s.at,g=s.g,mid=(a+b)/2,head=y+2.16
  g.quad(p(a,y,v),p(a,top,v),p(a,top,0),p(a,y,0),plaster,SANDED)
  g.quad(p(b,y,0),p(b,top,0),p(b,top,v),p(b,y,v),plaster,SANDED)
  under(s,a,b,v,0,top,soffit)
  if(film)film.face(a,b,y+.08,top,v,'#7f8c8a',SMOKED_GLASS,4,2)
  else s.face(a,b,y,top,v,tint,GLASS,4,2)
  // The sill stops at the doors, which have a level threshold.
  for(const [l,r] of doors?[[a,mid-.98],[mid+.98,b]]:[[a,b]])s.block(l,r,y-.02,y+.1,v-.03,v+.05,brown,ALUMINUM)
  if(!detail)return
  const stops=[a+.045,mid-.98,mid,mid+.98,b-.045]
  for(const u of stops)s.box(u,(y+top)/2,v+.03,u===mid?.07:.09,top-y,.12,brown,ALUMINUM)
  for(const q of [head+.04,top-.045])s.box(mid,q,v+.03,w,.09,.12,brown,ALUMINUM)
  if(!doors){
    s.box(mid,y+.45,v+.03,w,.06,.1,brown,ALUMINUM)
    return
  }
  for(const k of [-1,1]){
    const c=mid+k*.49
    for(const e of [-1,1])s.box(c+e*.4,y+1.08,v+.05,.11,2.12,.05,brown,ALUMINUM)
    for(const q of [.17,1.02,2.08])s.box(c,y+q,v+.05,.8,q<.2?.22:.1,.05,brown,ALUMINUM)
    s.pipe([mid+k*.11,y+.86,v+.13],[mid+k*.11,y+1.32,v+.13],.014,'#b9b4a8',7)
    for(const q of [.9,1.28])s.pipe([mid+k*.11,y+q,v+.06],[mid+k*.11,y+q,v+.13],.01,'#b9b4a8',6)
  }
  s.box(mid,y+.006,v+.03,1.96,.012,.3,'#a29d92',ALUMINUM)
}

function piers(s:Section,k:number,detail:boolean){
  const {floor,ceiling}=arcades[k],[v0,v1]=k?pierS:pierN,cap=ceiling-.31
  for(const c of bays){
    const [a,b]=span(c)
    s.block(a,b,floor-.4,cap,v0,v1,granite,GRANITE,b-a,cap-floor)
    s.block(a-.02,b+.02,cap,cap+.09,v0-.02,v1+.02,navy,ALUMINUM)
    s.block(a+.01,b-.01,cap+.09,ceiling+.01,v0+.01,v1-.01,plaster,SANDED)
    if(!detail)continue
    // The two facing slabs meet over a dark centre joint.
    const f=k?v1:v0,e=k?.003:-.003
    const t=s.turn(c,f+e,k?0:Math.PI)
    t.face(-.004,.004,floor,cap,0,'#5d5850')
    for(const q of [1.02])t.face(a-c,b-c,floor+q-.004,floor+q+.004,0,'#5d5850')
  }
}

// Navy and cream foot-square tiles line an alcove below the west gable.
function chequered(s:Section){
  const {a,b,y,top,u}=chequer,t=s.turn(u,a,Math.PI/2),w=b-a,tile=.305,d=u-west
  t.face(0,w,y,top,0,'#d8c9a4',CHECK_TILE)
  t.g.mapUV(w/tile,0,w/tile,(top-y)/tile,0,(top-y)/tile,0,0)
  const p=t.at
  // The north return stops at grade. The soffit is level with the opening.
  t.g.quad(p(0,y-.9,0),p(0,top,0),p(0,top,d),p(0,y-.9,d),plaster,SANDED,d,top-y)
  t.face(0,w,y-.9,y,0,plaster,SANDED,w,.9)
  under(t,0,w,0,d,top,soffit)
  t.block(chequer.from-a,w,y-.9,chequer.ledge,.001,d-.04,'#b9ab93',EXPOSED)
  // The pier at the south end has the same facing and cap as the arcade.
  clad(t,w,chequer.end-a,y-.9,8.59,top+.01,.001,d+.02)
}

function clad(s:Section,a:number,b:number,y:number,cap:number,top:number,v:number,front:number){
  s.block(a,b,y,cap,v,front,granite,GRANITE,b-a,cap-y)
  s.block(a,b,cap,cap+.09,v,front+.02,navy,ALUMINUM)
  s.block(a,b,cap+.09,top,v,front-.01,plaster,SANDED)
}

export function merageTwoArcade(s:Section,film:Section|undefined,detail:boolean){
  for(const [k,{floor,top,back,front,ceiling,flip}] of arcades.entries()){
    // The court arcade starts behind the tiled alcove at the west corner.
    const start=k?west:chequer.u+.01,end=k?hall.u:east
    const t=s.turn(flip?end:west,back,flip?Math.PI:0),w=end-start
    const shops=pierLines.map(c=>{
      const x=flip?end-c:c-west
      return {a:x-shopHalf,b:x+shopHalf,y:floor,top,stops:[],rails:[]} as Opening
    })
    pierce(t,0,w,floor-.35,ceiling+.01,shops)
    for(const [i,h] of shops.entries()){
      const glass=film?.turn(flip?end:west,back,flip?Math.PI:0)
      storefront(t,glass,h,doorBays.includes(i),detail)
      if(detail){
        // A shallow lobby gives each storefront depth behind the glass.
        const {a,b}=h
        t.lid(a-.7,b+.7,-3.1,-.12,floor+.004,'#8c8377',EXPOSED)
        t.face(a-.7,b+.7,floor,ceiling-.12,-3.1,'#cdbfa6',SANDED,b-a,2.4)
        under(t,a-.7,b+.7,-3.1,-.12,ceiling-.12,'#d9d3c6')
        for(const [x,m] of [[a-.7,1],[b+.7,-1]]){
          const p=t.at,q=[p(x,floor,-3.1),p(x,ceiling-.12,-3.1),p(x,ceiling-.12,-.13),p(x,floor,-.13)]
          if(m<0)q.reverse()
          t.g.quad(q[0],q[1],q[2],q[3],'#c4b69d',SANDED,3,2.4)
        }
        t.box((a+b)/2,ceiling-.14,-1.6,1.5,.03,.16,'#ffeccb',LIGHT)
      }
    }
    // Walkway slab and soffit. Exterior paving meets the slab at the wall line.
    // Its deep edge also closes the storey below where the ground falls away.
    // It runs 16 cm behind the wall line, under the recessed storefronts.
    const foot=k?8.4:floor-.6,sill=back+(k?-.16:.16)
    s.block(start,east,foot,floor,Math.min(sill,front),Math.max(sill,front),slab,EXPOSED)
    if(k)s.block(east,hall.u,foot,floor,back,hall.v,slab,EXPOSED)
    else s.block(east-.05,east,floor-.4,ceiling+.01,recessN,-hall.v+.01,plaster,SANDED)
    under(s,start,east,Math.min(back,front),Math.max(back,front),ceiling,soffit)
    piers(s,k,detail)
    if(detail)for(const c of pierLines)s.box(c,ceiling-.012,(back+front)/2,.2,.024,.2,'#fff0d4',LIGHT)
  }
  const {u,v}=cornerPost
  clad(s.turn(u,v,Math.PI),.001,u-west-.001,court-.4,8.59,soffitN+.01,0,v-north-.001)
  // The arcade ends against the back of the tiled alcove.
  s.block(chequer.u+.01,chequer.u+.06,court-.2,soffitN,pierN[1],recessN+.01,plaster,SANDED)
  chequered(s)
}
