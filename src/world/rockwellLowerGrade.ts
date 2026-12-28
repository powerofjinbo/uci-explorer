import {eastRise,eastWalk,ehWalk,plazaY} from './ehSite'
import {CourtGrade,profile} from './highBayGrade'
import {stageFloor} from './rockwellAuditoriumPlan'
import {alleyY,atHall,backX,backZ,brick,east,endX,farZ,kerb,lowEdge,sill,
  tableGrade,west} from './rockwellCoreGrade'
import type {Ground} from './studentGradeField'

// The last metre posts at 308 run a little obliquely through this
// court. Keep the existing east stairs intact and continue all fourteen
// treads to the face of the opposite planter, including the landings.
const outer=ehWalk+3.318
export const hallX=(v:number)=>atHall(outer,v)[0]
const [x0,z0]=atHall(outer,.126),[x1,z1]=atHall(outer,34.196)
const slope=(z1-z0)/(x1-x0)
const interfaceZ=(x:number)=>z0+slope*(x-x0)
const plazaZ=(x:number)=>atHall(40.32,.126)[1]+slope*(x-atHall(40.32,.126)[0])
export const landingX=-9.337,turnX=-18.854,serviceX=-25.424,rampX=-30.368
export const lowWall=20.332,bedZ=21.674
const apron=profile([[west,10.196],[-35.392,10.178],[rampX,10.143],[serviceX,10.313],
  [-22.164,10.39],[turnX,10.453],[x0,10.474]])
function plaza(u:number,v:number){
  const near=apron(u),far=plazaY
  const f=Math.min(1,Math.max(0,(v-backZ)/(plazaZ(u)-backZ)))
  return near+(far-near)*f**3
}

function passage(g:CourtGrade){
  const apronX=[west,-35.392,rampX,serviceX,-22.164,turnX,x0]
  g.pad(apronX,[sill,24.031],plaza,'step')
  g.run(apronX,()=>24.031,plazaZ,plaza,'step',false,.58)
  function landing(a:number,b:number){
    const ends=[hallX(a),hallX(b)]
    const f=profile([[ends[0],eastWalk(a)],[ends[1],eastWalk(b)]])
    g.run(ends,()=>sill,interfaceZ,f,'stone',false,.45)
  }
  let start=.126
  for(const [a,b,lo,hi,n] of eastRise){
    landing(start,a)
    for(let i=0;i<n;i++){
      const p=hallX(a+(b-a)*i/n),q=hallX(a+(b-a)*(i+1)/n)
      g.run([p,q],()=>sill,interfaceZ,()=>lo+(hi-lo)*(i+1)/n,'stone',false,.39)
    }
    start=b
  }
  const edge=(x:number)=>eastWalk(21.813+(x-hallX(21.813))/((x1-x0)/(34.196-.126)))
  const outerY=profile([[x1,edge(x1)],[18.327,12.753],[22.491,12.734],[east,12.686]])
  g.run([hallX(start),3.674,6.48,10.061,14.13,x1,18.327,22.491,east],
    ()=>sill,interfaceZ,(x,z)=>z<=sill?tableGrade(x,sill):x<=x1?edge(x):outerY(x),'stone',false,.581)
}

// Banded brick walk behind the auditorium. A rising concrete passage
// serves its small stage door. The higher beds take up the rest of the
// change in grade, leaving a narrow upper exit level with the side bay.
function door(g:CourtGrade){
  const stops=[west,-35.392,rampX]
  g.pad(stops,[backZ,lowWall],plaza,'step')
  g.pad([...stops,serviceX],[lowWall,bedZ],plaza,'step')
  g.pad([...stops,serviceX,-22.164,turnX],[bedZ,sill],plaza,'step')
  const lip=profile([[backX,10.157],[-27.673,10.326],[-26.645,stageFloor-.018],[serviceX,10.256]])
  g.pad([rampX,backX],[backZ,lowWall],x=>x===rampX?apron(x):lip(x),'walk')
  g.run([backX,-27.673,-26.645,serviceX],brick,()=>lowWall,(x,z)=>{
    const t=(z-brick(x))/(lowWall-brick(x))
    return lip(x)+(10.157-lip(x))*t
  },'walk',false,.556)
  g.run([serviceX,-22.164,turnX],brick,()=>bedZ,x=>10.942+(x-serviceX)*.028,'earth',false,1.03)
  g.run([turnX,-16.293,-12.27,landingX],brick,()=>sill,x=>12.228+.024*(x-turnX),'earth',false,2.12)
}

const stripe=profile([[-10.708,10.283],[lowEdge,10.203],[-3.628,10.108],[.354,10.042],
  [3.62,9.962],[farZ,9.992],[9.85,10.046],[13.8,10.108],[backZ,10.152]])
const drive:Ground=(u,v)=>{
  if(u===kerb&&v<=lowEdge)return alleyY(u,v)
  if(v>=backZ)return apron(u)
  const edge=Math.max(0,(.354-v)/11.062)
  return stripe(v)-Math.min(0,u-kerb)*(.003+.006*edge)
}

function back(g:CourtGrade){
  const left=-33.672,entry=.354,curb=-29.991,edge=-35.392
  const end=[entry,3.62,farZ,9.85,13.8,backZ]
  g.pad([left,curb],[-10.708,lowEdge,-3.628],drive,'stall')
  g.pad([curb,kerb],[-10.708,lowEdge,-3.628],drive,'gutter')
  g.pad([left,curb,kerb],[-3.628,entry],drive,'road')
  g.pad([west,edge,left,kerb],[entry,3.62],drive,'road')
  const middle=-37.341
  g.pad([west,middle],end.slice(1),drive,'road')
  g.pad([middle,edge],end.slice(1),drive,'earth')
  g.pad([edge,kerb],[3.62,farZ],drive,'walk')
  g.pad([edge,rampX],end.slice(2),drive,'walk')
  g.run(end.slice(2),()=>rampX,endX,drive,'earth',true,.578)
}

export function lowerGrade(g:CourtGrade){
  back(g)
  door(g)
  passage(g)
}
