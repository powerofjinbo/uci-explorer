import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,SANDED,SOLAR,shade,type XYZ} from './mesh'
import type {XY} from './surveySites'
import {between,coping,deckRed,gable,ivory,joints,parapet,plate,red,rose,sheet,shell,stucco,white} from './brenEventsForm'
import {brenEventsArena as arena,brenEventsDeck as deck,brenEventsDock,brenEventsDockRoof,brenEventsFolds,brenEventsLevels as level,
  brenEventsLowRoof,brenEventsLowRoofOutline,brenEventsNorthRoof,brenEventsNorthWing,brenEventsPorch as porch,brenEventsRuns,
  brenEventsSolar as solar,brenEventsStrip,brenEventsTowers as tower,brenEventsVaults as vaults,brenEventsWing,vaultFoot,
  type BrenEventsArc} from './brenEventsPlan'

// Height of the fitted deck, on the same triangles as the mesh.
export function brenEventsDeckHeight(u:number,v:number){
  const find=(x:number,list:number[])=>{
    let i=0
    while(i<list.length-2&&x>list[i+1])i++
    return [i,Math.max(0,Math.min(1,(x-list[i])/(list[i+1]-list[i])))] as const
  }
  const [i,s]=find(u,deck.u),[j,t]=find(v,deck.v),h=deck.y
  return s+t<=1
    ?h[j][i]+(h[j][i+1]-h[j][i])*s+(h[j+1][i]-h[j][i])*t
    :h[j+1][i+1]+(h[j+1][i]-h[j+1][i+1])*(1-s)+(h[j][i+1]-h[j+1][i+1])*(1-t)
}
function arenaDeck(s:Section){
  const {u,v,y}=deck
  for(let j=1;j<v.length;j++)for(let i=1;i<u.length;i++){
    const at=(a:number,b:number)=>s.at(u[a],y[b][a],v[b])
    s.g.tri(at(i-1,j-1),at(i-1,j),at(i,j-1),deckRed,MEMBRANE)
    s.g.tri(at(i,j-1),at(i-1,j),at(i,j),deckRed,MEMBRANE)
  }
  // The deck and the crests of the vaults were fitted on their own. A strip
  // of flashing closes the few centimetres between them.
  const edge=(a:XY,h:number,b:XY,k:number,crest:number,n:XYZ)=>{
    if(Math.max(Math.abs(h-crest),Math.abs(k-crest))<.002)return
    const q:[XYZ,XYZ,XYZ,XYZ]=[[a[0],crest,a[1]],[a[0],h,a[1]],[b[0],k,b[1]],[b[0],crest,b[1]]]
    sheet(s,q,n,'#b9a89a',MEMBRANE)
    sheet(s,q,[-n[0],0,-n[2]],'#b9a89a',MEMBRANE)
  }
  const top=(a:BrenEventsArc)=>a.y+a.r,last=v.length-1,end=u.length-1
  for(let i=1;i<u.length;i++){
    edge([u[i-1],v[0]],y[0][i-1],[u[i],v[0]],y[0][i],top(vaults.north),[0,0,-1])
    edge([u[i-1],v[last]],y[last][i-1],[u[i],v[last]],y[last][i],top(vaults.south),[0,0,1])
  }
  for(let j=1;j<v.length;j++)edge([u[end],v[j-1]],y[j-1][end],[u[end],v[j]],y[j][end],top(vaults.east),[1,0,0])
}

