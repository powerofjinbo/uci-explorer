import type { Section } from './construction'
import { ALUMINUM, FORMED, LOUVER, MEMBRANE, PANTILES, SANDED } from './mesh'
import { bay, flat, tower, upper } from './steinhausPlan'
import { parapet, profile } from './steinhausShell'

const ochre='#edbd82',edge='#674838',tile='#9b614e'
const ridge=25.495,eave=23.764,wellX=18.234,wellZ=4.395
const fascia=23.298

// The clay roof is a ring of four trapezoids, steeper on the short
// sides. Their high edges form a rectangular opening over the plant.
function pitch(s:Section,end:boolean,detail:boolean){
  const x=(end?3:5)*bay,z=(end?5:3)*bay
  const a=end?wellZ:wellX,v=end?wellX:wellZ
  const p=s.at
  s.g.quad(p(x,eave,z),p(a,ridge,v),p(-a,ridge,v),p(-x,eave,z),
    tile,PANTILES,x*2,Math.hypot(z-v,ridge-eave),1,x-a)
  s.g.quad(p(-a,flat,v),p(-a,ridge,v),p(a,ridge,v),p(a,flat,v),'#aa8660',FORMED)
  s.box(0,ridge-.017,v,2*a+.148,.102,.177,edge)
  s.box(0,eave-.092,z,x*2,.182,.12,edge)
  s.g.quad(p(x,eave,z),p(-x,eave,z),p(-x,fascia,z),p(x,fascia,z),ochre,SANDED)
  s.block(-x,x,flat,fascia,z-1.302,z,ochre,SANDED)
  s.block(-x-.025,x+.025,22.901,fascia,z-.3,z+1.192,ochre)
  s.block(-x-.025,x+.025,22.837,22.907,z-.2,z+.942,'#bc8656')
  // Deep air intake screens behind the projecting eaves.
  for(let j=-x;j<x-.05;j+=bay){
    const t=s.turn(j,z)
    t.face(.237,bay-.237,21.035,22.796,.011,'#80644e',LOUVER,4,13)
    profile(t,-.185,.185,[[.007,20.659],[.007,23.819],[.602,23.819],[1.282,22.235],
      [1.282,21.867]],ochre,SANDED)
    if(detail){
      t.block(-.023,.023,22.884,23.814,.019,.554,'#c89661')
      t.box(bay/2,21.054,.049,bay-.39,.117,.181,'#ca955c')
    }
  }
}
function stack(s:Section,h:number,r:number,detail:boolean){
  const n=detail?24:12
  s.post(0,23.05,0,r+.088,.328,'#858680',n,r,ALUMINUM)
  s.post(0,23.378,0,r,h-23.518,'#b7bbba',n,r,ALUMINUM)
  // Rolled upper ring with a lowered dark centre and a real inner wall.
  const edge=(i:number,y:number,r:number)=>s.at(r*Math.cos(i*Math.PI*2/n),y,r*Math.sin(i*Math.PI*2/n))
  for(let i=0;i<n;i++){
    const a=edge(i,h,r+.052),b=edge(i+1,h,r+.052),p=edge(i,h,r-.071),q=edge(i+1,h,r-.071)
    s.g.quad(edge(i,h-.144,r+.052),a,b,edge(i+1,h-.144,r+.052),'#96938d',ALUMINUM)
    s.g.quad(a,p,q,b,'#dedbcf',ALUMINUM)
    s.g.quad(p,edge(i,h-.133,r-.071),edge(i+1,h-.133,r-.071),q,'#4a4d4b')
    s.g.tri(s.at(0,h-.133,0),edge(i+1,h-.133,r-.071),edge(i,h-.133,r-.071),'#252a29')
  }
}
function plant(s:Section,detail:boolean){
  s.block(-wellX,wellX,flat,20.782,-wellZ,wellZ,'#b4afa5',MEMBRANE)
  const metal='#9b9b91'
  for(const [u,b,v,d,h] of [
    [-16.34,-.57,-2.782,-1.579,23.771],[-16.15,-.57,1.127,2.617,23.149],
    [-4.25,.243,-4.138,-2.258,23.857],[.146,7.66,.845,3.013,23.958],
    [1.88,6.738,-3.333,-1.197,23.335],[7.91,9.453,-1.03,2.421,24.301],
    [5.734,12.877,-.966,.406,23.847],[10.835,17.4,1.478,2.318,23.73],
    [12.365,13.3,-3.526,3.348,23.921],
  ]){
    s.block(u,b,22.452,h,v,d,metal,ALUMINUM)
    if(detail){
      for(let x=u+.168;x<b;x+=1.328)s.box(x,h+.018,(d+v)/2,.049,.05,d-v+.057,'#c0bdb1',ALUMINUM)
      for(const x of [u+.216,b-.216])s.box(x,21.62,(d+v)/2,.134,1.708,.173,'#806e5d')
    }
  }
  for(const u of [1.104,3.64,6.244])stack(s.turn(u,1.971),26.759,1.026,detail)
  for(const u of [3.456,5.582])stack(s.turn(u,-2.367),26.211,.89,detail)
  for(const u of [-16.19,-13.355,-10.914,-8.61,-5.867,-3.336,9.344,12.031,15.19]){
    s.box(u,22.624,.136,.153,3.724,.152,'#8b7d6e')
    s.box(u,24.354,-.068,.194,.199,7.201,'#ab9d83')
  }
  if(detail){
    for(const [u,d,v,h,r] of [[-16.431,-4.504,-3.6,24.112,.12],[-16.205,-.15,3.179,24.27,.078],
      [-17.332,-.439,-.536,24.269,.114],[-16.7,-1.42,-.981,24.236,.167],[2.5,16.69,-3.805,24.341,.109]]){
      s.pipe([u,h,v],[d,h,v],r,'#cbc5b8',8)
      for(const x of [u,d])s.pipe([x,20.794,v],[x,h,v],r,'#ccc8bb',8)
    }
  }
  const {x,end,v,front,top}=tower
  s.block(x,end,flat,top-.116,v,front,'#c1aa91',FORMED)
  s.block(x-.033,end+.033,top-.17,top-.042,v-.034,front+.034,'#b0aa9a',MEMBRANE)
  s.curb(x,end,v,front,top-.1,top-.054,'#afa597','#ccc8bd',.143)
}
export function steinhausRoof(s:Section,detail:boolean){
  const {x,z}=upper
  s.block(-x+.075,x-.075,flat-.344,flat,-z+.075,z-.075,'#d4cbb7',MEMBRANE)
  parapet(s,x,z,flat,detail)
  for(let k=0;k<4;k++)pitch(s.turn(0,0,k*Math.PI/2),k%2===1,detail)
  for(const d of [-1,1])for(const side of [-1,1]){
    const a:[number,number,number]=[d*wellX,ridge,side*wellZ]
    const b:[number,number,number]=[d*5*bay,eave,side*3*bay]
    s.pipe(a,b,.074,'#ae7662')
  }
  plant(s,detail)
}
