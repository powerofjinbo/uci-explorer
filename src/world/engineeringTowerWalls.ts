import type {Section} from './construction'
import {ALUMINUM,GLASS,LIGHT,PERFORATED_STEEL,PRECAST,SANDED,WALL,shade} from './mesh'
import type {XY} from './surveySites'
import {handed,loft,sweep,under} from './engineeringTowerForms'
import {back,band,bay,bays,blade,bladeWidth,capFoot,capFront,capInside,capLip,capRear,capSide,
  capTop,core,cornerNose,firstBlade,firstSill,flank,floorAt,heel,heelFront,innerCut,lanternCap,lightHead,
  lightSill,lightTransom,lip,longArm,mast,noses,outerCut,paneHead,paneSill,rise,roof,scoop,
  shortArm,slotDepth,slotNose,slotSide,spandrel,spandrelDepth,storeys,
  topSill} from './engineeringTowerPlan'

export const white='#ddd9cf',aggregate='#9d907b',seam='#bcae92',rose='#c4a396'
const coarse=[spandrel[0],spandrel[3],spandrel[4],spandrel[6]]
const lanternHead=lanternCap[0][1]
const over=.06
const heelTint='#c6b7aa',glass='#3a3a39',steel='#5a5b5e',strut='#8f9091',frame='#827e77'
const clear='#6f7f80'

// Reflected copies of one half of the arm end.
function bladeWalls(s:Section,sign:number,e:number){
  const half=bladeWidth/2,y=band,top=capFoot+.1
  const f=e+blade,r=e+back-.09
  const jamb=firstBlade+half,end=firstBlade+bays*bay-half
  loft(s,handed(sign,[[slotSide,e+innerCut.v],[innerCut.u,f],[jamb,f],[jamb,r]]),y,
    handed(sign,[[slotSide,e+innerCut.v],[innerCut.u,f],[jamb,f],[jamb,r]]),top,white)
  loft(s,handed(sign,[[end,r],[end,f],[outerCut.u,f],[flank,e+outerCut.v]]),y,
    handed(sign,[[end,r],[end,f],[outerCut.u,f],[flank,e+outerCut.v]]),top,white)
  for(let i=1;i<bays;i++){
    const u=firstBlade+i*bay
    const p=handed(sign,[[u-half,r],[u-half,f],[u+half,f],[u+half,r]])
    loft(s,p,y,p,top,white)
  }
  return [jamb,end]
}

function openings(s:Section,sign:number,e:number,detail:boolean){
  const [near,far]=bladeWalls(s,sign,e)
  const a=Math.min(sign*near,sign*far),b=Math.max(sign*near,sign*far)
  const out=(cut:readonly XY[],y=0):XY[]=>cut.map(([v,h])=>[e+v,y+h])
  const profile=detail?scoop:[scoop[0],scoop[1],scoop[3],scoop[5],scoop[7]]
  sweep(s,a,b,out(firstSill),white)
  for(let j=0;j<=storeys;j++){
    const sill=(j?noses[j-1]:noses[0]-rise)+paneSill
    const low=j?noses[j-1]+(j===storeys?topSill[3][1]:scoop[scoop.length-1][1]):firstSill[2][1]
    if(j===storeys){sweep(s,a,b,[[e+back,low],[e+back,capFoot+.04]],white);continue}
    const head=noses[j]+paneHead
    sweep(s,a,b,[[e+back,low],[e+back,sill]],white)
    // Soffit, projecting nose and the curved face up to the next pane.
    sweep(s,a,b,[[e+back-.09,head],...out(j===storeys-1?topSill:profile,noses[j])],white)
    if(!detail){s.face(a,b,sill,head,e+back,glass,GLASS,bays);continue}
    // Each narrow pane sits against the jamb behind its own blade.
    for(let i=0;i<bays;i++){
      const l=firstBlade+i*bay+bladeWidth/2,r=l+bay-bladeWidth
      const x0=sign>0?l:-r,x1=sign>0?r:-l
      s.face(x0,x1,sill,head,e+back-.07,glass,GLASS)
      for(const x of [x0+.025,x1-.025])s.box(x,(sill+head)/2,e+back-.03,.05,head-sill,.08,frame,ALUMINUM)
      s.box((x0+x1)/2,sill+.03,e+back+.01,x1-x0,.06,.12,'#c9c5bb')
    }
  }
  sweep(s,a,b,[[e+back,capFoot+.04],[e+lip,capFoot],[e+lip,capLip]],white)
}

