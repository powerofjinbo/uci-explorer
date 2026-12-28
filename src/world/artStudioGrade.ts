import {CourtGrade,profile} from './highBayGrade'
import type {XY} from './surveySites'
import type {Finish} from './studentGradeField'
import type {XYZ} from './mesh'
import {floor,stair} from './artStudioPlan'

// The first row was shared with the Arts Plaza survey. Both buildings
// have the same bearing. Only their grid origins differ.
export const south=23.64772641,north=-31.28,west=-26.46
const beallU=[-37.04,-35,-33,-31,-30.15,-28.879,-26,-23,-20,-17.062,-15,-12,-9,-6,-3,0,3,6,9,12,15,18,21,24,26,29,32]
export const joinX=beallU.map(x=>x+8.02765975)
const beallH=[-45,-52,-56,-59,-54,-44,-33,-19,-3,7,-3,-23,-35,-51,-67,-84,-100,-115,-119,-118,-113,-117,-111,-129,-127,-146,-165]
export const southY=profile(joinX.map((x,i)=>[x,beallH[i]/100]))
export const joinZ=[north,-30,-28,-24,-20,-16,-12,-8,-4,0,4,8,12,16,20,south]
const sideH=[-68,-66,-61,-61,-59,-57,-61,-62,-62,-59,-60,-56,-57,-56,-54,-53.1]
export const westY=profile(joinZ.map((z,i)=>[z,sideH[i]/100]))
type Section=[number,XY[]]
function field(section:Section[]){
  const rows=section.map(([z,points])=>({z,h:profile(points)}))
  return (u:number,v:number)=>{
    if(v<=rows[0].z)return rows[0].h(u)
    for(let i=1;i<rows.length;i++){
      const {z:b,h:g}=rows[i]
      if(v>b)continue
      const {z:a,h:f}=rows[i-1]
      return f(u)+(g(u)-f(u))*(v-a)/(b-a)
    }
    return rows[rows.length-1].h(u)
  }
}

// Ground-return sections in the north grove and across the court.
// The fall converges towards the central drain beside the turf curb.
const grove=field([
  [north,[[west,-.68],[-24,-.68],[-20,-.7],[-16,-.75],[-12,-.82],[-8,-.86],[-4,-.88],[0,-.92],[4,-.94],[8,-.96],[12,-1.05],[16,-1.13],[20,-1.2],[24,-1.13],[32,-1.16],[42,-1.32],[46.704,-1.49]]],
  [-28,[[west,-.62],[-24,-.64],[-20,-.69],[-16,-.81],[-12,-.83],[-2,-.94],[1,-.957],[5,-1.02],[10,-.98],[14,-1.02],[19,-1.16],[23,-1.116],[46,-1.215]]],
  [-25.415,[[west,-.61],[-23,-.64],[-20,-.69],[-17,-.87],[-14,-1.098],[-1.927,-1.138],[3,-1.116],[7,-1.018],[11,-.981],[14,-1.02],[19,-1.163],[22,-1.121],[46,-1.193]]],
  [-21.287,[[west,-.596],[-23,-.595],[-20.324,-.72],[-18.953,-.892],[-18.063,floor],[-1.927,floor],[3,-1.147],[6,-1.078],[10,-.947],[14,-1.055],[19,-1.154],[22,-1.125],[46,-1.172]]],
  [-17.36,[[west,-.58],[-24,-.56],[-21.54,-.56],[-19,-1.1],[-1.927,floor],[2,-1.15],[6,-1.089],[10,-.97],[14,-1.056],[19,-1.148],[22,-1.128],[46,-1.158]]],
  [-12.218,[[west,-.61],[-24,-.556],[-21.54,-.492],[-19,-1.1],[-1.927,floor],[2,-1.141],[7,-1.162],[10,-1.14],[14,-1.124],[19,-1.147],[22,-1.121],[30,-1.112],[34,-1.221],[39.6,-1.298]]],
  [-9.578,[[west,-.62],[-24,-.555],[-21.54,-.498],[-19,-1.1],[-1.927,floor],[2,-1.143],[7,-1.171],[10,-1.2],[14.638,-1.144],[33.646,-1.271],[39.6,-1.351]]],
  [-5.218,[[west,-.61],[-24,-.552],[-21.54,-.548],[-19,-1.1],[-1.927,floor],[1,-1.133],[7,-1.164],[9.23,-1.23],[14.638,-1.141],[33.646,-1.274],[39.6,-1.369]]],
  [1.172,[[west,-.592],[-24,-.596],[-21.54,-.57],[-19,-.938],[-1.927,floor],[2,-1.142],[6,-1.185],[8.012,-1.242],[10.374,-1.187],[14.638,-1.14],[33.646,-1.273],[39.6,-1.382]]],
  [5.841,[[west,-.588],[-24,-.603],[-22.501,-.606],[-19.44,-1.042],[-14,-1.106],[-1.927,floor],[2,-1.132],[6,-1.163],[9,-1.171],[14.638,-1.138],[38.645,-1.302],[39.6,-1.372]]],
  [9.432,[[west,-.572],[-24,-.61],[-22.501,-.613],[-19.44,-1.05],[-14,-1.104],[-1.927,floor],[2,-1.118],[6,-1.127],[9,-1.141],[14.638,-1.134],[39.6,-1.38]]],
])

