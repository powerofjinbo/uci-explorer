import type {Section} from './construction'
import {ALUMINUM,EXPOSED,LOUVER,SAIL,SANDED} from './mesh'
import {coolers,curb,leanTo,linkDoor,paneColumns,porchColumns,porchDoor,sill,threshold,type GlassHouse} from './uciGreenhousePlan'
import {along,bar,extrude,sheet,slope,tone,type Cut} from './uciGreenhouseShape'

// Whitewashed panes in slim metal bars. The sheets are opaque with a soft
// transmitted tint, so nothing has to be drawn or sorted behind them.
const roofPane='#d2dadc',wallPane='#c0cac4',skirt='#b7b8ad',rust='#a99d82'
const white='#d9dcda',seam='#7d878b',rail='#5f676a',concrete='#8f8c83',grille='#555b5c'

type Hole={a:number,b:number}

// One straight elevation. Local +u runs to the right as seen from outside.
// The marks give the ends of bays, each divided into equal panes.
function glazing(t:Section,marks:number[],panes:number[],top:number,foot:number,detail:boolean,
  o:{door?:Hole,louvres?:number[],skip?:Hole}={}){
  const middle=sill+(top-sill)*.49
  for(let i=1;i<marks.length;i++){
    const a=marks[i-1],b=marks[i]
    if(o.door&&a>=o.door.a-.01&&b<=o.door.b+.01)continue
    if(o.skip&&a>=o.skip.a-.01&&b<=o.skip.b+.01)continue
    const n=panes[i-1],w=(b-a)/n
    t.face(a,b,foot,curb,.045,concrete,EXPOSED)
    t.lid(a,b,-.02,.045,curb,concrete,EXPOSED)
    t.face(a,b,curb,sill,0,tone(skirt,i),SANDED)
    if(!detail){
      t.face(a,b,sill,top,0,wallPane,SAIL)
      continue
    }
    // Splash staining on the lower boards seen along the lawn.
    t.face(a+.04,b-.04,curb+.005,curb+.093+.023*((i*7)%3),.003,tone(rust,i),SANDED)
    for(let j=0;j<n;j++){
      const l=a+j*w,r=l+w,number=(i-1)*n+j
      if(o.louvres?.some(c=>c>l&&c<r)){
        t.face(l,r,sill,middle,0,tone(wallPane,number),SAIL)
        louvre(t,l,r,middle,top)
      }else{
        t.face(l,r,sill,middle,0,tone(wallPane,number),SAIL)
        t.face(l,r,middle,top,0,tone(wallPane,number,2),SAIL)
      }
      if(j)t.box(l,(sill+top)/2,.012,.026,top-sill,.034,white,ALUMINUM)
    }
    t.box((a+b)/2,middle,.008,b-a,.02,.022,'#99a3a4',ALUMINUM)
  }
  const spans:[number,number][]=o.door?[[marks[0],o.door.a],[o.door.b,marks.at(-1)!]]:[[marks[0],marks.at(-1)!]]
  for(const [a,b] of spans){
    if(b-a<.05)continue
    t.box((a+b)/2,sill+.012,.03,b-a,.05,.07,white,ALUMINUM)
    t.box((a+b)/2,sill-.032,.024,b-a,.04,.052,rail,ALUMINUM)
  }
  for(const u of marks){
    if(o.door&&u>o.door.a+.01&&u<o.door.b-.01)continue
    t.box(u,(foot+top)/2,.026,.075,top-foot,.07,white,ALUMINUM)
    if(detail)t.box(u,curb+.03,.05,.13,.055,.1,'#a8a9a4',ALUMINUM)
  }
}

function louvre(t:Section,a:number,b:number,y:number,top:number){
  t.face(a,b,y,top,-.11,grille,LOUVER)
  t.block(a,a+.025,y,top,-.11,.02,white,ALUMINUM)
  t.block(b-.025,b,y,top,-.11,.02,white,ALUMINUM)
  const n=6,h=(top-y)/n
  for(let i=0;i<n;i++){
    const l=y+h*i,p=t.at
    t.g.quad(p(b-.025,l,.025),p(b-.025,l+h*.86,-.07),p(a+.025,l+h*.86,-.07),p(a+.025,l,.025),'#dfe0da',ALUMINUM)
  }
}