// The coping folds inwards on every side of the arm. The lower fascia
// repeats the same fold in reverse below the first sill.
function folds(s:Section,sign:number,e:number,rear:number){
  const edge:XY[]=[[slotSide,e-slotDepth-.2],[slotSide,e+innerCut.v],[innerCut.u,e+lip],
    [outerCut.u,e+lip],[flank+over,e+outerCut.v],[flank+over,rear]]
  const crown:XY[]=[[1.92,e-slotDepth-.2],[1.92,e+capFront],[1.92,e+capFront],
    [capSide,e+capFront],[capSide,e+capFront],[capSide,rear]]
  const inner:XY[]=[[2.36,e-slotDepth-.2],[2.36,e+capRear],[2.36,e+capRear],
    [capInside,e+capRear],[capInside,e+capRear],[capInside,rear]]
  const k=(p:XY[])=>handed(sign,p)
  loft(s,k(edge),capLip-.08,k(crown),capTop,white)
  // The coping oversails the aggregate and leaves a dark reveal below it.
  const [x,z]=[sign*flank,sign*(flank+over)].sort((m,n)=>m-n)
  under(s,x,z,rear,e+outerCut.v,capLip-.08,shade(white,.8))
  loft(s,k(crown),capTop,k(inner),capTop,'#d6d2c7')
  loft(s,k(inner),capTop,k(inner),roof-.02,shade(white,.94))
  const foot:XY[]=[[slotSide,e+innerCut.v+.2],[1.7,e+heelFront],[11.17,e+heelFront],[flank,e+heelFront-.08]]
  const front=k(foot)
  loft(s,front,heel,k(edge.slice(1,5)),band,i=>i===1?heelTint:'#cfc7bc')
  const lipEdge=k(foot.map(([u,v]):XY=>[Math.min(core,Math.max(2.1,u)),Math.min(v,e+heelFront)-.3]))
  loft(s,lipEdge,heel,front,heel,'#a5907f')
}

// Aggregate panels on the returns, with a pale compressible joint at each
// storey and at each of the four or six vertical divisions.
function flanks(s:Section,e:number,long:boolean,detail:boolean){
  const near=cornerNose-.22,far=e+outerCut.v,n=long?6:4
  for(const sign of [-1,1]){
    const t=s.turn(sign*flank,0,-sign*Math.PI/2)
    const place=(r:number)=>-sign*r
    const a=Math.min(place(near),place(far)),w=far-near
    // The panel next to the corner continues behind its glazed spandrels.
    const inside=cornerNose-spandrelDepth-.05-near
    const p0=sign>0?0:inside,p1=sign>0?-inside:0
    if(!detail){t.face(a+p0,a+w+p1,band,capLip-.06,0,aggregate,PRECAST,n,6);continue}
    for(let i=0;i<n;i++)for(let j=0;j<storeys;j++){
      const y=j?floorAt(j):band,h=j===storeys-1?capLip-.06:floorAt(j+1)
      t.face(a+w*i/n+(i?0:p0),a+w*(i+1)/n+(i===n-1?p1:0),y,h,0,shade(aggregate,.965+.03*((i*5+j*3+(long?1:0))%4)/1.5),PRECAST)
    }
    for(let i=0;i<=n;i++)t.face(a+w*i/n-.02,a+w*i/n+.02,band,capLip-.07,.012,seam)
    for(let j=1;j<storeys;j++)t.face(a,a+w,floorAt(j)-.017,floorAt(j)+.017,.013,j%2?seam:shade(seam,.78))
  }
}

function slotRoom(s:Section,v:number,y:number,top:number){
  const r=v-2.8,w=slotSide
  s.lid(-w,w,r,v,y+lightSill-.02,'#9b9384')
  under(s,-w,w,r,v,top,'#d6d1c5',WALL)
  s.face(-w,w,y+1.3,top,r,'#c3b8a4',SANDED)
  for(const sign of [-1,1])s.turn(sign*w,0,sign*Math.PI/2).face(sign*(v+r)/2-1.4,sign*(v+r)/2+1.4,y+1.3,top,0,'#b9ae9b',SANDED)
  s.box(0,top-.04,v-1.2,1.24,.05,.32,'#fff0d6',LIGHT)
}

