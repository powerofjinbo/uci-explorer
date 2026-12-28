import {ALUMINUM,LOUVER,MEMBRANE,SANDED,SOLAR,shade,type XYZ} from './mesh'
import {deck,duct,gridB,northShell,parapet,parapetDepth,rims,solar,southShell,towerOrigin,units,
  type Array15,type Rim,type Unit} from './middleTowerPlan'
import {paleRoof,precast,TowerFace} from './middleTowerSkin'
import {plan} from './surveySites'
import {fan} from './roofFan'
import type {Films,Wings} from './middleTowerShell'

const near=(a:number,b:number)=>Math.abs(a-b)<.02
// A return rim gives way to the rim it meets at an outer corner and runs
// on through the thickness of the one it meets at an inner corner.
function trimmed(r:Rim):[number,number]{
  const {span:[a,b]}=r
  if(r.side==='n'||r.side==='s')return [a,b]
  const meets=(q:number)=>rims.find(o=>o.grid===r.grid&&(o.side==='n'||o.side==='s')&&near(o.plane,q)&&
    o.span[0]-.02<=r.plane&&o.span[1]+.02>=r.plane)
  const lo=meets(a),hi=meets(b)
  return [a+(lo?lo.side==='n'?parapetDepth:-parapetDepth:0),b+(hi?hi.side==='s'?-parapetDepth:parapetDepth:0)]
}
function edges(s:Wings){
  for(const r of rims){
    const e=new TowerFace(s[r.grid],undefined,r.side,r.plane),[a,b]=trimmed(r)
    e.lid(a,b,-parapetDepth,0,parapet,shade(precast,1.04),SANDED)
    e.back(a,b,deck-.04,parapet,precast,SANDED,-parapetDepth)
    // Free ends beside the link are closed.
    for(const [q,side] of [[a,'w'],[b,'e']] as const){
      if(r.side==='e'||r.side==='w')continue
      const d=r.side==='n'?1:-1,lo=Math.min(r.plane,r.plane+d*parapetDepth),hi=lo+parapetDepth
      const t=new TowerFace(s[r.grid],undefined,side,q)
      t.face(lo,hi,deck-.04,parapet,precast,SANDED,-.002)
    }
  }
  // Where the link roof meets a tower the outer side of the parapet shows.
  for(const [grid,side,plane,a,b] of [['a','s',-11.889,5.69,14.2],['b','s',-5.916,19.9,22.9],['b','n',4.091,9.08,14.1],['a','n',-1.05,16.1,19]] as const)
    new TowerFace(s[grid],undefined,side,plane).face(a,b,deck-.1,parapet,precast,SANDED,0)
}
function decks(s:Wings,detail:boolean){
  for(const ring of [northShell,southShell]){
    const p=ring.map(([u,v])=>plan(towerOrigin,u,v))
    s.a.g.cap(p.flat(),[],deck,paleRoof,MEMBRANE)
  }
  if(!detail)return
  // Grey walk pads follow the parapets about 2.5 m inside.
  const pads:[grid:'a'|'b',a:number,b:number,v:number,d:number][]=[
    ['a',-22.8,13,-25.4,-24.5],['a',-30.4,8,-15.3,-14.4],['b',26,40,-19.4,-18.5],['b',29,37.2,-8.9,-8],
    ['b',-27.4,8,6.3,7.2],['b',-27.4,9,16.7,17.6],['a',27.4,35.6,4.9,5.8],['a',19,32,15,15.9]]
  for(const [grid,a,b,v,d] of pads){
    const n=Math.max(1,Math.round((b-a)/1.5)),w=(b-a)/n
    for(let i=0;i<n;i++)s[grid].block(a+w*i+.02,a+w*(i+1)-.02,deck+.004,deck+.02,v,d,'#9c9d9a',SANDED)
  }
  s.b.block(12.1,13.9,deck-.045,deck-.03,-6.2,3.4,'#9c9d9a',SANDED)
}

export const panelTilt=Math.atan(.268)
function panels(s:Wings,r:Array15,detail:boolean){
  const g=s[r.grid],[lo,hi]=r.b,pitch=(hi-lo)/r.rows,y=(v:number)=>r.h+r.k*v
  for(const [a,b] of r.a){
    const n=Math.round((b-a)/1.02)
    for(let i=0;i<r.rows;i++){
      const v0=lo+pitch*i+.02,v1=v0+pitch-.04,p=g.at
      const top:XYZ[]=[p(a,y(v0),v0),p(a,y(v1),v1),p(b,y(v1),v1),p(b,y(v0),v0)]
      const low=top.map(([x,h,z]):XYZ=>[x,h-.045,z])
      g.g.quad(top[0],top[1],top[2],top[3],'#1f2f49',SOLAR,n,1)
      g.g.quad(low[3],low[2],low[1],low[0],'#b9bcbb')
      for(const [k,j] of [[0,3],[1,0],[2,1],[3,2]])g.g.quad(low[k],top[k],top[j],low[j],'#c3c6c7',ALUMINUM)
    }
    // Two rails carry the rows on short front and tall rear posts.
    const bays=Math.max(1,Math.round((b-a)/(detail?3.05:6.1))),step=(b-a-1)/bays
    for(let i=0;i<=bays;i++){
      const u=a+.5+step*i
      for(const v of [lo+.55,(lo+hi)/2,hi-.4])g.block(u-.035,u+.035,deck-.02,y(v)-.1,v-.035,v+.035,'#aeb2b3',ALUMINUM)
      const q=(d:number,x:number):XYZ=>g.at(u+x,y(d)-.1,d)
      g.g.quad(q(lo+.2,-.03),q(hi-.1,-.03),q(hi-.1,.03),q(lo+.2,.03),'#aeb2b3',ALUMINUM)
      if(!detail)continue
      g.pipe([u,y(lo+.55)-.2,lo+.55],[u,deck+.15,(lo+hi)/2],.018,'#aeb2b3',5)
      for(const v of [lo+.55,(lo+hi)/2,hi-.4])g.block(u-.14,u+.14,deck,deck+.06,v-.14,v+.14,'#8f918f',SANDED)
    }
  }
  if(!detail)return
  for(const [a,b] of r.a)for(const v of [lo+.55,(lo+hi)/2,hi-.4])
    g.pipe([a+.1,y(v)-.13,v],[b-.1,y(v)-.13,v],.03,'#aeb2b3',6)
}