// One arc from the gutter ledge to the tangent with the deck. The long
// direction is u for the two side vaults and v for the end vault.
export function vaultProfile(arc:BrenEventsArc,side:-1|1,n:number):XY[]{
  const start=Math.asin((level.ledge-arc.y)/arc.r)
  return Array.from({length:n+1},(_,i)=>{
    const a=start+(Math.PI/2-start)*i/n
    return [arc.centre+side*arc.r*Math.cos(a),arc.y+arc.r*Math.sin(a)]
  })
}
// Laps of the end vault are photographed 1.4, 3.3, 5.3 ... m from the south
// tower. The two side vaults repeat that spacing.
export const vaultSeam={first:1.4,pitch:1.93}
export function vaultLaps(from:number,to:number){
  const out=[to]
  for(let t=to-vaultSeam.first;t>from+.4;t-=vaultSeam.pitch)out.push(t)
  return [...out,from].reverse()
}
function vault(s:Section,arc:BrenEventsArc,side:-1|1,from:number,to:number,along:'u'|'v',detail:boolean){
  const p=vaultProfile(arc,side,detail?16:8),laps=detail?vaultLaps(from,to):[from,to],n=laps.length-1
  const at=(t:number,[q,y]:XY,lift=0):XYZ=>{
    const nq=(q-arc.centre)/arc.r,ny=(y-arc.y)/arc.r
    return along==='u'?[t,y+ny*lift,q+nq*lift]:[q+nq*lift,y+ny*lift,t]
  }
  const normal=([q,y]:XY):XYZ=>{
    const nq=(q-arc.centre)/arc.r,ny=(y-arc.y)/arc.r,{c,s:k}=s.grid
    return along==='u'?[-k*nq,ny,c*nq]:[c*nq,ny,k*nq]
  }
  for(let i=0;i<n;i++)for(let j=1;j<p.length;j++){
    const a=laps[i],b=laps[i+1],q=[at(a,p[j-1]),at(a,p[j]),at(b,p[j]),at(b,p[j-1])],m=[p[j-1],p[j],p[j],p[j-1]].map(normal)
    const order=(along==='u')===(side>0)?[3,2,1,0]:[0,1,2,3]
    s.g.smoothPanel(order.map(k=>s.at(...q[k])),order.map(k=>m[k]),white,SANDED,0,0,1,1)
  }
  if(!detail)return
  // Lapped joints between the sheets, a few millimetres proud.
  for(let i=1;i<n;i++)for(let j=1;j<p.length;j++){
    const t=laps[i]
    sheet(s,[at(t-.035,p[j-1],.012),at(t-.035,p[j],.012),at(t+.035,p[j],.012),at(t+.035,p[j-1],.012)],
      along==='u'?[0,1,side]:[side,1,0],'#d3d8dc',SANDED)
  }
}
function vaultsAndLedges(s:Section,detail:boolean){
  vault(s,vaults.north,-1,arena.west,tower.west,'u',detail)
  vault(s,vaults.south,1,arena.west,tower.west,'u',detail)
  vault(s,vaults.east,1,tower.north[1],tower.south[0],'v',detail)
  // The gutter ledges at the feet and the walls that carry them.
  const n=vaults.north.centre-vaultFoot(vaults.north),d=vaults.south.centre+vaultFoot(vaults.south),e=vaults.east.centre+vaultFoot(vaults.east)
  const sides:[XY[],number,number,boolean][]=[
    [[[12.51,arena.north],[arena.west,arena.north]],n-arena.north,3.6,true],
    [[[arena.west,arena.south],[12.2,arena.south]],arena.south-d,3.6,true],
    [[[arena.east,tower.south[0]],[arena.east,tower.north[1]]],arena.east-e,3.4,false],
  ]
  for(const [path,w,lo,long] of sides){
    const k=shell(s,path,detail),l=k.line.length
    // The side walls stop in line with the low west wall. Only the part
    // above the slot runs out with the high gable.
    const west=long?Math.abs(arena.west+39.72):0,[a,b]=path[0][0]===arena.west?[west,l]:[0,l-west]
    k.deck(0,l,-w,0,level.ledge,coping)
    stucco(k,a,b,lo,level.ledge,level.band,rose)
    if(long)k.face(a>0?0:b,a>0?a:l,arena.slot[1],level.ledge,0,rose)
    k.bar(0,l,level.ledge,level.ledge+.12,-.26,.03,coping)
    // Pours of 2.24 m, first counted from the south tower.
    joints(k,Array.from({length:Math.floor((l-1.07)/2.24)+1},(_,i)=>1.07+i*2.24).filter(t=>t>a+.3&&t<b-.3),lo+.2,level.ledge)
    if(long&&detail)k.bar(a,b,lo+.1,lo+.26,-.01,.05,shade(rose,.8))
  }
}