// Deep vertical slot between the two halves. All four arms carry the same
// spandrels, although the long arms hide the upper ones behind a screen.
function slot(s:Section,e:number,long:boolean,detail:boolean,film?:Section){
  const w=slotSide,v=e+slotNose-spandrelDepth
  for(const sign of [-1,1]){
    const t=s.turn(sign*w,0,sign*Math.PI/2)
    const a=sign*(e-slotDepth-.2),b=sign*(e+innerCut.v)
    t.face(Math.min(a,b),Math.max(a,b),band,capLip,0,shade(aggregate,1.05),PRECAST)
  }
  for(let j=0;j<storeys;j++){
    const y=floorAt(j)
    const cut=detail?spandrel:coarse
    sweep(s,-w,w,cut.map(([d,h]):XY=>[e+slotNose+d,y+h]),white)
    const lo=y+lightSill,hi=j===storeys-1?capFoot:y+lightHead
    const seen=film&&!long
    ;(seen?film:s).face(-w,w,lo,hi,v,seen?clear:glass,GLASS,3,1)
    if(!detail)continue
    if(seen)slotRoom(s,v,y,hi-.01)
    for(const u of [-w+.04,-.54,.54,w-.04])s.box(u,(lo+hi)/2,v+.03,.07,hi-lo,.13,frame,ALUMINUM)
    for(const h of [lo+.03,y+lightTransom,hi-.03])s.box(0,h,v+.03,2*w,.06,.12,frame,ALUMINUM)
  }
  // Coping across the back of the slot.
  const c=e-1.62
  sweep(s,-1.92,1.92,[[v,capFoot],[c,capFoot],[c,capLip],[c-.45,capTop],[c-.88,capTop]],white)
  s.box(0,(roof+capTop)/2,c-.89,3.9,capTop-roof,.04,shade(white,.94))
}

// Steel screen on the long arms: nine braced panels, a dark mesh behind
// them and a light roof plate that reaches back over the parapet.
function screen(s:Section,e:number,detail:boolean){
  const {half,front,foot,step,panels,cap}=mast
  const v=e+front,top=foot+step*panels,mid=(foot+top)/2
  s.block(-half,half,foot,top,e-1.4,v-.09,steel,detail?PERFORATED_STEEL:WALL)
  s.block(-1.95,1.95,cap-.13,cap,20.02,23.3,'#e9e7e0')
  for(const sign of [-1,1])s.box(sign*(half-.05),mid,v,.1,top-foot,.12,strut,ALUMINUM)
  for(let i=0;i<=panels;i++){
    if(!detail&&i%3)continue
    s.box(0,foot+step*i,v,2*half,.09,.1,strut,ALUMINUM)
  }
  if(!detail){
    for(let i=0;i<panels;i++)s.pipe([-half+.1,foot+step*i,v],[half-.1,foot+step*(i+1),v],.05,strut,3)
    return
  }
  for(let i=0;i<panels;i++){
    const y=foot+step*i
    s.pipe([-half+.09,y+.03,v],[half-.09,y+step-.03,v],.037,strut,5)
    s.pipe([-half+.09,y+.03,v-.03],[.1,y+step-.03,v-.03],.03,strut,5)
    s.pipe([.1,y+.03,v-.03],[half-.09,y+step*.52,v-.03],.03,strut,5)
  }
  for(const sign of [-1,1])for(const r of [20.3,21.7])s.box(sign*1.6,(capTop+cap)/2,r,.1,cap-capTop,.1,strut,ALUMINUM)
}

