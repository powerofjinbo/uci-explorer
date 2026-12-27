import {GradeField} from './studentGradeField'
import {east,north,rear,south,west} from './quresheyPlan'
import type {XY} from './surveySites'

// The two sides return to the patio at very different rates. Along the
// northeast facade the low service apron stays at the basement threshold.
const apron=-14.08,limit=17.26
const eastCut:XY[]=[[-.72,.36],[.12,.539],[1.12,1.047],[2.94,2.004],
  [4.747,2.724],[6.783,3.382],[8.018,3.714],[south,3.988]]
const westCut:XY[]=[[north,.408],[-10.46,.616],[-9.02,.914],[-7.69,1.46],
  [rear.start,1.924],[-5.2,2.486],[-3.771,3.154],[-2.495,3.872]]
function interpolate(line:XY[],d:number){
  for(let i=1;i<line.length;i++){
    const [a,h]=line[i-1],[b,k]=line[i]
    if(d<=b)return h+(k-h)*Math.max(0,(d-a)/(b-a))
  }
  return line[line.length-1][1]
}
const flat=(x:number,z:number)=>
  .353+.0096*Math.min(0,z-north)+.001*Math.max(0,-x-3)+
  .026*Math.max(0,-x-10.584)+.002*Math.max(0,x-12)
const eastern=(x:number,z:number)=>interpolate(eastCut,z)-.018*(x-east)
const western=(x:number,z:number)=>interpolate(westCut,z)+(.027-.00465*(z-north))*(west-x)

export const yard=new GradeField()
const cuts=[-15.55,west,-10.584,-7.451,-4.222,-1.107,2.58,5.73,9.278,12.78,east,16.955]
yard.run(cuts,()=>apron,()=>north,flat,'walk',false,.345)
yard.run([north,-9.11,-6.741,-4.938,-2.578,-.72],()=>east,()=>16.955,flat,'walk',true,.282)
yard.run([apron,north,-10.08,-7.23,-5.16,-2.986,-.72],()=>16.955,()=>limit,
  (x,z)=>flat(x,z)+.074,'gutter',true,.478)
yard.run(eastCut.map(p=>p[0]),()=>east,()=>limit,eastern,'earth',true,.652)
yard.run(westCut.slice(0,5).map(p=>p[0]),()=>-15.55,()=>west,western,'earth',true,.574)
yard.run(westCut.slice(4).map(p=>p[0]),()=>-15.55,()=>rear.edge,western,'earth',true,.615)
export const banks:{name:string,path:XY[],top:number}[]=[
  {name:'name wall slope',path:[[east,-.72],[limit,-.72],[limit,south],[east,south]],top:2.515},
  {name:'rear slope',path:[[-15.55,north],[west,north],[west,rear.start],[rear.edge,rear.start],
    [rear.edge,-2.495],[-15.55,-2.495]],top:1.605},
]

// Extend the cut a little beneath the walls so the one-metre terrain
// triangles cannot clip through the basement windows.
export function underYard(x:number,z:number,h:number){
  if(z<apron-.684||z>south+.171||x< -16.041||x>17.791)return h
  if(z<north+.47)return Math.min(h,flat(x,z)-.206)
  if(x>east-.67&&z<-.72)return Math.min(h,flat(x,z)-.24)
  if(x>east-.67)return Math.min(h,eastern(x,z)-.361)
  if(z< -2.494&&x<west+.211)return Math.min(h,western(x,z)-.273)
  return h
}