// Paired leaves set back behind the frame, with a dark locking bar at the
// middle rail. Two small yellow plates carry no legible wording.
function doors(t:Section,a:number,b:number,foot:number,head:number,top:number,detail:boolean,signs=false){
  const back=-.09,x=(a+b)/2,y=threshold
  t.face(a,b,head,top,0,tone(wallPane,3),SAIL)
  t.face(a,b,foot,y,.02,concrete,EXPOSED)
  t.lid(a,b,back,.02,y,'#a09c92',EXPOSED)
  t.face(a,b,y,head,back,'#c3c9c6',SAIL)
  for(const [u,k] of [[a,1],[b,-1]] as const){
    const p=t.at,q=[p(u,y,back),p(u,y,0),p(u,head,0),p(u,head,back)] as const
    if(k>0)t.g.quad(q[0],q[3],q[2],q[1],white,ALUMINUM)
    else t.g.quad(q[1],q[2],q[3],q[0],white,ALUMINUM)
    t.box(u,(y+head)/2,.028,.07,head-y,.07,white,ALUMINUM)
  }
  t.box(x,head+.02,.03,b-a+.1,.07,.075,white,ALUMINUM)
  t.box(x,(y+head)/2,back+.014,.03,head-y,.04,'#6f787a',ALUMINUM)
  if(!detail)return
  for(const k of [-1,1])for(const e of [.04,(b-a)/2-.045])
    t.box(x+k*e,(y+head)/2,back+.018,.05,head-y-.02,.032,white,ALUMINUM)
  for(const h of [y+.06,porchDoor.rail+.03,head-.04])t.box(x,h,back+.02,b-a-.1,.055,.03,white,ALUMINUM)
  t.box(x,porchDoor.rail+.075,back+.055,Math.min(.95,b-a-.2),.035,.045,'#3e4446',ALUMINUM)
  if(signs)for(const k of [-1,1])t.box(x+k*.22,.52,back+.026,.17,.3,.008,'#c9a640',ALUMINUM)
}

// A gable triangle above the eaves, divided to match the wall below.
function gable(t:Section,l:Cut,crown:Cut,r:Cut,n:number,detail:boolean){
  const height=(u:number)=>u<crown[0]?l[1]+(crown[1]-l[1])*(u-l[0])/(crown[0]-l[0])
    :r[1]+(crown[1]-r[1])*(r[0]-u)/(r[0]-crown[0])
  const base=Math.min(l[1],r[1])
  for(const [a,b] of [[l[0],crown[0]],[crown[0],r[0]]]){
    const k=detail?Math.max(1,Math.round(n*(b-a)/(r[0]-l[0]))):1
    for(let i=0;i<k;i++){
      const u=a+(b-a)*i/k,e=a+(b-a)*(i+1)/k
      sheet(t,u,e,base,height(u),height(e),0,detail?tone(wallPane,i,3):wallPane)
      if(detail&&(i||a!==l[0]))t.box(u,(base+height(u))/2,.012,.028,height(u)-base,.032,white,ALUMINUM)
    }
  }
  if(detail)t.box((l[0]+r[0])/2,base,.02,r[0]-l[0],.05,.05,white,ALUMINUM)
}

function pitch(s:Section,low:Cut,high:Cut,marks:number[],rows:number,detail:boolean){
  const a=marks[0],b=marks.at(-1)!
  if(!detail){
    slope(s,low,high,a,b,roofPane)
    // Keep one bar per bay so the pitch does not go blank at a distance.
    for(let i=paneColumns;i<marks.length-1;i+=paneColumns)bar(s,low,high,marks[i],.05,.024,'#aab3b5',ALUMINUM)
    return
  }
  for(let i=1;i<marks.length;i++)for(let j=0;j<rows;j++)
    slope(s,along(low,high,j/rows),along(low,high,(j+1)/rows),marks[i-1],marks[i],tone(roofPane,i,j))
  const r=Math.hypot(high[0]-low[0],high[1]-low[1])
  for(let j=1;j<rows;j++)
    slope(s,along(low,high,j/rows-.009/r,.004),along(low,high,j/rows+.009/r,.004),a,b,seam,SANDED)
  // The first and last bars stay over the sheet at the open verges.
  for(const v of marks)bar(s,low,high,Math.min(b-.016,Math.max(a+.016,v)),.03,.024,'#aab3b5',ALUMINUM)
}

