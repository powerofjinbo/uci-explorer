import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,CONCRETE,FORMED,LIGHT,PRECAST,SANDED,type XYZ} from './mesh'
import type {XY} from './surveySites'
import {decks} from './mpsDeck'
import {
  aisle,arc,athleticsDoor,bren,brenDoor,columns,curb,drive,front,highWalk,levels,lift,lip,lowWalk,office,
  posts,radius,rows,slab,split,stairs,street,throat,track,
} from './mpsPlan'

export const cast='#d1c9bc',trim='#e5e0d5',concrete='#beb9b0',web='#baa998',metal='#737f85'
export const navy='#174875',white='#f0eee3',gold='#d7a733'
const base='#b5a99a',guard='#d8d1c4',edge='#a79a8a'
const drop=.207
function floor(s:Section,near:boolean){
  const p=s.at,g=s.g
  for(const [i,f] of decks.entries()){
    for(const {a,b,c} of f.faces){
      g.tri(p(...a),p(...b),p(...c),concrete,CONCRETE)
      if(i>0)g.tri(p(a[0],a[1]-drop,a[2]),p(c[0],c[1]-drop,c[2]),p(b[0],b[1]-drop,b[2]),base,CONCRETE)
    }
  }
  for(const [u,v] of columns){
    const [x,z]=arc(u,v),n=s.turn(x,z,-u/radius)
    const y=slab(4,u,v,true,u)
    const h=u>lip&&u<throat&&v>0?slab(3,u,v,false,u):y
    n.block(-.318,.318,-8.885,h-.012,-.32,.32,cast,FORMED)
  }
  if(!near)return
  for(const u of posts){
    const [x,z]=arc(u,0),n=s.turn(x,z,-u/radius)
    for(let i=1;i<5;i++)for(const v of [track,aisle,front]){
      const rear=v===track
      if(!rear&&u>lip&&u<throat&&i===4)continue
      const d=rear?(u>stairs[1].u?stairs[1].v-stairs[1].width:aisle):
        v===aisle?front:u<stairs[0].u?stairs[0].v:street
      const a=slab(i,u,v,rear,u)-.188,b=slab(i,u,d,rear,u)-.188,t=.321
      const q=n.at
      for(const r of [-.184,.184]){
        const A=q(r,a,v),B=q(r,b,d),C=q(r,b-t,d),D=q(r,a-t,v)
        if(r<0)g.quad(D,C,B,A,cast)
        else g.quad(A,B,C,D,cast)
      }
      g.quad(q(-.184,a-t,v),q(.184,a-t,v),q(.184,b-t,d),q(-.184,b-t,d),web)
      const l=(v+d)*.5,h=(a+b)*.5-t-.014
      g.quad(q(-.06,h,l-.59),q(.06,h,l-.59),q(.06,h,l+.59),q(-.06,h,l+.59),white,LIGHT)
    }
  }
  // Each ninety-degree bay contains two opposing rows. Keep the
  // crossover lanes and both sides of the stairwells clear.
  const at=(i:number,u:number,v:number):XYZ|undefined=>{
    const [x,z]=arc(u,v),h=decks[i].level(x,z)
    return h===undefined?undefined:p(x,h+.016,z)
  }
  for(let j=0;j<43;j++){
    const u=-58+j*2.74
    for(let i=0;i<5;i++)for(const [a,b] of [
      [track+.588,track+5.446],[aisle-5.711,aisle-.482],[aisle+.491,aisle+5.634],
      [front-5.606,front-.484],[front+.483,front+5.636],[street-5.49,street-.57],
    ]){
      if(a>=front&&u> -11&&u<17)continue
      if(a>front&&u< -54)continue
      if(a>track+1&&b<street-1&&(u>49.64||u< -54.51||u> -7.2&&u<2.18))continue
      if(a>aisle&&u>lip-.19&&u<throat+.19&&i===4)continue
      const A=at(i,u-.047,a),B=at(i,u-.047,b),C=at(i,u+.047,b),D=at(i,u+.047,a)
      if(A&&B&&C&&D)g.quad(A,B,C,D,'#f2efe6')
    }
  }
}

// Sections are oriented so that positive depth faces outside the garage.
// Follow the half-level returns rather than levelling the outer guard.
function rail(s:Section,a:XY,b:XY,y:number,h:number,near:boolean){
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)
  const n=s.turn(a[0],a[1],Math.atan2(dz,dx)),p=n.at,g=n.g
  const cap=1.045
  g.quad(p(0,y-.216,0),p(l,h-.216,0),p(l,h+cap,0),p(0,y+cap,0),guard,PRECAST)
  g.quad(p(l,h-.093,-.292),p(0,y-.093,-.292),p(0,y+cap,-.292),p(l,h+cap,-.292),cast,FORMED)
  g.quad(p(0,y+cap,-.292),p(0,y+cap,0),p(l,h+cap,0),p(l,h+cap,-.292),trim)
  g.quad(p(0,y-.216,-.292),p(l,h-.216,-.292),p(l,h-.216,0),p(0,y-.216,0),web)
  if(!near)return
  for(const [start,end,color] of [[-.194,-.012,edge],[.968,cap,trim]] as const)
    g.quad(p(0,y+start,.008),p(l,h+start,.008),p(l,h+end,.008),p(0,y+end,.008),color,SANDED)
}

