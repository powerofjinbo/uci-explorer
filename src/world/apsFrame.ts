import type { Section } from './construction'
import {
  ALUMINUM,CONCRETE,FORMED,GLASS,LIGHT,PERFORATED_STEEL,PLINTH_BLOCK,SANDED,type Tint,
} from './mesh'
import {
  bridgeEdge,bridgeEnd,bridgeY,courtExit,courtExitY,columns,east,end,gridU,gridV,kiosk,levels,lifts,north,
  openings,rampU,rampV,rampY,returnLine,roofU,roofV,roofY,seam,shortStair,slope,south,start,west,
} from './apsPlan'

export const cast='#dfddd3',cream='#ebe9df',galvanized='#a5b1b3',shadow='#898c89'
const slab='#b0a995',soffit='#97988f',bronze='#ac907b',blue='#3b6073'
type Plane=(u:number,v:number)=>number
type Side='north'|'south'|'east'|'west'

// Visible top and soffit of a cast slab. The beams, exposed slab edges and
// kerbs close its sides. Drainage breaks and joints are shared with apsSite.
function plate(s:Section,a:number,b:number,c:number,d:number,h:Plane,t=.223,color:Tint=slab){
  const p=s.at,g=s.g,A=h(a,c),B=h(a,d),C=h(b,d),D=h(b,c)
  g.quad(p(a,A,c),p(a,B,d),p(b,C,d),p(b,D,c),color,CONCRETE)
  if(t)g.quad(p(a,A-t,c),p(b,D-t,c),p(b,C-t,d),p(a,B-t,d),soffit)
}
function grid(s:Section,xs:number[],zs:number[],h:Plane,main=false){
  for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
    const a=xs[i-1],b=xs[i],c=zs[j-1],d=zs[j]
    if(main&&((a>=start&&b<=end&&c>=seam)||(a===west&&c===-13.36)))continue
    plate(s,a,b,c,d,h)
  }
}
function decks(s:Section,detail:boolean){
  grid(s,roofU,roofV,roofY,true)
  grid(s,rampU,rampV,rampY)
  for(let i=0;i<6;i++){
    const h=()=>levels[i],t=i?.225:0
    plate(s,west,east,north,returnLine,h,t)
    plate(s,west,start,returnLine,-13.36,h,t)
    plate(s,-46.64,start,-13.36,south,h,t)
    plate(s,west,-46.64,-9.1,south,h,t)
    plate(s,end,east,returnLine,south,h,t)
    plate(s,start,end,seam,south,u=>slope(i,u))
    if(i<5)plate(s,start,end,returnLine,seam,u=>slope(i,u,true))
  }
  // Shear walls separate the two grades of the double helix. The northern
  // dividing wall stops below the open top floor, beside the two drains.
  s.block(start,end,13.34,32.68,returnLine-.136,returnLine+.136,cast,FORMED)
  s.block(start,end,13.34,32.97,seam-.136,seam+.136,cast,FORMED)
  for(const [x,c,d,y] of [[start,returnLine,seam,13.94],[end,returnLine,seam,30.323],[end,seam,south,13.94]]){
    s.block(x-.112,x+.112,y-.22,y+1.09,c,d,cast,FORMED)
  }

  // Transverse ribs span each pair of aisles. They follow the two ramp
  // levels independently at each column, including the reverse grade.
  if(detail)for(let i=1;i<7;i++)for(const u of gridU.slice(1,-1)){
    const beam=(a:number,b:number,h:number)=>{
      const p=s.at,L=u-.206,R=u+.206,y=h-.543,t=h-.14
      s.g.quad(p(L,y,a),p(L,y,b),p(L,t,b),p(L,t,a),cast)
      s.g.quad(p(R,t,a),p(R,t,b),p(R,y,b),p(R,y,a),cast)
      s.g.quad(p(L,y,a),p(R,y,a),p(R,y,b),p(L,y,b),soffit)
    }
    const h=levels[i],inside=u>start&&u<end
    beam(north+.27,returnLine,i===6?roofY(u,-56):h)
    if(!inside||i<5||i===6)
      beam(returnLine,seam,i===6?roofY(u,-41):inside?slope(i,u,true):h)
    beam(seam,south-.27,i===6?(inside?rampY(u,-18):roofY(u,-18)):inside?slope(i,u):h)
  }
}

// Sites with a projecting head and two side returns in the elevation
// scan. The screens shift from bay to bay between successive floors.
const screens:Record<Side,number[][]>={
  west:[[],[],[1,3,6,7],[7],[1,2,9],[4,7],[]],
  east:[[],[4],[7,9],[4,6],[1,3,7,8],[2,5,9],[]],
  north:[[],[],[4,9,13,16],[2,5,14,15,17,21,23],[3,6,10,11],[5,7,16,21,22,23],[]],
  south:[[],[],[17,20,22],[19,23],[17],[18],[]],
}