// Hinged ridge sashes on both sides. The gap under the raised north sashes
// is a real step in the scan, the south ones are almost shut.
function ridgeVent(s:Section,h:GlassHouse,a:number,b:number,detail:boolean){
  const crown:Cut=[h.ridge,h.crest+.015],n=Math.round((b-a)/9.4)
  for(const eave of [[h.eaveW,h.west],[h.eaveE,h.east]]){
    const low:Cut=[eave[1]+(eave[1]<h.ridge?-h.drip:h.drip),eave[0]]
    const w=Math.abs(h.ridge-low[0]),t=1-.64/w
    const seat=along(low,[h.ridge,h.crest],t),lip:Cut=[seat[0],seat[1]+h.vent]
    for(let i=0;i<n;i++){
      const l=a+(b-a)*i/n+.03,r=a+(b-a)*(i+1)/n-.03
      slope(s,lip,crown,l,r,tone(roofPane,i,1))
      const p=s.at,out=lip[0]>h.ridge
      const [x,z]=out?[l,r]:[r,l]
      s.g.quad(p(seat[0],seat[1],x),p(lip[0],lip[1],x),p(lip[0],lip[1],z),p(seat[0],seat[1],z),rail,ALUMINUM)
      if(!detail)continue
      const m=Math.round((r-l)/1.13)
      for(let j=0;j<=m;j++)bar(s,lip,crown,l+.012+(r-l-.024)*j/m,.026,.02,'#aab3b5',ALUMINUM)
      s.box(lip[0],lip[1]+.006,(l+r)/2,.045,.04,r-l,seam,ALUMINUM)
    }
  }
  s.box(h.ridge,h.crest+.03,(a+b)/2,.12,.045,b-a,white,ALUMINUM)
}

function gutter(s:Section,u:number,y:number,a:number,b:number,out:1|-1,detail:boolean){
  const x=u+out*.01
  s.box(x,y-.045,(a+b)/2,.12,.085,b-a,white,ALUMINUM)
  if(!detail)return
  s.box(x+out*.035,y+.003,(a+b)/2,.045,.014,b-a,'#52595c',ALUMINUM)
  s.box(x-out*.05,y-.115,(a+b)/2,.045,.04,b-a,'#c4c9c7',ALUMINUM)
}
function downpipe(t:Section,u:number,top:number,foot:number,reach:number){
  t.pipe([u-reach,top-.06,.15],[u,top-.33,.085],.043,white,8)
  t.pipe([u,top-.31,.085],[u,foot,.085],.043,white,8)
  for(const y of [top-.5,.5])t.box(u,y,.06,.13,.035,.09,'#b3b8b6',ALUMINUM)
}

// Wall-hung cooling units on slim stands beside the lawn doors.
function wallUnit(t:Section,u:number,foot:number){
  t.block(u-.45,u+.45,.85,1.25,.02,.56,'#c9cbc6',ALUMINUM)
  t.face(u-.42,u-.02,.88,1.22,.565,grille,LOUVER)
  t.face(u+.04,u+.42,.88,1.22,.565,'#6c7476',LOUVER)
  t.box(u,.835,.3,.94,.03,.58,'#6e4a40',ALUMINUM)
  for(const k of [-.38,.38])t.box(u+k,(foot+.82)/2,.5,.05,.82-foot,.05,white,ALUMINUM)
}