const approach=field([
  [9.432,[[-26,-.583],[-24,-.604],[-22.562,-.617],[-21.734,-.854],[-20.97,-1.078],[-16.811,floor],[-1.927,floor],[4,-1.126],[9,-1.143],[14.638,-1.133],[39.6,-1.379]]],
  [10.581,[[-26,-.573],[-24,-.603],[-22.565,-.543],[-20.958,-.292],[-20.034,-.283],[-19.252,-1.096],[-16.811,floor],[-11.309,-1.126],[-9.421,-.642],[-2,-1.114],[1,-1.123],[4,-1.105],[7.8,-.639],[12.91,-1.136],[39.6,-1.366]]],
  [12.058,[[-26,-.56],[-24,-.596],[-22,-.47],[-19.124,-.258],[-11.308,.106],[-6.347,.106],[-2,-.815],[1,-.982],[3.46,-1.114],[5.14,-.316],[7.6,-.023],[10.9,-.302],[13.88,-1.135],[39.6,-1.379]]],
  [14.4625,[[-26,-.554],[-24,-.604],[-22,-.386],[-19.124,-.155],[-11.308,.106],[-5.755,stair.base],[-3.377,stair.base],[-1.214,.091],[1.137,.114],[3.494,.127],[5.177,.147],[9.41,.269],[12,-.381],[14.638,floor],[28,-1.131],[33,-1.107],[39.6,-1.318]]],
  [17.209,[[-26,-.556],[-24,-.602],[-22,-.312],[-19.124,-.029],[-16.342,.216],[-11.308,.106],[1.195,.114],[3.417,.148],[6.346,.242],[9.62,.172],[12.13,-.349],[14.611,-1.134],[19.371,floor],[24,-1.139],[28,-1.229],[32,-1.125],[36,-1.111],[39.6,-1.546]]],
  [19.225,[[-26,-.54],[-24,-.599],[-22,-.342],[-19.872,-.137],[-16,.088],[-13.424,.114],[-5.755,stair.base],[-3.377,stair.base],[-.141,.073],[3.37,-.011],[5.892,.091],[10.94,-.162],[12.824,-.488],[14.635,-1.14],[19.371,-1.149],[23.154,-1.124],[27.9,-1.207],[32,-1.138],[35.855,-1.073],[39.6,-1.579]]],
  [20.378,[[-26,-.532],[-24,-.582],[-21.981,-.411],[-18.837,-.182],[-16,-.031],[-11,.073],[-6,.061],[-2,.055],[0,.018],[4,-.14],[6,-.287],[8,-.436],[10,-.461],[12,-.676],[14.517,-1.13],[19.371,-1.178],[23.154,floor],[27.9,-1.19],[32,-1.146],[35.855,-1.166],[39.6,-1.594]]],
  [21.96,[[-26,-.533],[-24,-.573],[-21.9,-.492],[-19.187,-.389],[-15.853,-.231],[-11.65,-.087],[-9.04,.023],[-6.966,-.006],[-4,-.139],[0,-.321],[4,-.556],[8,-.801],[11,-.957],[14.52,-1.138],[19.371,-1.182],[22.93,floor],[31,-1.223],[35,-1.329],[39.6,-1.592]]],
  [south,joinX.map(x=>[x,southY(x)])],
])