// Outer datum is the white column line. The beam, parapet and warm brick
// panel successively step back from it, with clear air above each sill.
function facade(s:Section,side:Side,detail:boolean){
  const flip=side==='north'||side==='east',sign=flip?-1:1
  const n=side==='north'?s.turn(0,0,Math.PI):side==='south'?s:s.turn(0,0,sign*Math.PI/2)
  const edge=side==='north'?-north:side==='east'?east:side==='west'?-west:south
  const bays=side==='north'||side==='south'?gridU:gridV
  const left=bays[0]-.26,right=bays.at(-1)!+.26
  const gaps=(i:number)=>{
    const omitted:number[][]=[]
    if(side==='south')omitted.push([-36.5,44.18])
    if(side==='west')omitted.push([-13.36,-9.1])
    for(const o of openings)if(o.side===side&&(o.i===i||o.i<0))omitted.push([o.a,o.b])
    return omitted.sort((a,b)=>a[0]-b[0])
  }
  const coords=(a:number,b:number):[number,number]=>flip?[-b,-a]:[a,b]
  const spans=(cuts:number[][],f:(a:number,b:number)=>void)=>{
    let a=left
    for(const [c,d] of cuts){
      if(c>a)f(...coords(a,c))
      a=d
    }
    if(a<right)f(...coords(a,right))
  }
  for(const [i,h] of levels.entries()){
    spans(gaps(-2),(a,b)=>{
      n.block(a,b,i?h-.347:12.73,h-.043,edge-.592,edge-.012,cream,FORMED)
    })
    const cuts=gaps(i)
    spans(cuts,(a,b)=>{
      n.block(a,b,h-.053,h+1.088,edge-.448,edge-.165,cast,FORMED)
      if(detail)n.face(a,b,h+1.013,h+1.088,edge-.147,cream)
    })
    for(let j=1;j<bays.length;j++){
      const l=bays[j-1],r=bays[j],m=(l+r)/2
      if(cuts.some(([a,b])=>m>a&&m<b))continue
      const [a,b]=coords(l+.297,r-.297)
      // The stair bay and the opening facing AIRB have different finishes.
      if(side==='south'?m> -44.04:side==='west'?j%3===2:side==='east'?j%3===1:j%4<2)
        n.face(a,b,h+.103,h+1.012,edge-.149,bronze,PLINTH_BLOCK)
      if(!screens[side][i].includes(j))continue
      const t=levels[i+1]-.445,y=h+1.048
      n.face(a+.12,b-.12,y,t,edge+.814,'#778287',PERFORATED_STEEL)
      n.turn(a+b,0,Math.PI).face(a+.12,b-.12,y,t,-edge-.808,'#646e72',PERFORATED_STEEL)
      if(!detail)continue
      for(const x of [a+.071,b-.071])n.block(x-.059,x+.059,y-.057,t+.057,edge-.136,edge+.894,galvanized,ALUMINUM)
      for(const z of [y,t])n.block(a+.123,b-.123,z-.05,z+.05,edge-.136,edge+.894,galvanized,ALUMINUM)
    }
  }
}

function basement(s:Section) {
  // The buried portions of three sides retain the upper streets. Below
  // the vehicle bridge a separate wall encloses the first two levels.
  s.block(west,-46.64,12.7,17.13,-9.1,south-.35,cast,FORMED)
  s.block(-46.64,east,12.7,17.13,south-1.981,south-.35,cast,FORMED)
  s.block(east-1.981,east-.27,12.7,17.13,north,south-.55,cast,FORMED)
  s.block(east-1.981,east-.27,17.13,20.55,north,bridgeEdge,cast,FORMED)
  s.block(west+.31,west+1.824,12.7,15.41,-25,-13.36,cast,FORMED)
  s.block(west+.31,west+1.824,12.7,15.41,-9.1,south,cast,FORMED)
  plate(s,courtExit[0],courtExit[1],south,courtExit[2],(_,v)=>courtExitY(v),.14)
  for(const [a,b] of [[west,-46.5],[11.6,26.2]])
    plate(s,a,b,north-1.7,north,(_,v)=>levels[0]+(v-north)*.048,.22)
}