// A square glazed bay in the re-entrant corner. Its spandrels turn the
// corner with a mitre and slope back to the panes above.
function lantern(s:Section,q:number,detail:boolean,film?:Section){
  const a=flank,g=cornerNose-spandrelDepth
  const t=s.turn(0,0,q*Math.PI/2),f=film?.turn(0,0,q*Math.PI/2)
  // The second face is the same drawing turned about the diagonal.
  const sides:[Section,Section|undefined,number][]=[[t,f,1],[t.turn(0,0,-Math.PI/2),f?.turn(0,0,-Math.PI/2),-1]]
  const cut=detail?spandrel:coarse
  for(const [p,pane,sign] of sides){
    const at=p.at
    const strip=(rows:readonly XY[],y:number)=>{
      for(let i=1;i<rows.length;i++){
        const [d,h]=rows[i-1],[k,l]=rows[i],m=cornerNose+d,n=cornerNose+k
        if(sign>0)p.g.quad(at(m,y+h,m),at(n,y+l,n),at(a,y+l,n),at(a,y+h,m),white,SANDED)
        else p.g.quad(at(-a,y+h,m),at(-a,y+l,n),at(-n,y+l,n),at(-m,y+h,m),white,SANDED)
      }
    }
    for(let j=0;j<storeys;j++){
      const y=floorAt(j),lo=y+lightSill,hi=j===storeys-1?lanternHead:y+lightHead
      strip(cut,y)
      const x0=sign>0?a:-g,x1=sign>0?g:-a
      const on=pane??p
      on.face(x0,x1,lo,hi,g,pane?clear:glass,GLASS,2,1)
      if(!detail)continue
      p.box(sign*(a+g)/2,(lo+hi)/2,g+.02,.075,hi-lo,.12,frame,ALUMINUM)
      p.box(sign*(a+.04),(lo+hi)/2,g+.02,.07,hi-lo,.12,frame,ALUMINUM)
      for(const h of [lo+.03,y+lightTransom,hi-.03])p.box((x0+x1)/2,h,g+.02,x1-x0,.06,.11,frame,ALUMINUM)
    }
    strip(detail?lanternCap:[lanternCap[0],lanternCap[3],lanternCap[4]],0)
  }
  t.lid(a-.7,cornerNose-.05,a-.7,cornerNose-.05,lanternCap[4][1],'#cfcabf')
  under(t,a,g+.07,a,g+.07,floorAt(0)+spandrel[0][1],'#b39d8c')
  // The walls rise behind the lowest soffit and close the corner.
  t.face(core,g,band-.1,floorAt(0)+.1,a-.004,rose,SANDED)
  t.turn(a-.004,0,-Math.PI/2).face(-g,-core,band-.1,floorAt(0)+.1,0,rose,SANDED)
  if(!detail)return
  t.box(g,(floorAt(0)+lanternHead)/2,g,.13,lanternHead-floorAt(0)-.3,.13,frame,ALUMINUM)
  s.turn(0,0,q*Math.PI/2).box(13.05,floorAt(0)-.07,13.05,.3,.08,.3,'#4a4743')
  if(!film)return
  // Shallow rooms behind the clear panes, with two rows of ceiling lights.
  const r=10.55
  for(let j=0;j<storeys;j++){
    const y=floorAt(j),top=(j===storeys-1?lanternHead:y+lightHead)-.01
    t.lid(r,g-.05,r,g-.05,y+lightSill-.03,'#8f877a')
    under(t,r,g-.05,r,g-.05,top,'#d8d3c8',WALL)
    t.face(r,g,y+lightSill-.05,top,r,'#c9bfad',SANDED)
    t.turn(r,0,-Math.PI/2).face(-g,-r,y+lightSill-.05,top,0,'#bdb29f',SANDED)
    for(const k of [11.6,12.5])t.box((r+g)/2,top-.03,k,1.7,.05,.17,'#fff1d9',LIGHT)
  }
}

export function towerWalls(s:Section,detail:boolean,film?:Section){
  for(let k=0;k<4;k++){
    const arm=s.turn(0,0,k*Math.PI/2),long=k%2===1,e=long?longArm:shortArm
    for(const sign of [-1,1]){
      openings(arm,sign,e,detail)
      folds(arm,sign,e,flank-.3)
    }
    flanks(arm,e,long,detail)
    slot(arm,e,long,detail,film?.turn(0,0,k*Math.PI/2))
    if(long)screen(arm,e,detail)
    lantern(s,k,detail,film)
  }
}
