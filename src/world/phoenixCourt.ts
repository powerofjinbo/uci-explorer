import {Section} from './construction'
import {courtPaving} from './highBayPaving'
import {CLIPPED_HEDGE,EXPOSED,PLINTH_BLOCK,SANDED,type Batch,type XYZ} from './mesh'
import {phoenixGrid,type XY} from './surveySites'
import {buff,coping,steel} from './phoenixPlan'
import {approach,eastRail,foot,guardLevels,guards,hedge,left,lip,midRail,phoenixGrade,
  right,rise,run,stairPoint,tread,turnX,turnZ,walls,westRail} from './phoenixSite'
import {phoenixFurniture} from './phoenixFurniture'
import {raked} from './phoenixSteel'

const point=([x,z]:XY,y:number):XYZ=>[x,y,z]
const grade=(p:XY)=>phoenixGrade.level(...p)!
const cable='#343f44',rail='#5c7583'

function flights(s:Section){
  const {at,g}=s
  const p=(d:number,k:number,y:number)=>at(...point(stairPoint(d,k),y))
  // The two sets of treads share their mitred corners. Their vertical
  // returns follow the campus grid instead of the axes of the hall.
  for(let i=0;i<=6;i++){
    const y=lip-i*rise,a=i*tread,b=a-.067
    const riser=(d:number,k:number,t:number,l:number)=>
      g.quad(p(d,k,y-rise),p(t,l,y-rise),p(t,l,y),p(d,k,y),'#ab9984',EXPOSED)
    riser(left,a,a,a)
    riser(a,a,a,right)
    g.quad(p(left,b,y+.006),p(left,a,y+.006),p(a,a,y+.006),p(b,b,y+.006),'#887d6e')
    g.quad(p(b,b,y+.006),p(a,a,y+.006),p(a,right,y+.006),p(b,right,y+.006),'#887d6e')
    if(i===0)continue
    // The end of each tread rests on a cheek wall.
    const l=a-tread,k=foot-.503
    g.quad(p(left,l,k),p(left,a,k),p(left,a,y),p(left,l,y),buff,PLINTH_BLOCK)
    g.quad(p(a,right,k),p(l,right,k),p(l,right,y),p(a,right,y),buff,PLINTH_BLOCK)
  }
  const handrail=(pos:(d:number)=>XY,side:boolean)=>{
    const slope=rise/tread
    const h=(d:number)=>lip+.943-slope*Math.max(0,d)
    const line=(a:number,b:number,offset=0,r=.023)=>
      s.pipe(point(pos(a),h(a)-offset),point(pos(b),h(b)-offset),r,offset?cable:rail,offset?4:7)
    line(-.254,0)
    line(0,run+.228)
    for(const d of [-.254,run/2,run+.228]){
      const y=d<0?lip:d>run?foot:lip-4*rise
      s.pipe(point(pos(d),y-.059),point(pos(d),h(d)),.022,rail)
      s.post(...point(pos(d),y-.009),.058,.031,steel,6)
    }
    if(side)for(let j=1;j<=4;j++){
      line(-.254,0,.176*j,.007)
      line(0,run+.228,.176*j,.007)
    }
  }
  handrail(d=>stairPoint(turnX-westRail,d),true)
  handrail(d=>stairPoint(d,eastRail-turnZ),true)
  handrail(d=>stairPoint(d,midRail-turnZ),false)
}

function terrace(s:Section){
  // The guard rails and coping follow the upper landings. A level
  // query at the same coordinate may see the *lower* of two treads.
  function railing(a:XY,b:XY,y:number,h:number,last:boolean){
    const length=Math.hypot(a[0]-b[0],a[1]-b[1])
    const e=s.turn(...a,Math.atan2(b[1]-a[1],b[0]-a[0]))
    const n=Math.ceil(length/1.521)
    raked(e,0,length,y+.009,h+.009,0,.172,1.442,buff,PLINTH_BLOCK)
    raked(e,0,length,y+.042,h+.042,0,.236,.119,coping,SANDED)
    for(let i=0;i<n+(last?1:0);i++){
      const k=i/n
      e.post(length*k,y+(h-y)*k+.023,0,.025,1.034,rail,7)
    }
    for(let i=0;i<=5;i++){
      const v=1.049-i*.175
      e.pipe([0,y+v,0],[length,h+v,0],i?.007:.027,i?cable:rail,i?4:7)
    }
  }
  for(const [j,path] of guards.entries()){
    const levels=guardLevels[j]
    for(let i=1;i<path.length;i++)railing(path[i-1],path[i],levels[i-1],levels[i],i===path.length-1)
  }
  for(const [a,b] of walls.slice(0,-1)){
    const e=s.turn(...a,Math.atan2(b[1]-a[1],b[0]-a[0]))
    const l=Math.hypot(a[0]-b[0],a[1]-b[1])
    raked(e,0,l,grade(a)+.218,grade(b)+.218,0,.201,.963,buff,PLINTH_BLOCK)
    raked(e,0,l,grade(a)+.267,grade(b)+.267,0,.237,.056,coping,SANDED)
  }
  const [a,b]=hedge
  const e=s.turn(...a,Math.atan2(b[1]-a[1],b[0]-a[0]))
  const length=Math.hypot(b[1]-a[1],b[0]-a[0])
  for(let j=0;j<9;j++){
    const u=length*j/9,v=length*(j+1)/9
    const y=4.951+.029*Math.cos(4*j)
    raked(e,u,v,y,y-.026,0,.767,1.492,'#51682b',CLIPPED_HEDGE)
  }
}

export function phoenixCourt(g:Batch){
  const s=new Section(g,phoenixGrid)
  const mark=courtPaving(s,phoenixGrade)
  for(const [a,b] of approach.slice(1))mark([a[0],a[2]],[b[0],b[2]])
  for(let i=0;i<9;i++){
    const u=-39.491+2.529*i
    mark([u,u> -19.47?-8.106:-9.881],[u,-.531])
  }
  for(const v of [-7.593,-5.208,-2.822])mark([-40.841,v],[-15.457,v])
  for(const v of [3.677,5.837,7.965,10.093]){
    const u=v<6?-13.143:-12.91
    mark([u,v],[-5.411,v])
  }
  flights(s)
  terrace(s)
  phoenixFurniture(s)
}