function partyWall(s:Section){
  // This wall nearly touches the tall north wall of AIRB. The exposed
  // parapet follows the ramp, then drops back to the seventh-floor level.
  s.block(-36.5,44.18,12.7,33.03,south-.284,-7.99,cast,FORMED)
  for(const [a,b] of [[-36.5,start],[end,44.18]])s.block(a,b,33.03,34.493,south-.284,-7.99,cast,FORMED)
  const p=s.at,g=s.g
  for(let i=1;i<rampU.length;i++){
    const a=rampU[i-1],b=rampU[i],l=rampY(a,south)+1.09,r=rampY(b,south)+1.09
    const v=south-.284,d=-7.99
    g.quad(p(a,33.03,v),p(a,l,v),p(b,r,v),p(b,33.03,v),cast,FORMED)
    g.quad(p(b,33.03,d),p(b,r,d),p(a,l,d),p(a,33.03,d),cast,FORMED)
    g.quad(p(a,l,v),p(a,l,d),p(b,r,d),p(b,r,v),cream)
  }
  // The uphill edge is open below this parapet. The crosswall alongside
  // the short stair, by contrast, separates both ramp directions.
  for(let i=1;i<rampU.length;i++){
    const a=rampU[i-1],b=Math.min(rampU[i],shortStair[0])
    if(b<=a)continue
    const h=rampY(a,seam)+1.09,t=rampY(b,seam)+1.09
    const v=seam-.137,d=seam+.137
    g.quad(p(a,32.97,v),p(a,h,v),p(b,t,v),p(b,32.97,v),cast,FORMED)
    g.quad(p(b,32.97,d),p(b,t,d),p(a,h,d),p(a,32.97,d),cast,FORMED)
    g.quad(p(a,h,v),p(a,h,d),p(b,t,d),p(b,t,v),cream)
  }
  s.block(end-.17,end+.213,35.84,37.338,seam,-8.36,cast,FORMED)
  s.block(end-.218,end+.26,37.338,37.388,seam-.08,-8.26,cream)
  s.block(end-.114,end+.11,34.46,37.386,-8.37,-7.99,cast)
}

function liftsAndBridge(s:Section,detail:boolean){
  for(const [a,b,c,d] of lifts){
    s.block(a,b,13.72,34.444,c,d,cream,FORMED)
    const t=c< -60?s.turn(a+b,c+d,Math.PI):s
    for(let i=0;i<6;i++){
      const h=levels[i],top=levels[i+1]-.37
      const v=c< -60?d+.119:south-.121
      const l=a+.697,r=b-.647
      t.face(l,r,h+1.149,top-.092,v,blue,GLASS)
      if(!detail)continue
      for(const [u,end] of [[a,l],[r,b]])t.block(u,end,h+1.077,top,d-.076,v+.047,cream)
      for(const y of [h+1.076,top-.093])t.block(l,r,y,y+.084,d-.044,v+.015,cast)
      for(const x of [l,r])t.face(x-.025,x+.025,h+1.162,top-.092,v+.006,shadow,ALUMINUM)
      const f=t.turn(a+b,0,Math.PI),mid=(a+b)/2
      f.face(mid-.662,mid+.662,h+.017,h+2.275,-c+.008,'#565956',ALUMINUM)
      for(const m of [-1,1])f.face(mid+.321*m-.306,mid+.321*m+.306,h+.023,h+2.214,-c+.016,shadow,ALUMINUM)
      f.face(mid-.163,mid+.163,h+2.354,h+2.423,-c+.016,'#fcdea7',LIGHT)
    }
    s.lid(a-.031,b+.031,c-.031,d+.031,34.453,cast)
  }
  plate(s,east,bridgeEnd,north,bridgeEdge,bridgeY,.37,'#a5a39e')
  const p=s.at,g=s.g
  for(const v of [north+.105,bridgeEdge-.105]){
    const a=bridgeY(east),b=bridgeY(bridgeEnd)
    const edge=v< -55?v-.099:v+.099
    const quad=[p(east,14,edge),p(east,a+.17,edge),p(bridgeEnd,b+.17,edge),p(bridgeEnd,14,edge)] as const
    if(v< -55)g.quad(...quad,cast,FORMED)
    else g.quad(quad[3],quad[2],quad[1],quad[0],cast,FORMED)
    s.pipe([east,a+.91,v],[bridgeEnd,b+.91,v],.049,galvanized,5)
    if(detail)for(let j=0;j<7;j++){
      const u=east+.3+1.66*j
      s.box(u,bridgeY(u)+.47,v,.089,.97,.094,galvanized,ALUMINUM)
    }
  }
  s.turn(bridgeEnd,0,-Math.PI/2).face(-bridgeEdge,-north,19.22,bridgeY(bridgeEnd),0,shadow)
  // Small attendant kiosk on the divider, clear of the through lanes.
  const [a,b,c,d]=kiosk,h=bridgeY(b)
  s.block(a-.27,b+.31,h-.09,h+.17,c-.115,d+.115,cast,FORMED)
  s.block(a,b,h+.17,h+1.04,c,d,'#8d8d87',ALUMINUM)
  s.block(a+.035,b-.035,h+1.04,23.069,c+.035,d-.035,blue,GLASS)
  s.block(a-.266,b+.266,23.069,23.245,c-.233,d+.233,cream,ALUMINUM)
  if(detail)for(const x of [a,(a+b)/2,b])for(const v of [c,d])
    s.box(x,22.37,v,.078,1.4,.081,galvanized,ALUMINUM)
}

export function parkingFrame(s:Section,detail:boolean){
  decks(s,detail)
  basement(s)
  for(const [u,v] of columns){
    const top=u>start&&u<end&&v===seam?rampY(u,v)+1.092:v===returnLine||v===seam?roofY(u,v)-.176:34.509
    s.block(u-.324,u+.324,13.42,top,v-.324,v+.324,cream,SANDED)
  }
  for(const side of ['north','south','east','west'] as const)facade(s,side,detail)
  partyWall(s)
  liftsAndBridge(s,detail)
}
