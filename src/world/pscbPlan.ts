import type {XY} from './surveySites'

// 413. The long gallery is on +u and the court inscription faces -v.
// The roof edges are offset about 1.1 m along v from the map rectangle.
export const rear=-7.69,front=7.8,west=-13.594,east=15.79,mid=(west+east)/2
export const floor=14.14,skirt=15.34,landing=14.82,deck=18.36
export const soffit=17.59,guard=19.44,lintel=21.76,eave=22.68,well=22.796,crown=26.326
export const upstand=2.39,stepFoot=-4.18,stepHead=1.79,stairWidth=1.92
export const backWall=rear+.03,roomEnd=-(west+stairWidth),doors=3.26,services=5.58
export const columns=Array.from({length:11},(_,j)=>mid+(j-5)*2.876)
export const ends=[-1,1]
export const edge=(sign:number)=>sign<0?west:east
export const deckSoffit=17.94,roofSoffit=lintel+.157
export const landingEdge=-7.075,porch=west+.174
const rect=(a:number,b:number,c:number,d:number):XY[]=>[[a,b],[c,b],[c,d],[a,d]]
export const pscbOutline=rect(rear,west,front,east)
export const pscbWalls:XY[][]=[
  rect(backWall+.26,-roomEnd,doors,2*mid+roomEnd),
  rect(doors,-9.88,services,-.56),rect(doors,2*mid+.56,services,2*mid+9.88),
  ...columns.map(z=>rect(front-.61,z-.305,front,z+.305)),
]
for(const sign of ends){
  const v=edge(sign)
  const strip=(a:number,b:number,d:number,t:number)=>
    rect(a,v+Math.min(-sign*d,-sign*t),b,v+Math.max(-sign*d,-sign*t))
  pscbWalls.push(strip(stepFoot,1.94,0,stairWidth),strip(rear,rear+.62,0,.615))
  if(sign<0)pscbWalls.push(strip(1.94,services,0,stairWidth))
}
export const cream='#eadfce',sand='#bca283',dado='#858984',trim='#ddd3c2',wine='#68404a'
