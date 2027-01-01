import type { Section } from './construction'
import type { Inscriptions } from './craft'
import { ALUMINUM, CONCRETE, GLASS, SANDED, SMOKED_GLASS, type Batch } from './mesh'
import { Section as Frame } from './construction'
import { soffit, sweep } from './crawfordHallCast'
import { bronze, deck, passage, guardS, guardU, gymU, gymV, hallAt, hallV, lower, render, slabUnder, stair, umber } from './crawfordHallPlan'

// The gymnasium stands on aggregate piers which widen towards a deep
// spandrel. They occur every fifth bay on the short sides and every sixth
// bay along the pool. Pale rounded panels close the storey behind them.
// Both photographs put the underside of the spandrel at .03 m.
const head=.03,under=slabUnder,back=-.22
export {passage}

function pier(s:Section,u:number,detail:boolean,corner=false){
  const w=corner?.36:.335,rows=detail
    ?[[lower,w],[-1.4,w+.02],[-.39,w+.065],[-.17,w+.1],[-.04,w+.195],[.012,w+.32],[head,w+.48]]
    :[[lower,w],[-.39,w+.065],[-.09,w+.16],[head,w+.48]]
  sweep(s,rows.map(([y,k])=>[y,u-k,u+k,-.36,.36] as [number,number,number,number,number]),umber,true,SANDED,'#7b5d4c')
  s.block(u-.18,u+.18,.55,under+.02,.3,2.72,'#8a5d43',SANDED)
}

function side(s:Section,length:number,count:number,detail:boolean,skip=-1){
  const step=2*length/count
  s.block(-length-.36,length+.36,head-.02,under+.03,-.36,.34,umber,SANDED)
  for(let i=0;i<=count;i++)pier(s,-length+i*step,detail,i===0||i===count)
  for(let i=0;i<count;i++)if(i!==skip)
    s.face(-length+i*step,-length+(i+1)*step,lower-.205,head,back,render,SANDED)
}

