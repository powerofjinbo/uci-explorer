import type {XY} from './surveySites'
import type {Section} from './construction'
import {ALLOY_SCREEN,ALUMINUM,LIGHT,SANDED,WOOD,type XYZ} from './mesh'
import type {Ground} from './studentGradeField'
import {bankX} from './engineeringGatewayForecourt'
import {walkRight} from './engineeringGatewayLevels'
import {yardGrade,utilityBack} from './engineeringGatewayService'
import {horiba,east} from './engineeringGatewayPlan'

const steel='#a2a29d',iron='#464545',dark='#3d3934',trim='#c2c2b7'
function light(s:Section,x:number,y:number,v:number){
  // Fluted glass lantern on a turned base. The four narrow bars remain
  // visible around the diffuser in the oblique view down the palm row.
  s.post(x,y-.097,v,.183,.427,steel,10,.141,SANDED)
  s.post(x,y+.323,v,.132,3.515,steel,10,.088,ALUMINUM)
  s.post(x,y+3.798,v,.126,.196,iron,10,.222)
  s.post(x,y+3.977,v,.186,.931,'#dedbd0',10,.192,LIGHT)
  for(const sign of [-1,1])for(const h of [-1,1])s.box(x+sign*.137,y+4.433,v+h*.137,.032,1.082,.032,iron)
  for(const h of [3.957,4.888])s.post(x,y+h,v,.226,.052,iron,10,.226,ALUMINUM)
  s.post(x,y+4.941,v,.201,.087,steel,10,.078,ALUMINUM)
}

function bench(s:Section,x:number,y:number,v:number,west=false){
  const t=s.turn(x,v,west?-Math.PI/2:Math.PI/2)
  for(const i of [-1,1]){
    const u=i*.758
    t.box(u,y+.014,0,.174,.04,.451,dark)
    t.box(u,y+.23,-.054,.077,.428,.106,iron)
    t.box(u,y+.419,0,.082,.079,.586,dark)
    t.pipe([u,y+.395,-.202],[u,y+.839,-.319],.033,dark)
    t.box(u,y+.662,.009,.052,.055,.439,iron)
    t.pipe([u,y+.457,.226],[u,y+.668,.226],.026,dark)
  }
  for(let i=0;i<5;i++)t.box(0,y+.476,.204-i*.099,1.874,.049,.081,'#665142',WOOD)
  for(let i=0;i<3;i++)t.box(0,y+.589+i*.109,-.207-i*.027,1.874,.084,.048,'#644f3f',WOOD)
}

function racks(s:Section,y:Ground){
  const u=-40.10
  for(let i=0;i<4;i++){
    const v=-23.67+i*.948,base=y(u,v)
    s.box(u,base+.484,v,.072,1.021,.084,'#31302f')
    s.box(u,base+.013,v,.217,.027,.173,iron)
    let start:XYZ=[u+.332,base+.538,v]
    for(let j=1;j<=14;j++){
      const a=j*Math.PI/7
      const end:XYZ=[u+.332*Math.cos(a),base+.538+.329*Math.sin(a),v]
      s.pipe(start,end,.025,'#353331',6)
      start=end
    }
  }
}

function serviceScreen(s:Section,film:Section|undefined,a:number,v:number,angle:number,length:number,n:number){
  const t=s.turn(a,v,angle)
  const rear=(film??s).turn(a,v,angle)
  const at=(x:number)=>yardGrade(a+x*Math.cos(angle),v+x*Math.sin(angle))
  for(let i=0;i<=n;i++){
    const x=length*i/n,y=at(x)
    t.box(x,y+1.225,0,.064,2.606,.064,trim,ALUMINUM)
    if(i===0)continue
    const l=length*(i-1)/n,h=at(l)
    for(const z of [.098,2.312])t.pipe([l,h+z,0],[x,y+z,0],.025,trim)
    const p=(x:number,h:number)=>rear.at(x,h,-.016)
    const a=p(x,y+.062),b=p(x,y+2.37),c=p(l,h+2.37),d=p(l,h+.062)
    rear.g.quad(a,b,c,d,'#c5c7bf',ALLOY_SCREEN,x-l,2.308)
    rear.g.quad(d,c,b,a,'#c5c7bf',ALLOY_SCREEN,x-l,2.308)
  }
}

export const gatewayLanterns:XY[]=[
  ...[-20.142,-12.368,-4.641,3.118,10.834,18.56].map((v):XY=>[walkRight+.239,v]),
  ...[-8.702,7.37,17.7].map((v):XY=>[bankX(v)+.329,v]),
  ...[45.138,54.361,62.85].map((v):XY=>[-75.682,v]),
]
export function gatewayFurnishings(s:Section,y:Ground,film?:Section){
  for(const [x,v] of gatewayLanterns)light(s,x,y(x,v),v)
  for(const v of [-16.341,-8.486,-.761,6.967,48.833,58.839])
    bench(s,-75.887,y(-75.887,v),v)
  for(const v of [3.584,13.084,50.271]){
    const x=v>40?-85.771:bankX(v)+.494
    bench(s,x,y(x,v),v,true)
  }
  const bin=-86.497
  for(const z of [14.422,15.223]){
    const h=y(bin,z)
    s.post(bin,h-.072,z,.334,.946,'#898574',10,.347,SANDED)
    s.post(bin,h+.847,z,.367,.162,z>15?'#3c5576':iron,10,.278)
    s.post(bin,h+1.006,z,.203,.011,dark)
  }
  for(const x of [-85.996,-83.994,-81.963,-79.958,-77.923]){
    const z=61.968+.577*(x+86),h=y(x,z)
    s.post(x,h-.079,z,.141,.934,iron,10,.146,ALUMINUM)
    s.post(x,h+.854,z,.151,.056,'#79736b',10,.116,ALUMINUM)
  }
  racks(s,y)
  for(const [x,z] of [[-36.43,-23.07],[-80.055,58.067],[-80.737,66.731],[-39.451,36.536]]){
    const h=y(x,z)
    s.post(x,h-.019,z,.316,.032,'#595650',14,.316,ALUMINUM)
    s.post(x,h+.012,z,.277,.006,'#75685a',14,.277,ALUMINUM)
    for(let i=-2;i<=2;i++)s.box(x,h+.021,z+i*.076,.387,.006,.016,iron)
  }
  serviceScreen(s,film,east,utilityBack,0,-17.571-east,12)
  serviceScreen(s,film,east,utilityBack,-Math.PI/2,utilityBack-horiba.south,2)
  serviceScreen(s,film,-17.571,horiba.south,Math.PI/2,utilityBack-horiba.south,2)
}