export function uciGreenhouseCooler(s:Section,west:number,east:number,wall:number,v:number,low:number,top:number,ground:number,detail:boolean){
  const x=(west+east)/2,w=east-west
  s.block(west,east,low,top-.05,v-.62,v+.62,detail?'#828886':'#b4b9b3',ALUMINUM)
  s.box(x,top-.03,v,w+.06,.06,1.3,'#d8d7cd',ALUMINUM)
  s.block(east,wall+.02,low+.2,top-.18,v-.28,v+.28,'#bfc1ba',ALUMINUM)
  if(!detail)return
  // The cooler's folded grille faces the narrow service lane.
  // The stepped metal blades screen a recessed dark intake.
  const t=s.turn(west,v,Math.PI/2),h=top-low-.145
  t.face(-.551,.551,low+.058,top-.075,.005,'#485254')
  for(let j=0;j<17;j++){
    const y=low+.059+(j+.08)*h/17
    t.g.quad(t.at(.557,y,.054),t.at(.557,y+h/19,.008),
      t.at(-.557,y+h/19,.008),t.at(-.557,y,.054),'#b3bdbb',ALUMINUM)
  }
  for(const u of [-.565,0,.565])t.box(u,low+h/2+.066,.035,.042,h+.056,.062,white,ALUMINUM)
  for(const y of [low+.044,top-.085])t.box(0,y,.025,1.179,.049,.067,white,ALUMINUM)
  for(const d of [-1,1]){
    const side=s.turn(x,v+d*.62,d<0?Math.PI:0)
    side.face(-w/2+.018,w/2-.018,low+.012,top-.055,.007,'#aaaead',ALUMINUM)
    side.face(-w/2+.087,w/2-.087,low+.096,top-.14,.012,'#62696b',LOUVER,1,4)
    side.box(0,(low+top)/2-.03,.025,.042,h+.062,.029,white,ALUMINUM)
    s.box((wall+east)/2,(top+low)/2,v+d*.296,.054,top-low-.321,.038,rail,ALUMINUM)
    s.pipe([east-.12,low,v+d*.532],[west+.082,ground+.071,v+d*.532],.015,rail,5)
  }
  for(const a of [west+.03,east-.03])for(const d of [-.6,.6]){
    s.box(a,(low+top)/2-.03,v+d,.06,top-low-.06,.06,'#dad9cf',ALUMINUM)
    s.box(a,(ground+low)/2,v+d,.055,low-ground,.055,'#8b8e8b',ALUMINUM)
  }
  s.pipe([west+.16,low+.05,v+.66],[west+.16,ground,v+.66],.016,'#b8b7ae',6)
}

function span(from:number,to:number,n:number){return Array.from({length:n+1},(_,i)=>from+(to-from)*i/n)}
const sorted=(p:number[])=>p.slice().sort((a,b)=>a-b)

