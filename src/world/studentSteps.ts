import {Section} from './construction'
import {ALUMINUM,BUFF_BLOCK,CONCRETE,EXPOSED,TERRACE_PAVING,MULCH} from './mesh'
import {flightY,flights,stairR,steps,northBank} from './studentSite'
import {terraceY as top,westY as floor} from './studentSouthPlan'
import {ink,graphite,cream,straw,capstone,check,sconce,steelRail} from './studentDetails'
import {arcade,shopfront} from './studentStorefront'

const baseStone='#9d927f'
const edge='#ccc1ac',step='#c3bcb0'
function runRail(s:Section,x:number,a:number,b:number,h:number,y:number,edge:boolean){
  const height=edge?1.058:.939
  const f=(u:number)=>h+(u-a)*(y-h)/(b-a)
  const r=edge?.045:.033
  const col=edge?graphite:'#574f49'
  s.pipe([x,h+height,a],[x,y+height,b],r,col,8)
  const n=3
  for(let j=0;j<=n;j++){
    const u=a+j*(b-a)/n
    s.post(x,f(u)-.15,u,.039,height+.151,col,7)
    s.post(x,f(u)-.027,u,.074,.059,ink,7)
  }
  for(const [u,z] of [[a,a-.292],[b,b+.292]]){
    s.pipe([x,f(u)+height,u],[x,f(u)+height,z],r,col,8)
    if(!edge){
      s.pipe([x,f(u)+height,z],[x,f(u)+height-.173,z],r,col,8)
      s.pipe([x,f(u)+height-.173,z],[x,f(u)+height-.173,u],r,col,8)
    }
  }
  if(!edge)return
  const nRail=27
  for(let j=0;j<=nRail;j++){
    const v=a+(b-a)*j/nRail
    s.box(x,f(v)+.538,v,.021,1.027,.021,ink,ALUMINUM)
  }
  for(const t of [.098,.786])s.pipe([x,h+t,a],[x,y+t,b],.025,ink,6)
}

function railLanding(s:Section,x:number,v:number,z:number,y:number){
  if(z>v)steelRail(s.turn(x,v,Math.PI/2),z-v,y)
}
function lowerShop(s:Section){
  const length=29.663
  const e=s.turn(-4.323,23.196,-Math.PI/4)
  const f=e.turn(-length,0)
  arcade(f,length,7,floor+.064,top-.453,true,1.404,1.116)
  f.block(0,length,top-.467,top,-3.028,0,straw,BUFF_BLOCK)
  f.block(0,length,floor-.18,top-.46,-3.364,-3.067,capstone)
  for(let j=0;j<7;j++){
    const a=j*length/7,b=a+length/7
    shopfront(f,a,b,floor+.021,-2.642,-2.728,4,true,j%2===1?1:-1)
    f.block(a,a+.162,floor,-2.678,-2.796,-1.221,straw,BUFF_BLOCK)
    f.block(a,b,-2.658,-.724,-2.726,-1.205,straw,BUFF_BLOCK)
  }
  // A row of low walls with iron spindles below the dining terrace.
  for(let j=0;j<7;j++){
    const x=j*length/7
    f.block(x,x+.87,top,top+1.128,-.45,0,straw,BUFF_BLOCK)
    f.block(x+.87,x+length/7,top,top+.266,-.345,0,straw,BUFF_BLOCK)
    steelRail(f.turn(x+.87,-.102),length/7-.87,top+.265,0,true,.835)
    f.box(x+.435,top+1.167,-.225,.911,.076,.507,cream)
  }
  const e2=s.turn(northBank-23.196,23.196)
  e2.block(0,4.831,-3.871,top+.867,-1.341,0,straw,BUFF_BLOCK)
  arcade(e2,4.831,1,floor,-3.768,true,1.052,1.3)
  shopfront(e2,0,4.831,floor,-3.396,-2.68,4,true,1)
  e2.box(2.416,top+.895,-.278,4.947,.056,.615,capstone)
  e2.block(4.613,4.832,floor-.08,top,-2.674,-1.001,straw,BUFF_BLOCK)
  const k=s.turn(stairR,23.196),w=9.978-stairR
  k.block(0,w,-3.61,top+.469,-.683,0,straw,BUFF_BLOCK)
  k.block(0,w,floor,-3.61,-.497,0,capstone,BUFF_BLOCK)
  check(k,.327,w-.329,-3.411)
  shopfront(k,.346,w-.346,floor,-3.413,.064,4,true,1)
  sconce(k,w-.21,-3.956)
  const r=s.turn(9.978,23.196,Math.PI/2)
  r.block(0,11.472,-3.396,top+.306,-1.397,0,straw,BUFF_BLOCK)
  arcade(r,11.472,3,floor,-3.241,true,.798,1.036)
  shopfront(r,0,11.472,floor,-3.381,-1.357,10,true,4)
  r.box(5.736,top+.318,-.146,11.489,.062,.344,cream)
  steelRail(r,11.462,top+.342,-.107,true,.742)
}

export function anteaterSteps(s:Section){
  for(const [j,f] of flights.entries()){
    const a=f.start,b=stairR
    const h=flightY(j),y=flightY(j+1),rise=(h-y)/steps
    const length=(f.to-f.from)/steps
    for(let i=0;i<steps;i++){
      const v=f.from+i*length,low=h-(i+1)*rise
      s.block(a,b,floor-.105,low,v,v+length,step,CONCRETE)
      if(v>=27.644&&low>floor+.482){
        s.block(a-1.198,a,floor-.159,low-.326,v,v+length,baseStone,EXPOSED)
        s.lid(a-1.111,a-.077,v,v+length,low-.317,'#594832',MULCH)
      }
      s.box((a+b)/2,low+rise-.016,v+.008,b-a,.032,.026,edge,EXPOSED)
      s.box((a+b)/2,low+.003,v+length-.039,b-a,.006,.021,'#87817b')
      if(i===0||i===steps-1)s.lid(a,b,v+.056,v+.112,low+.004,'#a18955',ALUMINUM)
    }
    const next=flights[j+1]?.start??a
    s.block(next,b,floor-.189,y,f.to,f.landing,edge,TERRACE_PAVING)
    // The existing end of each landing makes a retaining plinth at the
    // change of width. This also closes the view below each cross rail.
    if(next<a){
      s.block(next,a,floor-.185,y+.204,f.to-.178,f.to+.086,edge,EXPOSED)
      steelRail(s.turn(next,f.to),a-next,y+.205,0,true,.872)
      s.block(a-.12,a,floor-.151,y+.112,f.to-.374,f.to,edge,EXPOSED)
    }
    runRail(s,a+.064,f.from,f.to,h,y,true)
    runRail(s,b-.065,f.from,f.to,h,y,true)
    runRail(s,3.226,f.from,f.to,h,y,false)
    for(const x of [-3.827,.619])if(x>a+.19)runRail(s,x,f.from,f.to,h,y,false)
    if(j!==3){
      railLanding(s,next+.061,f.to,f.landing,y)
      railLanding(s,b-.065,f.to,f.landing,y)
      s.pipe([3.226,y+.938,f.to],[3.226,y+.938,f.landing],.032,graphite,8)
    }
  }
  lowerShop(s)
}
