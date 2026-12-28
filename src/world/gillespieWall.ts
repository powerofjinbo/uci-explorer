import type {Section} from './construction'
import {ALUMINUM,CURVED_BLOCK,GLASS,shade,type Tint} from './mesh'
import {bandHeight,bandPair,bandProud,block,bayWidth,copingHigh,copingLow,copingFace,course,east,foundation,highPairs,lowPairs,north,
  northOpenings,south,southOpenings,step,west,type Opening} from './gillespiePlan'

// Colours balance the sunlit and the shaded side of the photograph.
export const buff='#d8caae',ochre='#d8995b',bronze='#30343a',steel='#474c52',cream='#d9d2c2',flashing='#8d98b6'
const pane='#a9b8b2',dusk='#3f4d53'
export const glassDepth=.19,paneBack=.278,alcoveDepth=.52,kneeDepth=.36,kneeTop=.72

// One elevation: u runs to the right for an observer outside.
export type Elevation={s:Section,film?:Section,length:number,openings:Opening[],
  // Offset that brings the bond to its measured joints at the corner.
  phase:number,
  // The high and the low block share the two long planes.
  roofs:{a:number,b:number,top:number,pairs:number[]}[],at:(p:number)=>number}
type Run={a:number,b:number,open:[boolean,boolean]}

export function elevations(s:Section,film?:Section):Elevation[]{
  const make=(u:number,v:number,angle:number)=>({s:s.turn(u,v,angle),film:film?.turn(u,v,angle)})
  const high={top:copingHigh-copingFace,pairs:highPairs},low={top:copingLow-copingFace,pairs:lowPairs}
  const wide=east-west,deep=south-north
  const mirror=(o:Opening)=>({...o,a:east-o.b,b:east-o.a})
  // The first course below a band starts with a whole block on the lane and
  // a half block on the end wall. The other two corners are assumed alike.
  return [
    {...make(west,south,0),length:wide,phase:0,at:u=>u-west,
      openings:southOpenings.map(o=>({...o,a:o.a-west,b:o.b-west})),
      roofs:[{a:0,b:step-west,...high},{a:step-west,b:wide,...low}]},
    {...make(east,north,Math.PI),length:wide,phase:-wide,at:u=>east-u,openings:northOpenings.map(mirror),
      roofs:[{a:0,b:east-step,...low},{a:east-step,b:wide,...high}]},
    {...make(west,north,Math.PI/2),length:deep,phase:block/2-deep,at:v=>v-north,openings:[],roofs:[{a:0,b:deep,...high}]},
    {...make(east,south,-Math.PI/2),length:deep,phase:block/2,at:v=>south-v,openings:[],roofs:[{a:0,b:deep,...low}]},
  ]
}

function runs(a:number,b:number,openings:Opening[],lo:number,hi:number):Run[]{
  const out:Run[]=[]
  let x=a,left=false
  for(const o of openings.filter(o=>o.lo<hi-.004&&o.hi>lo+.004&&o.b>a&&o.a<b).sort((p,q)=>p.a-q.a)){
    if(o.a>x+.004)out.push({a:x,b:o.a,open:[left,true]})
    x=Math.max(x,o.b)
    left=true
  }
  if(b>x+.004)out.push({a:x,b,open:[left,false]})
  return out
}

// The block finish divides its texture space into 304.8 by 101.6 mm cells.
// Scaling the coordinates lays sixteen by eight inch units whose bed joints
// start at a given height, as measured from the bands.
const cellU=.3048/block,cellV=.1016
export function units(s:Section,a:number,b:number,lo:number,hi:number,v:number,tint:Tint,row:number,rows:number,from=0){
  s.face(a,b,lo,hi,v,tint,CURVED_BLOCK)
  const y0=(row-.036)*cellV,y1=(row+rows-.036)*cellV,l=(a+from)*cellU,r=(b+from)*cellU
  s.g.mapUV(r,y0,r,y1,l,y1,l,y0)
}