// West end of the high roof. Its wall follows both vaults and stands over a
// continuous slot. No return and no photograph shows what lies inside it,
// so the back is a plain dark louvre.
function westEnd(s:Section,detail:boolean){
  const n=detail?16:8,[lo,hi]=arena.slot
  const path:XY[]=[[arena.north,hi],[arena.north,level.ledge+.12],...vaultProfile(vaults.north,-1,n),
    ...deck.v.map((v,j):XY=>[v+(j?j===deck.v.length-1?-.01:0:.01),deck.y[j][0]]),...vaultProfile(vaults.south,1,n).reverse(),
    [arena.south,level.ledge+.12],[arena.south,hi]]
  gable(s,arena.west,path,-1,rose)
  const back=-38.85
  sheet(s,[[arena.west,hi,arena.north],[arena.west,hi,arena.south],[back,hi,arena.south],[back,hi,arena.north]],[0,-1,0],shade(rose,.7))
  sheet(s,[[back,lo-.4,arena.north],[back,hi,arena.north],[back,hi,arena.south],[back,lo-.4,arena.south]],[-1,0,0],'#5c5a55',LOUVER)
  sheet(s,[[-39.72,lo-.38,arena.north],[-39.72,lo-.38,arena.south],[back,lo-.38,arena.south],[back,lo-.38,arena.north]],[0,1,0],red,MEMBRANE)
  // Ends of the slot: the side walls seen from inside, with their thickness.
  for(const [v,n] of [[arena.north,1],[arena.south,-1]] as [number,number][]){
    const q=v+n*.2
    sheet(s,[[-39.72,lo-.4,q],[-39.72,hi,q],[back,hi,q],[back,lo-.4,q]],[0,0,n],shade(rose,.85))
    sheet(s,[[-39.72,lo-.4,v],[-39.72,hi,v],[-39.72,hi,q],[-39.72,lo-.4,q]],[-1,0,0],rose)
  }
  if(!detail)return
  // Thin cap along the deck and round the vault ends.
  const rim=path.slice(2,-2)
  for(let i=1;i<rim.length;i++){
    const [a,b]=[rim[i-1],rim[i]],up=(p:XY,h:number,u:number):XYZ=>[u,p[1]+h,p[0]]
    sheet(s,[up(a,.07,arena.west-.03),up(b,.07,arena.west-.03),up(b,.07,arena.west+.28),up(a,.07,arena.west+.28)],[0,1,0],coping)
    sheet(s,[up(a,-.05,arena.west-.03),up(b,-.05,arena.west-.03),up(b,.07,arena.west-.03),up(a,.07,arena.west-.03)],[-1,0,0],coping)
    sheet(s,[up(a,-.05,arena.west+.28),up(b,-.05,arena.west+.28),up(b,.07,arena.west+.28),up(a,.07,arena.west+.28)],[1,0,0],coping)
  }
  for(const v of [-20.4,-10.2,0,10.2,20.4])sheet(s,[[arena.west-.004,hi,v-.01],[arena.west-.004,12.25,v-.01],[arena.west-.004,12.25,v+.01],[arena.west-.004,hi,v+.01]],[-1,0,0],'#8d8164')
}

