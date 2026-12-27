import type {Section} from './construction'
import {ALUMINUM,GLASS,LOUVER,MEMBRANE,SANDED,type XYZ} from './mesh'
import {glassService} from './studentMainPlan'
import {graphite,bronze,seal} from './studentDetails'

const [[a,back],,[b,front]]=glassService
const left=-33.882,right=-23.116,sill=-15.929
const sheet='#c8bfa9',edge='#9c978b',sand='#c19873',iron='#4a4c4d'
export const clerestory={left,right,sill,head:back,bays:18}
export const monitorY=(x:number,z:number)=>6.6409+.0903*Math.max(0,-10.9133-z)+
  .0233*Math.max(0,z+8.744)+.0016*(x+28)
export const glassY=(z:number)=>5.591+.6713*(z+14)

function glazing(t:Section,detail:boolean){
  const n=clerestory.bays
  const high=glassY(back),low=glassY(sill)
  t.block(a,b,3.511,low,sill-.102,sill+.108,seal,LOUVER)
  t.block(a,b,low-.048,low+.024,sill-.155,sill+.153,edge,ALUMINUM)
  t.g.quad(t.at(left,low,sill),t.at(left,high,back),t.at(right,high,back),t.at(right,low,sill),
    '#396071',GLASS,n,3)
  // Sloping cheek beside the office and the taller blade facing
  // the exposed steel truss are different widths and heights.
  const point=(x:number,z:number,h=0):XYZ=>t.at(x,glassY(z)+h,z)
  const h=.413
  t.g.quad(point(a,sill,h),point(a,back,h),point(left,back,h),point(left,sill,h),sheet,MEMBRANE)
  for(const x of [a,left]){
    const p=t.at(x,3.49,sill),q=t.at(x,3.49,back),r=point(x,back,h),s=point(x,sill,h)
    if(x===a)t.g.quad(p,q,r,s,sand,SANDED)
    else t.g.quad(s,r,q,p,sand,SANDED)
  }
  t.block(a,left,3.466,low+h,sill-.088,sill+.071,sand,SANDED)
  t.block(right,b,3.52,6.912,-16.851,back+.118,sand,SANDED)
  t.block(right-.017,b+.022,6.912,7.024,-16.884,back+.14,sheet,ALUMINUM)
  t.box((left+right)/2,high+.013,back-.028,right-left,.137,.156,iron,ALUMINUM)
  if(!detail)return
  // Separate pressure caps, rubber gaskets and the narrow anchor shoes.
  for(let i=0;i<=n;i++){
    const x=left+(right-left)*i/n
    t.g.rod(point(x,sill,.018),point(x,back,.018),.048,iron,6)
    t.g.rod(point(x,sill,.055),point(x,back,.055),.027,edge,5)
    t.box(x,low+.044,sill,.103,.121,.185,graphite)
  }
  for(let j=1;j<3;j++){
    const z=sill+(back-sill)*j/3
    t.box((left+right)/2,glassY(z)+.016,z,right-left,.046,.049,iron,ALUMINUM)
  }
  for(const x of [a+.128,left-.106])t.g.rod(point(x,sill,h+.016),point(x,back,h+.016),.026,edge,6)
}

export function crystalMonitor(t:Section,detail:boolean){
  const quad=(l:number,r:number,c:number,d:number,gap:number,finish:string)=>{
    const p=(x:number,z:number)=>t.at(x,monitorY(x,z)+gap,z)
    t.g.quad(p(l,c),p(l,d),p(r,d),p(r,c),finish,MEMBRANE,r-l,d-c)
  }
  // The flat-looking section drains to a broad shallow valley. The
  // dark strip across its middle is a service walk on the membrane.
  const stations=[back,-10.9133,-8.744,front]
  for(let j=1;j<stations.length;j++)quad(a,b,stations[j-1],stations[j],0,'#d6c6a8')
  t.edges(glassService,(e,i,w)=>{
    const h=i===3?6.987:6.93
    e.block(0,w,3.391,h-.087,-.207,0,sand,SANDED)
    e.box(w*.5,h-.042,-.093,w+.05,.084,.256,bronze,ALUMINUM)
    if(!detail||i!==1)return
    const n=6
    e.box(w*.5,5.301,.018,w-.301,2.334,.083,seal,LOUVER)
    for(let j=0;j<=n;j++)e.box(j*(w-.392)/n+.196,5.297,.068,.114,2.426,.122,iron,ALUMINUM)
    e.box(w*.5,6.482,.096,w-.226,.097,.302,edge,ALUMINUM)
  })
  glazing(t,detail)
  if(!detail)return
  quad(a+.211,b-.215,-7.288,-6.403,.019,'#938c80')
  for(const [x,z,r] of [[-33.313,-10.563,.263],[-31.372,-10.17,.113],[-27.442,-9.388,.085]]){
    const y=monitorY(x,z)
    t.post(x,y-.03,z,r+.061,.124,iron,9,r+.019,ALUMINUM)
    t.post(x,y+.054,z,r,.381,edge,12,r*.849,ALUMINUM)
    t.post(x,y+.41,z,r+.027,.046,sheet,12)
  }
}