export const rampX=-22.516,rampEnd=-16.627,rampZ=6.328,divider=7.839,stairZ=9.432
export const westSteps={x:-22.298,to:-21.291,n:3,high:-.627,low:-1.072}
export const lowerSteps={l:-10.739,r:-7.549,v:9.474,to:12.014,n:8,low:floor,high:stair.base}
export const rampHeight=(x:number)=>westSteps.high+(westSteps.low-westSteps.high)*(x-rampX)/(rampEnd-rampX)
export const yardY=(x:number,z:number)=>{
  const h=z>=stairZ?approach(x,z):grove(x,z)
  const b=1-Math.max(0,Math.min(1,(x-west)/2.46))
  return h+b*(westY(z)-(z>=stairZ?approach(west,z):grove(west,z)))
}

const turf:XY[]=[[-9.578,7.811],[-8.116,7.82],[-7.49,7.768],[-6.771,7.539],[-6.009,7.164],
  [-5.038,6.649],[-4.366,6.343],[-3.541,6.136],[-2.586,6.039],[-1.914,5.973],[-1.136,5.791],
  [-.469,5.437],[.077,4.981],[.493,4.412],[.786,3.768],[.956,2.983],[1.013,2.036]]
const lawnX=profile(turf)
// A walk, grass, a narrow concrete mow strip and running-bond paving.
// Keeping their common vertices avoids steps around the reverse curve.
function interior(g:CourtGrade){
  const p=(x:number,z:number):XYZ=>[x,grade(x,z,z),z]
  const base=.767,end=10.374
  const cuts=(z:number)=>{
    const x=lawnX(z)
    return [base,base+.143,x,x+.157,end]
  }
  const paint:Finish[]=['curb','road','curb','red']
  for(let i=1;i<turf.length;i++){
    const a=turf[i-1][0],b=turf[i][0],s=cuts(a),t=cuts(b)
    for(let k=0;k<paint.length;k++)g.patch(p(s[k],a),p(t[k],b),p(t[k+1],b),p(s[k+1],a),paint[k])
  }
  g.patch(p(base,1.013),p(base,1.172),p(2.198,1.172),p(2.193,1.013),'curb')
  g.patch(p(2.193,1.013),p(2.198,1.172),p(end,1.172),p(end,1.013),'red')
}

const inBox=(x:number,z:number,a:number,b:number,c:number,d:number)=>a<x&&x<b&&c<z&&z<d
const breaks=(x:number[])=>[...new Set(x)].sort((a,b)=>a-b)
const groveX=[west,-24,-22.48,-21.25,-20.34,-18.952,-18.063,-16.106,-14.79,-12.07,-9.086,-8.049,-5.032,-2.328,-1.794,.84,
  4.102,5.189,7.685,10.194,13.314,15.758,18.91,20.516,22.369,24.349,28.44,30.155,32.237,33.571,35.277,38.242,39.6,42,44.236,46.704]
const middleX=[west,-24,rampX,westSteps.x,-21.462,westSteps.to,-20.071,-19.59,rampEnd,-14,-12.287,-1.994,.767,2.937,6.374,8.012,10.374,12.77,14.681,19.411,23.686,29.212,33.572,36.517,38.541,39.6]
const westTreads=Array.from({length:westSteps.n+1},(_,i)=>westSteps.x+(westSteps.to-westSteps.x)*i/westSteps.n)
const baseX=breaks([west,-24,rampX,...westTreads,-20.421,-19.152,-16.808,-14.792,-11.21,lowerSteps.l,lowerSteps.r,stair.left,
  stair.right,-1.213,1.13,3.519,5.164,7.618,9.613,11.688,13.584,14.635,16.584,19.371,21.256,23.132,26.47,28.115,
  30.813,32.114,34.481,35.847,37.512,39.6])