export function uciGreenhouseGlass(s:Section,h:GlassHouse,detail:boolean){
  const {dir,porch}=h,north=dir<0
  const mainPanes=span(h.step,h.end,h.bays*paneColumns),mainBays=span(h.step,h.end,h.bays)
  const lowPanes=span(h.porchEnd,h.step,porchColumns)
  const eW:Cut=[h.west-h.drip,h.eaveW],eE:Cut=[h.east+h.drip,h.eaveE],top:Cut=[h.ridge,h.crest]
  const pW:Cut=[porch.west-h.drip,porch.eave],pTop:Cut=[porch.ridge,porch.crest]
  pitch(s,eW,top,sorted(mainPanes),9,detail)
  pitch(s,eE,top,sorted(mainPanes),9,detail)
  pitch(s,pW,pTop,sorted(lowPanes),6,detail)
  pitch(s,eE,pTop,sorted(lowPanes),7,detail)
  ridgeVent(s,h,Math.min(h.step,h.end),Math.max(h.step,h.end),detail)
  s.box(porch.ridge,porch.crest+.02,(h.porchEnd+h.step)/2,.14,.05,Math.abs(h.step-h.porchEnd),white,ALUMINUM)

  // Lawn side. The porch door divides three unequal runs of panes.
  const a=h.porchEnd+dir*porchDoor.from,b=h.porchEnd+dir*porchDoor.to
  const lawn=s.turn(h.east,0,-Math.PI/2)
  const stations=[h.porchEnd,a,b,h.step,...mainBays.slice(1)]
  const count=[3,1,3,...mainBays.slice(1).map(()=>paneColumns)]
  const eastMarks=sorted(stations.map(v=>-v))
  const opening={a:Math.min(-a,-b),b:Math.max(-a,-b)}
  // Louvres repeat every tenth pane along the part visible from the lawn.
  const pane=Math.abs(h.end-h.step)/(h.bays*paneColumns)
  const louvres=north?[18.5,28.5,38.5].map(k=>-(h.step-k*pane)):[]
  const topE=h.eaveE-.07
  glazing(lawn,eastMarks,north?count:count.slice().reverse(),topE,h.foot,detail,{door:opening,louvres})
  doors(lawn,opening.a,opening.b,h.foot,porchDoor.head,topE,detail,north)
  const court=s.turn(h.west,0,Math.PI/2)
  glazing(court,sorted(mainBays),mainBays.slice(1).map(()=>paneColumns),h.eaveW-.07,h.foot,detail)
  const inner=s.turn(porch.west,0,Math.PI/2),lowMarks=sorted([h.porchEnd,(h.porchEnd+h.step)/2,h.step])
  glazing(inner,lowMarks,[5,6],porch.eave-.07,h.foot,detail)

  // End walls. The outward normal of the far end follows dir.
  const far=north?s.turn(0,h.end,Math.PI):s.turn(0,h.end)
  const flip=(u:number)=>north?-u:u
  const endMarks=sorted(span(h.west,h.east,4).map(flip))
  glazing(far,endMarks,[5,5,5,5],Math.min(h.eaveW,h.eaveE)-.03,h.foot,detail)
  const tri=(t:Section,turn:boolean,l:Cut,c:Cut,r:Cut,n:number)=>turn
    ?gable(t,[-r[0],r[1]],[-c[0],c[1]],[-l[0],l[1]],n,detail):gable(t,l,c,r,n,detail)
  tri(far,north,[h.west,h.eaveW],top,[h.east,h.eaveE],19)
  // The facing step rises clear of the porch roof and closes the court.
  const near=north?s.turn(0,h.step):s.turn(0,h.step,Math.PI)
  glazing(near,sorted([h.west,porch.west].map(v=>north?v:-v)),[5],h.eaveW-.03,h.foot,detail)
  tri(near,!north,[h.west,h.eaveW],top,[h.east,h.eaveE],19)
  const front=north?s.turn(0,h.porchEnd):s.turn(0,h.porchEnd,Math.PI)
  const face=(u:number)=>north?u:-u
  const pass={a:Math.min(face(linkDoor.west),face(linkDoor.east)),b:Math.max(face(linkDoor.west),face(linkDoor.east))}
  const frontMarks=sorted([porch.west,linkDoor.west,linkDoor.east,h.east].map(face))
  const low=Math.min(porch.eave,h.eaveE)-.03
  glazing(front,frontMarks,north?[3,1,8]:[8,1,3],low,h.foot,detail,{door:pass})
  doors(front,pass.a,pass.b,h.foot,linkDoor.head,low,detail)
  tri(front,!north,[porch.west,porch.eave],pTop,[h.east,h.eaveE],14)

  const [m0,m1]=sorted([h.step,h.end]),[p0,p1]=sorted([h.porchEnd,h.step])
  gutter(s,eW[0],h.eaveW,m0,m1,-1,detail)
  gutter(s,pW[0],porch.eave,p0,p1,-1,detail)
  gutter(s,eE[0],h.eaveE,Math.min(p0,m0),Math.max(p1,m1),1,detail)
  for(const [t,turn,l,c,r] of [[far,north,eW,top,eE],[near,!north,eW,top,eE],[front,!north,pW,pTop,eE]] as const){
    // Pale verge trims at each gable.
    const p=t.at,k=(x:Cut,dy:number)=>p(turn?-x[0]:x[0],x[1]+dy,.03)
    for(const [i,j] of [[l,c],[c,r]] as const){
      const [x,y]=turn?[j,i]:[i,j]
      s.g.quad(k(y,-.07),k(y,.03),k(x,.03),k(x,-.07),white,ALUMINUM)
    }
  }
  const set=north?coolers.north:coolers.south,ground=north?-.36:-.3
  for(const v of set.v)uciGreenhouseCooler(s,set.west,set.east,h.west,v,set.low,set.top,ground,detail)
  uciGreenhouseCooler(s,.92,2.5,porch.west,north?-15.1:15.1,.02,.82,-.18,detail)
  if(!north){
    // The small lean-to box tucked into the south step.
    extrude(s,[[.5,-.3],[3.38,-.3],[3.38,2.24],[.5,2.05]],16.87,18.17,'#c3c6c1',ALUMINUM)
  }
  if(!detail)return
  const foot=-.2
  for(const d of [.55,5.05])wallUnit(lawn,-(h.porchEnd+dir*d),foot)
  downpipe(lawn,-(h.porchEnd+dir*5.62),h.eaveE,foot,north?.5:-.5)
  // The junction box on the gutter opposite the fifth bay.
  if(north)lawn.block(31.18,31.42,1.93,2.13,.12,.27,'#a5aaa8',ALUMINUM)
  for(const v of [m0+.4,(m0+m1)/2,m1-.4])downpipe(court,v,h.eaveW,ground,.4)
}