// Corner towers. Only the outer vertical edge towards the court is rounded.
function towers(s:Section,detail:boolean){
  const {west,east,r}=tower
  for(const [[a,b],outer] of [[tower.north,-1],[tower.south,1]] as [[number,number],-1|1][]){
    const arc=(from:number,to:number,v:number):XY[]=>Array.from({length:7},(_,i)=>{
      const t=(from+(to-from)*i/6)*Math.PI/2
      return [east-r+r*Math.cos(t),v+r*Math.sin(t)]
    })
    const path:XY[]=outer>0
      ?[[west,a],[west,b],...arc(1,0,b-r),[east,a],[west,a]]
      :[[west,b],[east,b],...arc(0,-1,a+r),[west,a],[west,b]]
    const e=shell(s,path,detail),l=e.line.length
    e.face(0,l,3.4,level.tower,0,rose)
    parapet(e,0,l,level.towerRoof,level.tower,.3)
    const top:XY[]=path.slice(0,-1)
    plate(s,top,level.towerRoof,deckRed)
    if(!detail)continue
    // Two pours, and three panels on each long face.
    for(const y of [6.45,9.57])e.bar(0,l,y-.01,y+.01,-.01,.004,'#a8977a',SANDED,false)
    for(let i=1;i<path.length;i++){
      const w=e.line.s[i]-e.line.s[i-1]
      if(w>4)joints(e,[e.line.s[i-1]+w/3,e.line.s[i-1]+2*w/3],3.8,level.tower-.1,'#a8977a')
    }
  }
}

function lowRoofs(s:Section,detail:boolean){
  // The low roof folds between shallow ridges and valleys. The court side
  // is one level bay with four wells, each lined down to the soffit.
  const fold=(_:number,v:number)=>brenEventsLowRoof(v),lines=brenEventsFolds
  for(let i=1;i<lines.length;i++){
    const part=between(brenEventsLowRoofOutline,lines[i-1],lines[i])
    const holes=lines[i]<=porch.a+.01&&lines[i-1]>=porch.b-.01?porch.wells.map(([a,b])=>[Math.max(a,lines[i-1]),Math.min(b,lines[i])]).filter(([a,b])=>b>a):[]
    if(!holes.length){plate(s,part,fold,red);continue}
    // The deck is split along the wells, which may cross a fold.
    const strips=(u:number,to:number,a:number,b:number)=>plate(s,[[u,a],[to,a],[to,b],[u,b]],fold,red)
    strips(arena.east,porch.back,lines[i-1],lines[i])
    strips(porch.inner,porch.front,lines[i-1],lines[i])
    let v=lines[i-1]
    for(const [a,b] of holes){
      if(a>v)strips(porch.back,porch.inner,v,a)
      v=b
    }
    if(v<lines[i])strips(porch.back,porch.inner,v,lines[i])
  }
  for(const [a,b] of porch.wells){
    const top=4.07,q:[XY,XY,XYZ][]=[[[porch.back,a],[porch.inner,a],[0,0,1]],[[porch.back,b],[porch.inner,b],[0,0,-1]],
      [[porch.back,a],[porch.back,b],[1,0,0]],[[porch.inner,a],[porch.inner,b],[-1,0,0]]]
    for(const [[u,v],[p,r],n] of q){
      sheet(s,[[u,level.porch,v],[u,top,v],[p,top,r],[p,level.porch,r]],n,ivory)
      // Curb with a cap around each opening.
      const [x,z]=[-n[0]*.3,-n[2]*.3],ex=n[2]?.3:0,ez=n[0]?.3:0
      sheet(s,[[u-ex,top,v-ez],[p+ex,top,r+ez],[p+ex+x,top,r+ez+z],[u-ex+x,top,v-ez+z]],[0,1,0],coping)
      sheet(s,[[u-ex+x,3.5,v-ez+z],[u-ex+x,top,v-ez+z],[p+ex+x,top,r+ez+z],[p+ex+x,3.5,r+ez+z]],[-n[0],0,-n[2]],coping)
    }
  }
  plate(s,[[12.51,arena.north],...brenEventsNorthWing.slice(0,-1)],(_,v)=>brenEventsNorthRoof(v),red)
  plate(s,[[1.91,arena.south],...brenEventsWing.slice(1)],level.wingRoof,red)
  plate(s,[[-39.72,-37.42],[12.51,-37.42],[12.51,arena.north],[-39.72,arena.north]],level.strip,red)
  plate(s,[[-39.72,arena.south],[1.91,arena.south],[1.91,32.49],[-39.72,32.49]],level.strip,red)
  plate(s,brenEventsDock,u=>brenEventsDockRoof(u),red)
  const wing=shell(s,brenEventsWing,detail),north=shell(s,brenEventsNorthWing,detail),strip=shell(s,brenEventsStrip,detail),dock=shell(s,brenEventsDock,detail)
  parapet(wing,0,wing.line.length,level.wingRoof,level.wing)
  const w=shell(s,[[1.91,arena.south],[1.91,32.49]],detail)
  w.face(0,w.line.length,3.6,level.wing,0,ivory)
  parapet(w,0,w.line.length,level.wingRoof,level.wing)
  parapet(north,0,north.line.length,6.76,level.wing)
  parapet(strip,0,strip.line.length,level.strip,level.low)
  parapet(dock,0,dock.line.length,-.5,level.dock)
}