type Strip={lo:number,hi:number,row:number,rows:number}
// Bed heights between two levels. Full courses hang from the band above.
export function courses(lo:number,hi:number,first:number,last:number):Strip[]{
  const out:Strip[]=[]
  const add=(y0:number,y1:number,row:number,rows:number)=>{
    const a=Math.max(lo,y0),b=Math.min(hi,y1)
    if(b>a+.003)out.push({lo:a,hi:b,row:row+(a-y0)/(y1-y0)*rows,rows:rows*(b-a)/(y1-y0)})
  }
  for(let k=first;k<=last;k++){
    const [upper,lower]=bandPair(k),next=k===last?foundation:bandPair(k+1)[0]+bandHeight
    // Behind the bands, then the exposed half course that separates them.
    // Only the first strip runs on to the coping.
    add(upper,k===first?Math.max(hi,upper+bandHeight):upper+bandHeight,60-8*k,.94)
    // The lower band and the gap above it are one eight inch course, so six
    // alternating courses fill a pitch and the bond repeats at every pair.
    add(lower+bandHeight,upper,59-8*k,.98)
    add(lower,lower+bandHeight,57-8*k,.94)
    const n=Math.round((lower-next)/course)
    add(lower-n*course,lower,57-8*k-n,n)
  }
  return out
}

function masonry(e:Elevation){
  for(const r of e.roofs)for(const q of courses(foundation,r.top+.03,r.pairs[0],r.pairs[1])){
    const cuts=[q.lo,...e.openings.filter(o=>o.b>r.a&&o.a<r.b).flatMap(o=>[o.lo,o.hi]).filter(y=>y>q.lo+.004&&y<q.hi-.004),q.hi].sort((a,b)=>a-b)
    for(let i=1;i<cuts.length;i++){
      const lo=cuts[i-1],hi=cuts[i],k=q.rows/(q.hi-q.lo)
      if(hi-lo<.004)continue
      for(const x of runs(r.a,r.b,e.openings,lo,hi))units(e.s,x.a,x.b,lo,hi,0,buff,q.row+(lo-q.lo)*k,(hi-lo)*k,e.phase)
    }
  }
}

function bands(e:Elevation,detail:boolean){
  const p=bandProud
  for(const [i,r] of e.roofs.entries())for(let k=r.pairs[0];k<=r.pairs[1];k++)for(const [n,lo] of bandPair(k).entries()){
    const hi=lo+bandHeight
    // The upper pair ends at the step down to the low block.
    const beside=e.roofs[1-i],free=(end:'a'|'b')=>!!beside&&Math.abs((end==='a'?beside.b:beside.a)-r[end])<.01&&k<beside.pairs[0]
    const joined=(end:'a'|'b')=>!!beside&&Math.abs((end==='a'?beside.b:beside.a)-r[end])<.01&&!free(end)
    for(const x of runs(r.a,r.b,e.openings,lo,hi)){
      // Turned ends are separate blocks in the near mesh.
      const turned=(end:0|1)=>detail&&(x.open[end]||(end?x.b===r.b&&free('b'):x.a===r.a&&free('a')))
      const a=x.a-(x.a===r.a&&joined('a')||turned(0)?0:p),b=x.b+(x.b===r.b&&joined('b')||turned(1)?0:p)
      units(e.s,a,b,lo,hi,p,ochre,200+16*k+5*n+.06,.88,e.phase)
      if(!detail)continue
      const q=e.s.at
      e.s.g.quad(q(a,lo,0),q(b,lo,0),q(b,lo,p),q(a,lo,p),shade(ochre,.72),CURVED_BLOCK)
      e.s.lid(a,b,0,p,hi,ochre)
      // Bands turn into the window reveals and stop at the frame.
      if(turned(0))e.s.block(x.a-p,x.a,lo,hi,-glassDepth+.03,p,ochre)
      if(turned(1))e.s.block(x.b,x.b+p,lo,hi,-glassDepth+.03,p,ochre)
    }
  }
}

// Masonry returns of an opening. A face to the right shows its left jamb.
function reveal(s:Section,o:Opening,deep:number,sill=true){
  const rows=(o.hi-o.lo)/course
  units(s.turn(o.a,0,-Math.PI/2),0,deep,o.lo,o.hi,0,shade(buff,.96),20,rows)
  units(s.turn(o.b,-deep,Math.PI/2),0,deep,o.lo,o.hi,0,shade(buff,.96),20,rows,block/2)
  const p=s.at
  s.g.quad(p(o.a,o.hi,-deep),p(o.b,o.hi,-deep),p(o.b,o.hi,0),p(o.a,o.hi,0),shade(buff,.8))
  if(sill)s.lid(o.a,o.b,-deep,0,o.lo,buff)
}

function glaze(s:Section,film:Section|undefined,a:number,b:number,lo:number,hi:number,v:number){
  if(film)film.face(a,b,lo,hi,v,pane,GLASS)
  else s.face(a,b,lo,hi,v,dusk,GLASS)
}