// The academic centre sits beside an open service passage. Its long window
// has a pointed end; the walkway continues below exposed ducts.
function academic(s:Section,text?:Inscriptions,film?:Batch){
  const {left,wall,right,floor,depth}=passage,v=-.3,p=s.at,detail=!!text
  const y0=-1.52,y1=-.42,tip=left+.62,a=left+1.06,b=wall-.12,mid=(y0+y1)/2
  // Four pieces surround the angular opening without covering the glass.
  s.face(left-.6,wall,y1,head,v,render,SANDED)
  s.face(left-.6,wall,floor-.15,y0,v,render,SANDED)
  s.face(left-.6,tip,y0,y1,v,render,SANDED)
  s.g.tri(p(tip,mid,v),p(a,y1,v),p(tip,y1,v),render,SANDED)
  s.g.tri(p(tip,y0,v),p(a,y0,v),p(tip,mid,v),render,SANDED)
  s.face(b,wall,y0,y1,v,bronze,ALUMINUM)
  const glass=film?new Frame(film,s.grid):s
  glass.g.quad(p(b,y0,v-.09),p(b,y1,v-.09),p(tip,y1,v-.09),p(tip,y0,v-.09),film?'#87908c':'#40515a',film?SMOKED_GLASS:GLASS)
  if(detail){
    const rim=[[tip,mid],[a,y1],[b,y1],[b,y0],[a,y0]]
    for(let i=0;i<rim.length;i++){
      const [q,h]=rim[i],[r,k]=rim[(i+1)%rim.length]
      s.pipe([q,h,v+.015],[r,k,v+.015],.045,bronze,6)
    }
  }
  // The room behind has a lit rear wall and a row of study desks.
  s.block(left-.4,wall-.1,floor,floor+.05,-5.2,v-.12,'#8d8377')
  s.face(left-.4,wall-.03,floor,head,-5.2,'#cdc3b0')
  soffit(s,left-.4,wall-.03,-5.2,v-.1,head-.3,'#d8d4c8')
  s.turn(left-.4,0,-Math.PI/2).face(-v,5.2,floor,head,0,'#cdc3b0')
  s.turn(wall-.03,0,Math.PI/2).face(-5.2,v,floor,head,0,'#8b7f6d')
  s.turn(0,v-.12,Math.PI).face(-wall,.4-left,floor,y0,0,'#cdc3b0')
  if(detail)for(let i=0;i<3;i++)s.block(left+.3+i*1.12,left+1.1+i*1.12,floor+.68,floor+.73,-3.4,-2.2,'#9a7b58')
  // Passage walls, floor, ceiling and the bright opening at its far end.
  s.lid(wall,right,-depth,.36,floor,'#a79f92',CONCRETE)
  soffit(s,wall,right,-depth,-.3,head,'#77695c')
  const entry=s.turn(wall,0,-Math.PI/2)
  entry.face(.3,3.2,floor,head,0,bronze,ALUMINUM)
  for(let i=0;i<3;i++)entry.face(.38+i*.94,1.24+i*.94,floor+.12,head-.3,.012,'#43525a',GLASS)
  entry.face(3.2,depth,floor,head,0,'#b6a992',SANDED)
  s.turn(right,0,Math.PI/2).face(-depth,-.3,floor,head,0,'#a8967f',SANDED)
  if(!detail){
    s.face(wall,right,floor,head,-depth,'#c4bcb0')
    return
  }
  s.face(wall,wall+.214,floor,head,-depth,'#c4bcb0')
  s.face(right-.22,right,floor,head,-depth,'#c4bcb0')
  s.face(wall+.214,right-.22,floor+2.306,head,-depth,'#c4bcb0')
  // The left-hand glass doors are set inside a metal reveal. Side
  // lights, push bars and a second doorway catch light from the walk.
  for(let i=0;i<=3;i++)entry.box(.344+i*.94,-1.342,.022,.093,2.73,.106,'#514a43',ALUMINUM)
  for(const x of [.654,1.96]){
    entry.box(x,floor+1.048,.113,.029,.435,.035,'#c4c3b7',ALUMINUM)
    for(const d of [1, -1])entry.box(x,floor+1.048+d*.195,.072,.032,.027,.082,'#938c80',ALUMINUM)
  }
  entry.box(1.746,-.291,.016,2.958,.087,.098,bronze,ALUMINUM)
  s.block(wall+.214,right-.22,floor,floor+2.306,-depth-.058,-depth,bronze,ALUMINUM)
  for(const x of [wall+.269,wall+1.289]){
    s.face(x,x+.963,floor+.156,floor+2.244,-depth+.006,'#52636b',GLASS)
    s.box(x+.48,floor+.941,-depth+.065,.863,.052,.11,'#b1a99c',ALUMINUM)
  }
  for(const [u,y,r] of [[wall+.5,head-.32,.13],[wall+.95,head-.22,.055],[wall+1.12,head-.2,.04]])
    s.pipe([u,y,-depth+.1],[u,y,-.5-r],r,'#8f8c84',8),
    s.box(u,(y-r+head)/2-.01,-.48-r,r*2.3,head-y+r+.02,.05,'#77746d',ALUMINUM)
  for(let i=0;i<4;i++)s.box(wall+1.75,head-.07,-1.6-i*2.6,.2,.07,1.05,'#f1ead8')
  // Vinyl lettering on the window, read from the lawn outside.
  text!.put(p((a+b)/2+.1,-.921,v-.05),s.grid.angle,'AL IRWIN',1.615,.317,'#f3f2eb')
  text!.put(p((a+b)/2+.12,-1.193,v-.05),s.grid.angle,'ACADEMIC CENTER',1.574,.164,'#f0e9db')
}

export function crawfordHallBase(s:Section,text?:Inscriptions,film?:Batch){
  const detail=!!text
  const north=s.turn(0,-gymV,Math.PI),west=s.turn(-gymU,0,Math.PI/2)
  side(north,gymU,7,detail)
  side(s.turn(gymU,0,-Math.PI/2),gymV,5,detail)
  side(west,gymV,5,detail,4)
  academic(west,text,film)
  // The last panel beside the pool has a wide aluminium window.
  north.block(23.4,27.5,-2.08,-.29,back+.01,back+.05,bronze,ALUMINUM)
  north.face(23.47,27.43,-2.01,-.36,back+.056,'#38474f',GLASS,3)
  // Close the shallow void beneath the walkways around the training hall.
  const u=guardU-1.05,v=guardS-1.05
  for(const k of [-1,1])s.turn(0,0,-k*Math.PI/2).face(k>0?-v:gymV+.36,k>0?-gymV-.36:v,-.5,under+.02,u,'#51453b')
  s.face(-u,u,-.5,under+.02,v,'#51453b')
  // The bank under the walkway falls to the lower ground at either side of
  // the gymnasium. A retaining wall keeps the podium closed there.
  const end=stair.v-stair.half-stair.wall,foot=lower-.3
  for(const k of [-1,1]){
    s.turn(0,0,-k*Math.PI/2).face(k>0?-end:gymV+.36,k>0?-gymV-.36:end,foot,-.5,u,'#9a9182',CONCRETE)
    s.turn(0,0,Math.PI).face(k>0?-u:gymU-.36,k>0?.36-gymU:u,foot,under+.02,-gymV-.36,'#9a9182',CONCRETE)
  }
  s.lid(-gymU,gymU,-gymV,gymV,deck-.02,'#a89c8d')
  s.lid(-gymU+.25,gymU-.25,hallAt-hallV+.25,hallAt+hallV-.25,deck-.02,'#8f8b86')
}