function solarRows(s:Section,detail:boolean){
  const {pitch,first,module:m,slope,tilt,y,north,south}=solar,half=slope/2,c=Math.cos(tilt),k=Math.sin(tilt)
  const n:XYZ=[-k,c,0]
  for(const [g,start] of first.entries())for(const [i,side,from,count] of brenEventsRuns(g)){
    const u=start+i*pitch,edge=side<0?north:south,a=edge+side*from*m,b=a+side*count*m,lo=Math.min(a,b),hi=Math.max(a,b)
    // Points on the inclined plane: q along the slope, lift off its face.
    const at=(q:number,v:number,lift=0):XYZ=>[u+q*c-lift*k,y+q*k+lift*c,v]
    if(!detail){
      sheet(s,[at(-half,lo),at(half,lo),at(half,hi),at(-half,hi)],n,'#4b5058',SOLAR,1,count)
      sheet(s,[at(half,lo),at(half,hi),at(half,hi,-.06),at(half,lo,-.06)],[1,0,0],'#a7a69e')
      continue
    }
    for(let j=0;j<count;j++){
      const p=lo+j*m,q=p+m
      sheet(s,[at(-half,p),at(half,p),at(half,q),at(-half,q)],n,'#b9b8b0',ALUMINUM)
      sheet(s,[at(-half+.035,p+.025,.003),at(half-.035,p+.025,.003),at(half-.035,q-.025,.003),at(-half+.035,q-.025,.003)],n,'#4b5058',SOLAR,1,1)
    }
    const rim='#a7a69e'
    sheet(s,[at(half,lo),at(half,hi),at(half,hi,-.045),at(half,lo,-.045)],[1,0,0],rim,ALUMINUM)
    sheet(s,[at(-half,lo),at(-half,hi),at(-half,hi,-.045),at(-half,lo,-.045)],[-1,0,0],rim,ALUMINUM)
    for(const [v,d] of [[lo,-1],[hi,1]])sheet(s,[at(-half,v),at(half,v),at(half,v,-.045),at(-half,v,-.045)],[0,0,d],rim,ALUMINUM)
    sheet(s,[at(-half,lo,-.045),at(half,lo,-.045),at(half,hi,-.045),at(-half,hi,-.045)],[k,-c,0],'#8b8a84',ALUMINUM)
    // Two purlins on short frames that reach down to the draining deck.
    for(const q of [-.45,.45]){
      const [pu,py]=at(q,0,-.09)
      s.box(pu,py,(lo+hi)/2,.06,.08,hi-lo+.1,rim,ALUMINUM)
    }
    const legs=Math.max(1,Math.round((hi-lo)/2.9))
    for(let j=0;j<=legs;j++){
      const v=lo+.25+(hi-lo-.5)*j/legs
      for(const q of [-.45,.45]){
        const [pu,py]=at(q,v,-.13),foot=brenEventsDeckHeight(pu,v)
        s.box(pu,(py+foot)/2,v,.055,py-foot,.055,rim,ALUMINUM)
      }
      const [pa]=at(-.45,v),[pb]=at(.45,v),base=Math.max(brenEventsDeckHeight(pa,v),brenEventsDeckHeight(pb,v))
      s.box(u,base+.04,v,1.15,.05,.09,'#8b8a84',ALUMINUM)
    }
  }
}