// Dark metal frame around a set of lights, seen from both sides. It stands
// 15 mm in front of the pane, from the apparent width of the mullions. The
// wide dark strips in the photograph are the reveals mirrored in the glass.
function frame(s:Section,o:Opening,v:number,posts:number[],rails:number[],head=.055,foot=.045,jamb=.05){
  const mid=(o.a+o.b)/2,bar=(u:number,y:number,w:number,h:number,d=.1)=>s.box(u,y,v+.015-d/2,w,h,d,bronze,ALUMINUM)
  bar(mid,o.hi-head/2,o.b-o.a,head)
  bar(mid,o.lo+foot/2,o.b-o.a,foot)
  for(const u of [o.a+jamb/2,o.b-jamb/2])bar(u,(o.lo+o.hi)/2,jamb,o.hi-o.lo-head-foot)
  for(const u of posts)bar(u,(o.lo+o.hi)/2,.05,o.hi-o.lo-head-foot)
  for(const y of rails)bar(mid,y,o.b-o.a-2*jamb,.05,.085)
}

function doors(s:Section,o:Opening,v:number){
  // A pair of leaves in the middle of the bay under a transom.
  const mid=(o.a+o.b)/2,leaf=.915,head=o.lo+2.13
  for(const side of [-1,1]){
    const u=mid+side*leaf/2
    for(const x of [mid+side*.045,mid+side*(leaf-.045)])s.box(x,(o.lo+head)/2,v-.004,.085,head-o.lo-.02,.05,steel,ALUMINUM)
    s.box(u,o.lo+.15,v-.004,leaf-.18,.27,.05,steel,ALUMINUM)
    s.box(u,head-.06,v-.004,leaf-.18,.1,.05,steel,ALUMINUM)
    // Pulls stand on the meeting stiles.
    s.box(mid+side*.05,o.lo+1.08,v+.066,.028,.36,.03,'#b9bcbc',ALUMINUM)
    for(const y of [.93,1.23])s.box(mid+side*.05,o.lo+y,v+.036,.022,.022,.034,'#b9bcbc',ALUMINUM)
  }
}

function opening(e:Elevation,o:Opening,detail:boolean){
  const {s,film}=e,third=(bayWidth-1.454)/2,posts=[o.a+third,o.b-third],alcove=o.kind==='alcove'
  if(alcove){
    // Two lane-side bays step back above a deep shelf (laser returns 0.2 to
    // 0.5 m behind the wall at 0.7 m, and on the paving below it).
    reveal(s,o,alcoveDepth,false)
    s.lid(o.a,o.b,-kneeDepth,.01,o.lo,'#a7a297')
    s.face(o.a,o.b,o.lo,kneeTop,-kneeDepth,buff)
    s.lid(o.a,o.b,-alcoveDepth,-kneeDepth,kneeTop,buff)
    const glass={...o,lo:kneeTop}
    glaze(s,film,o.a,o.b,kneeTop,o.hi,-alcoveDepth)
    if(detail)frame(s,glass,-alcoveDepth,posts,[])
    return
  }
  const door=o.kind==='doors',foot=door||o.kind==='front'
  reveal(s,o,glassDepth,!foot)
  if(foot)s.lid(o.a,o.b,-paneBack,.012,o.lo,'#a7a297')
  glaze(s,film,o.a,o.b,o.lo,o.hi,-glassDepth)
  if(!detail)return
  if(!foot)s.block(o.a+.002,o.b-.002,o.lo,o.lo+.012,-glassDepth+.03,.018,flashing,ALUMINUM)
  if(door){
    const mid=(o.a+o.b)/2
    frame(s,o,-glassDepth,[mid-.945,mid+.945],[o.lo+2.17])
    doors(s,o,-glassDepth)
  }else if(o.kind==='tall'){
    const w=(o.b-o.a)/3
    frame(s,o,-glassDepth,[o.a+w,o.b-w],[o.lo+1.254,o.lo+2.507])
  }else frame(s,o,-glassDepth,posts,o.kind==='front'?[o.lo+2.13]:[])
}

export function gillespieWalls(s:Section,film:Section|undefined,detail:boolean){
  for(const e of elevations(s,film)){
    masonry(e)
    bands(e,detail)
    for(const o of e.openings)opening(e,o,detail)
  }
  // Exposed end of the high block above the low roof.
  const end=s.turn(step,south,-Math.PI/2)
  for(const q of courses(5.9,copingHigh-copingFace+.03,0,1))units(end,0,south-north,q.lo,q.hi,0,buff,q.row,q.rows,block/2)
}
