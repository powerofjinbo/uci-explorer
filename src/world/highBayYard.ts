import type {Section} from './construction'
import {ALUMINUM,EXPOSED,LOUVER,PLINTH_BLOCK,SANDED} from './mesh'
import {highBaySteps,north,south,west,yard} from './highBayPlan'

const stone='#bfae96',cap='#d9c7b0',steel='#575755',zinc='#b9b5a6'

// Two short walls return to the hall. The long outer screen is
// disconnected from the west ends, leaving the service lane open.
export function highBayYard(s:Section,detail:boolean){
  const {partition,outer,start,end,top,thick}=yard
  const wall=(a:number,b:number,v:number,d:number,y:number)=>{
    s.block(a,b,10.58,top-.086,v,d,stone,PLINTH_BLOCK)
    s.box((a+b)/2,top-.041+y,(v+d)/2,b-a+.048,.092,d-v+.048,cap,SANDED)
    if(!detail)return
    s.box((a+b)/2,top-.166+y,(v+d)/2,b-a+.011,.036,d-v+.01,'#947d69',ALUMINUM)
  }
  wall(partition,partition+thick,north,south,0)
  wall(outer,outer+thick,start,end,0)
  wall(partition+thick,west,north,north+thick,.007)
  wall(partition+thick,west,south-thick,south,.007)

  // Only the surfaces visible above the screen are resolved. A shallow
  // curved cover and raised strips at one end are present in both years.
  const l=-15.04,r=-11.72,v=-3.09,d=8.23
  s.block(l,r,11.13,15.45,v,d,'#b1aa98',ALUMINUM)
  const profile=(x:number)=>15.667-.046*(x+13.4)**2
  const bays=detail?8:2
  for(let i=0;i<bays;i++){
    const a=l+(r-l)*i/bays,b=l+(r-l)*(i+1)/bays
    const p=(x:number,z:number)=>s.at(x,profile(x),z)
    s.g.quad(p(a,v),p(a,d),p(b,d),p(b,v),'#ddd7c4',ALUMINUM)
    s.g.quad(p(a,v),p(b,v),s.at(b,15.45,v),s.at(a,15.45,v),zinc,ALUMINUM)
    s.g.quad(p(b,d),p(a,d),s.at(a,15.45,d),s.at(b,15.45,d),zinc,ALUMINUM)
  }
  for(const u of [l,r])s.box(u,15.496,(v+d)/2,.064,.155,d-v+.04,zinc,ALUMINUM)
  s.block(l+.03,r-.03,15.51,16.019,6.56,d-.04,'#77766c',LOUVER)
  if(detail){
    for(let i=0;i<4;i++)s.box((l+r)/2,16.046,6.59+i*.515,3.12,.061,.108,cap,ALUMINUM)
    for(const u of [l+.062,r-.062])s.box(u,16.048,7.38,.116,.065,1.69,cap,ALUMINUM)
    for(const [a,b,h] of [[-7.47,-4.05,14.42],[-3.26,-1.12,14.14],[7.19,10.48,14.46]]){
      s.block(partition+thick,partition+.94,11.29,h,a,b,'#8c8980',LOUVER)
      s.box(partition+.64,h+.018,(a+b)/2,.66,.047,b-a+.057,zinc,ALUMINUM)
    }
  }
  // Two low objects between the screens. Keep the palm-sized hardware
  // off these faces, which are too small to identify from the imagery.
  s.block(-20.98,-19.15,11.54,14.08,-3.68,1.5,'#969688',ALUMINUM)
  s.box(-20.06,14.093,-1.09,1.88,.08,5.24,zinc,ALUMINUM)
  s.block(-20.98,-19.12,12.13,15.09,4.34,10.57,'#627d91',LOUVER)
  s.box(-20.05,15.219,6.62,1.91,.261,4.63,'#8299a9',ALUMINUM)
  s.box(-20.05,15.121,9.77,1.91,.076,1.66,'#98a2a8',ALUMINUM)
}

export function highBayStair(s:Section,detail:boolean){
  const {a,b,v,d,low,high,n}=highBaySteps
  const run=(b-a)/(n-1),rise=(high-low)/n
  for(let i=0;i<n;i++){
    const u=a+i*run,y=low+rise*(i+1)
    s.block(u,u+run,low-.56,y,v,d,'#c3b9aa',EXPOSED)
    if(detail)s.box(u+.035,y+.003,(v+d)/2,.043,.008,d-v-.025,'#686157')
  }
  // Tubular guards follow the six risers, with level returns on both
  // landings. The path and the upper service pad belong to the terrain.
  for(const z of [v+.102,d-.081]){
    const y0=low+.932+rise,y1=high+.932
    s.pipe([a,y0,z],[b,y1,z],.023,steel,8)
    for(const [u,y,turn] of [[a,y0,-1],[b,y1,1]]){
      const end=u+.275*turn
      s.pipe([u,y,z],[end,y,z],.023,steel,8)
      s.post(u+.035,y-.98,z,.023,.98,steel,8)
      s.post(end,y-.143,z,.023,.15,steel,8)
    }
  }
}