function sides(s:Section,near:boolean){
  for(let j=1;j<rows.length;j++){
    const a=rows[j-1],b=rows[j],mid=(a+b)*.5
    const A=arc(a,street),B=arc(b,street)
    for(const [i] of levels.entries()){
      const y=(u:number,v:number)=>slab(i,u,v,v===track,mid)
      rail(s,arc(b,track),arc(a,track),y(b,track),y(a,track),near)
      if(mid>lip&&mid<throat&&i===4)continue
      if(mid>highWalk[1]&&mid<lowWalk[0]||i<=2&&mid>highWalk[0]&&mid<highWalk[1]||
        i===1&&mid>lowWalk[0]&&mid<drive[1])continue
      rail(s,A,B,y(a,street),y(b,street),near)
    }
    const wall=(v:number,lo:number,hi:number,d:number)=>{
      const p=arc(a,v),q=arc(b,v),dx=q[0]-p[0],dz=q[1]-p[1]
      s.turn(...p,Math.atan2(dz,dx)).block(-.017,Math.hypot(dx,dz)+.018,lo,hi,-d,0,cast,FORMED)
    }
    if(mid>=curb&&mid<throat)wall(aisle+.139,-8.797,mid>lip?6.549:7.328,.291)
    if(mid>lowWalk[0])wall(street-.036,-8.849,slab(1,b,street,false,mid)-.18,.329)
  }
  // Exposed ramp edges at the highest and lowest landings.
  for(const [u,lo,hi] of [[lip,6.379,7.812],[throat,-8.852,-7.49]]){
    const n=s.turn(...arc(u,0),-u/radius)
    n.block(-.124,.124,lo,hi,aisle,street,cast,FORMED)
  }
  for(const u of posts)for(const v of [track,street]){
    if(v===street&&u>highWalk[0]&&u<drive[1])continue
    const n=s.turn(...arc(u,v),-u/radius),d=v===track?-1:1
    const y=v===street&&u>lip&&u<throat?slab(3,u,v,false,u):slab(4,u,v,v===track,u)
    n.block(-.384,.384,-8.87,y+1.096,-.305-.2*d,.305-.2*d,cast,FORMED)
    if(near)n.box(0,y+1.112,-.2*d,.816,.075,.649,trim)
  }
  for(const u of [bren,office]){
    const low=u===office,[v,d]=low?athleticsDoor:brenDoor
    const at=(t:number)=>arc(u,t)
    const run=(l:number,r:number,y:number)=>low?
      rail(s,at(r),at(l),y,y,near):rail(s,at(l),at(r),y,y,near)
    const e=stairs[low?1:0],start=e.v-(low?e.width:0),end=start+e.width
    const section=(l:number,r:number,y:number)=>{
      if(l<start)run(l,Math.min(start,r),y)
      if(r>end)run(Math.max(end,l),r,y)
    }
    for(const [i,y] of levels.entries()){
      const t=y-(low?split:0)
      if(i===(low?0:1)){
        section(track,v,t)
        section(d,street,t)
      }else section(track,street,t)
    }
    const n=s.turn(...at(0),-u/radius),a=low?-.484:-.087
    for(const z of [track+.38,v-.378,d+.378,aisle,front,street-.38])
      if(z<=start||z>=end)n.block(a,a+.568,-8.924,low?6.298:7.922,z-.357,z+.357,cast,FORMED)
    if(!low)n.block(.004,.336,-8.13,levels[1]-.191,track,street,cast,FORMED)
  }
}

// A short stroke on these small level tabs used less than one texel
// of the shared sign atlas. Use solid bars on the lift and stair faces.
export function levelTab(s:Section,i:number,u:number,h:number,v:number,w:number){
  const bar=(a:number,b:number,y:number,t:number)=>s.face(u+a*w,u+b*w,h+y*w,h+t*w,v,white)
  if(!i){
    bar(-.09,.173,-.614,.774)
    bar(-.321,-.09,.342,.576)
    bar(-.36,.421,-.794,-.614)
    return
  }
  if(i!==3){
    bar(-.45,.45,.547,.774)
    bar(-.45,.45,-.774,-.547)
  }
  bar(-.45,.45,-.113,.113)
  const high=i===4||i===3?-.45:.221
  const low=i===1?-.45:.221
  bar(high,high+.229,.113,i===3?.744:.547)
  bar(low,low+.229,i===3?-.774:-.547,-.113)
  if(i===3)bar(low,low+.229,.113,.774)
}

function liftCore(s:Section,text?:Inscriptions){
  const [a,b,c,d]=lift
  s.block(1.306,b,-7.167,10.839,c,d,cast,FORMED)
  s.block(a,a+.287,-7.171,10.844,c,d,cast,FORMED)
  s.block(a,b,-7.175,10.853,d-.205,d,cast,FORMED)
  s.block(a,b,10.552,10.867,c,d,trim)
  s.curb(a,b,c,d,10.865,11.126,cast,trim,.147)
  s.lid(a+.142,b-.142,c+.14,d-.14,10.872,'#e2dfd8')
  if(!text)return
  const n=s.turn(0,0,Math.PI)
  for(const [i,h] of levels.entries()){
    for(const u of [-4.872,-2.529]){
      n.face(u-.96,u+.96,h,h+2.431,-c+.009,metal,ALUMINUM)
      n.face(u-.823,u+.823,h,h+2.228,-c+.018,'#90928c',ALUMINUM)
      n.face(u-.011,u+.011,h,h+2.218,-c+.026,'#363d42')
      n.face(u-.174,u+.174,h+2.29,h+2.37,-c+.023,'#eedab9',LIGHT)
    }
    n.face(-4.015,-3.454,h+1.11,h+1.917,-c+.02,navy)
    levelTab(n,i,-3.735,h+1.529,-c+.035,.343)
  }
}
export function mpsFrame(s:Section,text?:Inscriptions){
  floor(s,!!text)
  sides(s,!!text)
  liftCore(s,text)
}