// The timber-coloured cloth is opaque in the scan. The further bays are an
// open grid of bars, so the ground remains visible through it.
export function uciGreenhouseLeanTo(s:Section,detail:boolean){
  const {west,east,north,south,cloth,top,open}=leanTo,post='#8e918b',mesh='#777a72'
  const n=5,first=(cloth-north)/n,m=5,rest=(south-cloth)/m
  s.block(west,east,top-.035,top,north,cloth,'#8a877a',SAIL)
  const stations=[...Array.from({length:n+1},(_,i)=>north+first*i),...Array.from({length:m},(_,i)=>cloth+rest*(i+1))]
  for(const [i,v] of stations.entries()){
    const y=i<=n?top-.04:open
    s.box((west+east)/2,y-.045,v,east-west,.09,.07,post,ALUMINUM)
    for(const u of i%2?[east-.04]:[east-.04,(west+east)/2])s.box(u,(y-.75)/2,v,.075,y+.75,.075,post,ALUMINUM)
  }
  for(const u of [west+.05,(west+east)/2,east-.04])s.box(u,open-.03,(cloth+south)/2,.06,.07,south-cloth,post,ALUMINUM)
  const slats=detail?24:12
  for(let i=1;i<slats;i++)s.box((west+east)/2,open+.015,cloth+(south-cloth)*i/slats,east-west,.022,detail?.05:.09,'#5c666c',ALUMINUM)
  const side=s.turn(east,0,-Math.PI/2)
  for(let i=1;i<stations.length;i++){
    const l=-stations[i],r=-stations[i-1],h=i<=n?top-.08:1.55
    side.face(l,r,-.12,h,-.02,tone(mesh,i),SAIL)
    // The cloth is drawn on both sides for a visitor in the covered lane.
    side.turn(0,-.03,Math.PI).face(-r,-l,-.12,h,0,tone(mesh,i),SAIL)
    side.box((l+r)/2,1.06,.02,r-l,.045,.045,post,ALUMINUM)
    side.box((l+r)/2,-.14,0,r-l,.09,.08,concrete,EXPOSED)
  }
  const front=s.turn(0,north,Math.PI),end=s.turn(0,south)
  for(const [t,a,b,h] of [[front,-east,-west,top-.08],[end,west,east,1.55]] as const){
    t.face(a,b,-.12,h,0,mesh,SAIL)
    t.turn(0,-.02,Math.PI).face(-b,-a,-.12,h,0,mesh,SAIL)
    t.box((a+b)/2,1.06,.02,b-a,.045,.045,post,ALUMINUM)
  }
  if(detail)for(let i=1;i<n*3;i++)s.box((west+east)/2,top+.006,north+(cloth-north)*i/(n*3),east-west,.014,.03,'#75736a',SANDED)
}