// Positions from the 2026 photograph, corrected for the lean of the roof
// with the lidar parapets. Sizes to about 0.2 m.
export const brenEventsFans:[u:number,v:number,r:number,h:number][]=[
  [34.6,-17.4,.4,.7],[34.6,-19.4,.42,.72],[35,14.6,.38,.67],[34.6,16.5,.44,.7],[27.7,35.4,.38,.9],[29.6,35.4,.38,.9],[29,37.7,.36,.8],[38.1,-14.9,.3,.45],
]
function equipment(s:Section,detail:boolean){
  const fan=(u:number,v:number,y:number,r:number,h:number)=>{
    const n=detail?18:8,c='#c5c6c2'
    s.box(u,y+.1,v,r*1.7,.2,r*1.7,'#a9a79f',ALUMINUM)
    s.post(u,y+.2,v,r*.74,h*.45,c,n,r*.74,ALUMINUM)
    s.post(u,y+.2+h*.36,v,r,h*.3,c,n,r*.92,ALUMINUM)
    s.post(u,y+.2+h*.66,v,r*.92,h*.12,'#d3d4d0',n,r*.35,ALUMINUM)
  }
  for(const [u,v,r,h] of brenEventsFans)fan(u,v,brenEventsLowRoof(v)-.02,r,h)
  fan(-42.3,-11.13,brenEventsDockRoof(-42.3)-.02,.6,1.15)
  s.box(36.6,brenEventsLowRoof(33.8)+.29,33.8,1.25,.6,2.6,'#c9c9c4',detail?LOUVER:ALUMINUM)
  if(detail)s.box(36.6,brenEventsLowRoof(33.8)+.61,33.8,1.33,.05,2.68,'#d6d6d1',ALUMINUM)
  for(const v of [-32.6,27.5]){
    s.box(14.5,level.towerRoof+.17,v,1.1,.36,1.1,'#ddd0ad')
    if(detail)s.box(14.5,level.towerRoof+.37,v,1.2,.05,1.2,coping,ALUMINUM)
  }
  s.box(11.2,brenEventsDeckHeight(11.2,16.3)+.2,16.3,.55,.44,.55,'#e6e7e4')
  if(!detail)return
  // Round vent high on the ticket wing, a dish on the dock and a small mast.
  const y=brenEventsDockRoof(-49.3)
  s.post(-49.3,y,3.4,.05,.75,'#8d9091',8)
  for(let i=0;i<20;i++){
    const at=(j:number,r:number,d:number):XYZ=>[-49.3+r*Math.cos(j*Math.PI/10),y+.8+d+.35*r*Math.sin(j*Math.PI/10),3.4+r*Math.sin(j*Math.PI/10)]
    sheet(s,[at(i,0,0),at(i,.85,.12),at(i+1,.85,.12),at(i+1,.02,0)],[0,1,-.3],'#e4e5e2',ALUMINUM)
    sheet(s,[at(i,0,-.02),at(i,.85,.1),at(i+1,.85,.1),at(i+1,.02,-.02)],[0,-1,.3],'#b9bab7',ALUMINUM)
  }
  const m=brenEventsLowRoof(36.4)
  s.post(23.9,m,36.4,.035,1.2,'#8d9091',8)
  for(const a of [0,2.1,4.2])s.pipe([23.9+1*Math.cos(a),m+.05,36.4+1*Math.sin(a)],[23.9,m+.75,36.4],.022,'#a5a7a5',5)
  s.box(23.9,m+1.25,36.4,.5,.3,.12,'#494b4c',ALUMINUM)
}

export function brenEventsRoof(s:Section,detail:boolean){
  arenaDeck(s)
  vaultsAndLedges(s,detail)
  westEnd(s,detail)
  towers(s,detail)
  lowRoofs(s,detail)
  solarRows(s,detail)
  equipment(s,detail)
}