const lowerTreads=Array.from({length:lowerSteps.n+1},(_,i)=>lowerSteps.v+(lowerSteps.to-lowerSteps.v)*i/lowerSteps.n)
const edgeX=breaks([...joinX.filter(x=>x>west&&x<39.6),west,-24,-20.419,-18.411,-13.465,-8.792,-6.652,-1.388,4.908,9.493,12.786,14.615,16.282,22.984,30.876,37.512,39.6])

function finish(x:number,z:number):Finish|undefined{
  const box=(a:number,b:number,c:number,d:number)=>inBox(x,z,a,b,c,d)
  // Omit concealed floor area and the two separate, roofless utility
  // compounds. Each remaining row continues a little into the facade.
  if(box(-14.79,-2.328,-30.23,-25.473)||box(-8.049,-2.328,-25.27,-20.33)||
    box(-21.25,-2.328,-20.33,1.73)||box(-19.59,-2.36,1.73,5.22)||
    box(22.369,46.703,-29.71,-15.94)||box(22.369,30.155,-31.34,-29.71)||
    box(23.49,35.286,-15.94,-11.943)||box(14.681,33.572,-11.175,1.163)||
    box(14.681,38.541,1.614,13.376)||box(14.681,27.909,13.376,17.048)||
    box(-19.12,-11.224,10.712,17.129))return
  if(box(.767,10.374,-9.578,1.172))return
  if(z<-12.218){
    if(box(.84,4.102,-31.5,-25.415)||box(5.189,18.91,-31.5,-12.218))return 'road'
    if(box(-21.227,-19.445,-21.282,-20.324))return 'earth'
    if(x>19.21)return 'stone'
    return x<-22.42?'gutter':'walk'
  }
  if(x<-21.454){
    if(x>rampX&&(box(rampX,-20,-17.363,-1.927)||box(rampX,-20,1.73,rampZ)))return 'earth'
    return 'gutter'
  }
  if(z<9.432){
    if(x< -1.998&&z<rampZ)return 'earth'
    if(x< -1.998||z< -9.578||x<.767)return 'walk'
    if(x<=10.374)return 'red'
    return x<14.694?'stone':'walk'
  }
  if(z<20.378){
    if(x< -12.296&&z>9.432)return 'earth'
    if(x< -7.522&&z>=17.209&&x> -19.434)return 'earth'
    if(x>=3.518&&x<13.584&&z<19.225)return 'earth'
    if(x>35.843&&z>14.461)return 'earth'
    return x>11.468?'stone':'walk'
  }
  if(z<21.96&&(x< -13.47||box(-1.388,12.786,20.378,20.957)))return 'earth'
  if(x>30.878)return 'earth'
  return x< -17.512?'walk':'stone'
}

