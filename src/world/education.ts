import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {lawGrid,type XY} from './surveySites'
import {arcX,arcZ,inner as courtyardRadius,radii,start,educationRim,insideArc,lobbyE,lobbyW,outsideArcs,school} from './lawPlan'
import {channelLetters} from './studentLetters'
import {facade,ink,row,type Span,stucco} from './lawWindows'
import {lobby} from './lawTower'
import {educationRoofscape} from './lawRoof'

export function education(g:Batch,text?:Inscriptions,glass?:Batch){
  const s=new Section(g,lawGrid),film=glass&&new Section(glass,lawGrid),detail=!!(text||glass)
  const wall=(a:XY,b:XY,upper:Span[],lower:Span[])=>{
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
    const f=s.turn(...a,angle)
    facade(f,film?.turn(...a,angle),detail,0,Math.hypot(b[1]-a[1],b[0]-a[0]),educationRim,3,upper,lower)
    return f
  }
  const courtyard=(points:XY[],inner:boolean)=>{
    for(let i=1;i<points.length;i++){
      const a=points[inner?i:i-1],b=points[inner?i-1:i]
      const w=Math.hypot(b[0]-a[0],b[1]-a[1])
      const light=inner?2.093:Math.min(2.134,w-.771)
      // Paired ground lights share a narrow joint at every other chord.
      const lower:Span=inner===(i%2===1)?[.043,w-.67]:[.67,w-.043]
      wall(a,b,row(w*.5,1,3.048,light),!inner&&i===1&&points===outsideArcs[0]?[]:[lower])
      if(!detail||i!==1||!inner&&points!==outsideArcs[0])continue
      // Both names cross the first joint. Keep the cast letters on the
      // arc so the initial E is clear of the neighbouring chord.
      const r=inner?courtyardRadius:radii[0],d=inner?2.306:2.817
      const angle=start(r)+d/r,sign=s.turn(arcX,arcZ,(inner?1:-1)*Math.PI/2-angle)
      const name=(title:string,y:number,w:number)=>channelLetters(sign,title,w,y,.386,
        inner?-r+.032:r+.005,ink,'#363749','#242129',.038,0,false,8,true)
      if(inner)name('EDUCATION',8.218,3.42)
      else{
        name('SCHOOL OF',8.627,3.56)
        name('EDUCATION',8.159,3.56)
      }
    }
  }
  courtyard(insideArc,true)
  for(const [i,arc] of outsideArcs.entries()){
    courtyard(arc,false)
    const next=outsideArcs[i+1]
    if(next){
      const a=arc.at(-1)!,b=next[0]
      s.turn(...a,Math.atan2(b[1]-a[1],b[0]-a[0])).face(0,Math.hypot(b[1]-a[1],b[0]-a[0]),1.1,educationRim,0,stucco)
    }
  }
  const far=outsideArcs.at(-1)!.at(-1)!
  wall(far,insideArc.at(-1)!,row(1.719,8,3.141),row(3.271,4,6.282,4.668))
  wall(insideArc[0],[lobbyW,school],row(1.498,4,3),row(3.037,2,6,4.683))
  wall([lobbyE,school],outsideArcs[0][0],row(1.679,3,3.183),[[.67,5.336],[6.247,10.417]])
  lobby(s,film,detail,true)
  educationRoofscape(s,detail)
}
