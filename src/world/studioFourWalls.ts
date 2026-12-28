import {pier} from './craft'
import type {Section} from './construction'
import {ALUMINUM,LIGHT,WOOD} from './mesh'
import {band,foot,gableBatter,half,lean,lowerFloor,lowHalf,lowWall,pierBack,pierFace,pierHalf,
  string,studioFourLow,studioFourMain,studioFourRoof,studioFourSoffit,westBatter,westWall} from './studioFourPlan'
import {plate,sheet,strip,studioFourTint as tint} from './studioFourShell'

const plinthLow=foot,wallTop=(v:number)=>studioFourRoof(studioFourMain,v)-.13
const west=(base:number)=>(y:number)=>base+lean(y,westBatter)

// Horizontal bands project from every main wall at the same two levels.
export function courses(t:Section,a:number,b:number,face:number,upper=true){
  t.block(a,b,...band,face-.12,face+.04,tint.trim)
  if(upper)t.block(a,b,...string,face-.12,face+.045,tint.trim)
}
// Tapered dark sconces throw light up and down the wall.
export function sconce(t:Section,x:number,y:number,face:number,detail:boolean){
  pier(t.g,t.at,x,[[y-.285,.25,face,face+.15],[y+.2,.39,face,face+.24],[y+.285,.42,face,face+.26]],tint.lamp)
  if(!detail)return
  t.lid(x-.16,x+.16,face+.04,face+.21,y+.302,'#ffe3b8',LIGHT)
  t.box(x,y+.29,face+.13,.43,.02,.27,'#2c3037',ALUMINUM)
}

function longSides(s:Section,detail:boolean){
  for(const d of [-1,1]){
    const t=d>0?s:s.turn(0,0,Math.PI)
    // The two frames see the west end on opposite sides.
    const back=west(-westWall),end=(y:number)=>-d*back(y)
    const [l,r]=d>0?[end,pierBack]:[-pierBack,end]
    strip(t,l,r,plinthLow,band[0],y=>half+lean(y),tint.base)
    strip(t,l,r,band[0],wallTop(half),half,tint.stucco)
    const a=d>0?westWall:-pierBack,b=d>0?pierBack:-westWall
    courses(t,a,b,half)
    // Corner pier, measured in the photograph and in the few returns below it.
    const front=(y:number)=>pierFace+lean(y,gableBatter),outer=(y:number)=>pierHalf+lean(y,gableBatter)
    const [p,q]=d>0?[pierBack,front]:[(y:number)=>-front(y),-pierBack]
    strip(t,p,q,-1.1,band[0],outer,tint.base)
    strip(t,p,q,band[0],wallTop(pierHalf),pierHalf,tint.stucco)
    courses(t,d>0?pierBack:-pierFace-.04,d>0?pierFace+.04:-pierBack,pierHalf)
    const rear=s.turn(0,0,Math.PI/2),inner=(y:number)=>d*(half+lean(y)),far=(y:number)=>d*outer(y)
    strip(rear,d>0?inner:far,d>0?far:inner,-1.1,band[0],-pierBack,tint.base)
    strip(rear,Math.min(d*half,d*pierHalf),Math.max(d*half,d*pierHalf),band[0],wallTop(pierHalf),-pierBack,tint.stucco)
  }
  // Only the south lamp is visible past the corner in the entrance view.
  sconce(s,18.5,2.25,pierHalf,detail)
}

function westGables(s:Section,detail:boolean){
  const w=s.turn(0,0,Math.PI/2),main=studioFourMain,low=studioFourLow
  const back=west(-westWall),face=west(-lowWall),side=west(lowHalf)
  for(const d of [-1,1]){
    const inner=d*(lowHalf-.05),outer=(y:number)=>d*(half+lean(y))
    const [a,b]=d>0?[inner,outer]:[outer,inner]
    strip(w,a,b,plinthLow,band[0],back,tint.base)
    strip(w,a,b,band[0],5,-westWall,tint.stucco)
    courses(w,d>0?lowHalf:-half,d>0?half:-lowHalf,-westWall,false)
    const t=d>0?s:s.turn(0,0,Math.PI)
    const end=(y:number)=>-d*face(y),join=d*westWall
    const [l,r]=d>0?[end,join]:[join,end]
    strip(t,l,r,plinthLow,band[0],side,tint.base)
    strip(t,l,r,band[0],studioFourRoof(low,lowHalf)-.13,lowHalf,tint.stucco)
    courses(t,d>0?lowWall:-westWall,d>0?westWall:-lowWall,lowHalf,false)
  }
  plate(w,[[-half,5],[half,5],[half,studioFourSoffit(main,half)],[0,main.ridge-.29],[-half,studioFourSoffit(main,half)]],[],-westWall,tint.stucco)
  // Lower level entrance. Its hood is measured; the pair of doors below it
  // follows the path to this wall and has not been seen in a photograph.
  const x=1.05,head=-.98,floor=lowerFloor,set=-lowWall-.16
  for(const d of [-1,1]){
    const edge=(y:number)=>d*side(y)
    strip(w,d>0?x:edge,d>0?edge:-x,plinthLow,band[0],face,tint.base)
    const jamb=[[d*x,floor,face(floor)],[d*x,head,face(head)],[d*x,head,set],[d*x,floor,set]] as [number,number,number][]
    if(d>0)sheet(w,jamb[0],jamb[1],jamb[2],jamb[3],tint.stucco)
    else sheet(w,jamb[3],jamb[2],jamb[1],jamb[0],tint.stucco)
    w.box(d*x/2,(floor+head)/2,set-.03,x-.02,head-floor-.02,.06,'#7a6357',WOOD)
    if(detail)w.box(d*.11,floor+1.02,set+.035,.035,.32,.045,tint.rail,ALUMINUM)
  }
  strip(w,-x,x,head,band[0],face,tint.base)
  strip(w,-x,x,plinthLow,floor,face,tint.concrete)
  sheet(w,[x,head,set],[x,head,face(head)],[-x,head,face(head)],[-x,head,set],tint.trim)
  w.lid(-x,x,set,face(floor),floor,tint.concrete)
  w.block(-1.3,1.3,-.07,.08,-lowWall,20.17,tint.trim)
  const eave=studioFourSoffit(low,lowHalf)
  plate(w,[[-lowHalf,band[0]],[lowHalf,band[0]],[lowHalf,eave],[0,low.ridge-.29],[-lowHalf,eave]],[],-lowWall,tint.stucco)
  courses(w,-lowHalf-.04,lowHalf+.04,-lowWall,false)
}

export function studioFourWallsMesh(s:Section,detail:boolean){
  longSides(s,detail)
  westGables(s,detail)
}