// Three treads in the side entrance, parallel to the longer slope.
// Each tread gets one face in the same field that the player samples.
function stairHeight(x:number,z:number):number|undefined{
  if(inBox(x,z,westSteps.x,westSteps.to,divider,stairZ)){
    const {x:left,to,n,high,low}=westSteps
    return high+(low-high)*Math.ceil((x-left)*n/(to-left))/n
  }
  const {l,r,v,to,n,low,high}=lowerSteps
  if(inBox(x,z,l,r,v,to))return low+(high-low)*Math.ceil((z-v)*n/(to-v))/n
}
// At a transverse seam, both sweeps use the same linear section even
// where their interior tessellations differ.
const northKnots=[west,-24,rampX,-21.462,-1.994,.767,6.374,10.374,14.681,19.411,23.686,33.572,39.6]
const courtKnots=[west,-24,rampX,-21.734,-20.97,-20.421,-16.808,-11.21,-1.994,1.13,6.374,10.374,14.635,33.572,39.6]
const southKnots=[west,-24,-19.152,-16.808,-11.21,stair.left,stair.right,-1.213,3.519,7.618,11.688,14.635,19.371,23.132,28.115,32.114,35.847,39.6]
const cross=(z:number,us:number[])=>profile(us.map(x=>[x,yardY(x,z)]))
const northJoin=cross(-12.218,northKnots),courtJoin=cross(9.432,courtKnots),southJoin=cross(20.378,southKnots)
function grade(x:number,z:number,row:number){
  if(z>=rampZ&&z<=divider&&row<divider&&x>=rampX&&x<=rampEnd)return rampHeight(x)
  if(z>=divider&&z<=stairZ&&row>divider&&row<stairZ&&x>=rampX&&x<=rampEnd)
    return x<=westSteps.x?westSteps.high:westSteps.low
  if(z>=lowerSteps.v&&z<=lowerSteps.to&&x>=-11.21&&x<=lowerSteps.r)
    return floor+(stair.base-floor)*(z-lowerSteps.v)/(lowerSteps.to-lowerSteps.v)
  if(x>=-11.21&&x<=1.13&&z>=14.4625&&z<=19.225)return stair.base
  if((z===1.172||z===-9.578)&&x>.767&&x<10.374){
    const a=yardY(.767,z),b=yardY(10.374,z)
    return a+(b-a)*(x-.767)/(10.374-.767)
  }
  const line=z===-12.218?northJoin:z===9.432?courtJoin:z===20.378?southJoin:undefined
  return line?line(x):yardY(x,z)
}
function paving(g:CourtGrade,us:number[],vs:number[]){
  for(let j=1;j<vs.length;j++){
    const a=vs[j-1],b=vs[j],z=(a+b)*.5
    for(let i=1;i<us.length;i++){
      const x=us[i-1],u=us[i],mid=(x+u)*.5
      if(mid>39.6&&z> -15.841)continue
      const f=finish(mid,z)
      if(!f)continue
      const h=stairHeight(mid,z)
      const p=(l:number,t:number):XYZ=>[l,h??grade(l,t,z),t]
      const A=p(x,a),B=p(x,b),C=p(u,b),D=p(u,a)
      g.patch(A,B,C,D,h===undefined?f:'step')
      if(x===west||u===39.6||u===46.704){if(x===west)g.side(A,B,.56);if(u===39.6||u===46.704)g.side(C,D,.56)}
      if(a===north)g.side(D,A,.54)
      if(b===south)g.side(B,C,.54)
      if(x===westSteps.x&&z>divider&&z<stairZ)g.side([x,westSteps.high,a],[x,westSteps.high,b],.183)
      if(a===divider&&x>=rampX&&u<=rampEnd)g.side([x,rampHeight(x),a],[u,rampHeight(u),a],.58)
      if(a===stairZ&&x>=rampX&&u<=rampEnd)g.side(A,D,.61)
      if(h!==undefined){
        if(z<stairZ)g.side(D,C,.176)
        else g.side(A,D,.18)
      }
    }
  }
}

export function artStudioField(){
  const g=new CourtGrade()
  interior(g)
  paving(g,breaks([...groveX,...northKnots]),[north,-30.23,-29.71,-28,-25.473,-25.415,-25.27,-23.886,-21.287,-20.33,-17.36,-15.94,-15.841,-12.218])
  paving(g,breaks([...middleX,...westTreads,...northKnots,...courtKnots]),breaks([-12.218,-11.174,...turf.map(p=>p[0]),1.172,1.614,1.73,3.477,4,5.22,5.841,rampZ,divider,stairZ]))
  paving(g,breaks([...baseX,...courtKnots,...southKnots]),breaks([stairZ,...lowerTreads,10.712,13.376,14.4625,16.093,17.048,17.129,17.209,19.225,20.378]))
  paving(g,breaks([...edgeX,...southKnots]),[20.378,20.957,20.978,21.96,south])
  return g
}