function plant(s:Wings,p:Unit,detail:boolean){
  const g=s[p.grid],[a,b]=p.a,[c,d]=p.b,{top}=p,low=deck-.02
  if(p.kind==='lift'){
    g.block(a,b,low,top-.08,c,d,'#dedcd3',SANDED)
    g.block(a-.05,b+.05,top-.08,top,c-.05,d+.05,'#c9c9c3')
    if(!detail)return
    g.block(a-.02,a+.001,top-.95,top-.45,(c+d)/2-.35,(c+d)/2+.35,'#6e7274',LOUVER)
    for(const u of [a+.8,b-.8])g.post(u,top,(c+d)/2,.09,.26,'#a9adae',12,.09,ALUMINUM)
    return
  }
  if(p.kind==='hatch'){
    g.block(a,b,low,deck+.42,c,d,'#c2c4c1',ALUMINUM)
    // The guard around the hatch opens towards the middle of the roof.
    const h=p.top,at:[number,number][]=[[a-.25,c-.25],[b+.2,c-.25],[b+.2,d+.25],[a-.25,d+.25]]
    for(const [u,v] of at)g.box(u,(deck+h)/2,v,.045,h-deck,.045,'#b9a23b',ALUMINUM)
    for(const y of detail?[h-.02,deck+.62]:[h-.02])for(let i=0;i<3;i++)g.pipe([at[i][0],y,at[i][1]],[at[i+1][0],y,at[i+1][1]],.022,'#b9a23b',detail?7:4)
    return
  }
  // Packaged units stand on two rails above the membrane.
  for(const v of [c+.2,d-.3])g.block(a+.05,b-.05,low,deck+.16,v,v+.1,'#7d8183',ALUMINUM)
  if(p.kind==='fan'){
    g.block(a,b,deck+.16,top-.13,c,d,'#bfc2c0',ALUMINUM)
    const r=Math.min((b-a)/2,(d-c)/4)-.07
    for(const v of [c+(d-c)*.27,c+(d-c)*.73])fan(g,(a+b)/2,v,top-.1,r,detail)
  }else{
    g.block(a,b,deck+.16,top,c,d,'#c6c8c5',ALUMINUM)
    if(b-a>2)for(const u of [a+(b-a)*.28,a+(b-a)*.72])fan(g,u,(c+d)/2,top+.03,Math.min(.52,(d-c)/2-.18),detail)
  }
  if(!detail)return
  const e=new TowerFace(g,undefined,'s',d),w=(b-a)/Math.max(1,Math.round((b-a)/1.1))
  for(let u=a;u<b-.1;u+=w)e.face(u+.07,u+w-.07,deck+.32,top-.34,'#7f8587',LOUVER,.004)
}
// A silver exhaust duct rises from the deck, turns and falls away again.
function exhaust(s:Wings,detail:boolean){
  const {grid,a,b,r,high,low}=duct,g=s[grid],sides=detail?18:9
  const path:XYZ[]=[[a,deck,b[0]+r],[a,high-r-.35,b[0]+r],[a,high-r-.1,b[0]+r+.16],[a,high-r,b[0]+r+.42],[a,low-r,b[1]]]
  for(let i=1;i<path.length;i++)g.pipe(path[i-1],path[i],r,'#c9cdcd',sides)
  g.block(a-r-.1,a+r+.1,deck,low+.02,b[1]-.05,b[1]+.62,'#bfc3c3',ALUMINUM)
  fan(g,a,b[1]+.29,low+.05,.42,detail)
  for(const v of [b[0]+2.6,b[0]+4.8]){
    const y=(high-r)+(low-high)*(v-b[0]-r-.42)/(b[1]-b[0]-r-.42)-r
    for(const u of [a-.38,a+.38])g.block(u-.025,u+.025,deck,y+.02,v-.025,v+.025,'#8f9496',ALUMINUM)
    g.block(a-.42,a+.42,y-.03,y+.02,v-.03,v+.03,'#8f9496',ALUMINUM)
  }
}

export function middleTowerRoof(s:Wings,f:Films){
  const detail=!!f
  decks(s,detail)
  edges(s)
  for(const r of solar)panels(s,r,detail)
  for(const u of units)plant(s,u,detail)
  exhaust(s,detail)
  // Slim aerials by the two east ends.
  for(const [u,v] of [[37.5,-11.5],[34.5,11]]){
    const c=gridB.c,k=gridB.s,a=u*c+v*k,b=v*c-u*k
    s.b.post(a,deck-.01,b,.03,3.9,'#a9acaa',detail?8:4,.016)
  }
  if(!detail)return
  // Soil vents in pairs along the solar rows.
  for(const [grid,u,v] of [['a',-15.5,-14.1],['a',-9.4,-14.1],['a',2.4,-21],['b',29.5,-13],['b',-14,18.1],['b',-3.2,6.1],['a',28,11.8]] as const)
    for(const d of [0,.5])s[grid].post(u+d,deck,v,.055,.48,'#8f9392',10)
}
