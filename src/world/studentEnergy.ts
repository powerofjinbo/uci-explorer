import {shopRoofY} from './studentBookRoof'
import {type Section} from './construction'
import {ALUMINUM,LOUVER,SOLAR} from './mesh'
import {ink,graphite} from './studentDetails'
import {westHVAC,rooftopWalk} from './studentMainPlan'
import type {XY} from './surveySites'

export const hillBanks=[
  [17.212,44.54,62.33,4.866,.371],[19.652,44.56,62.33,4.838,.39],
  [22.089,44.54,64.91,4.815,.369],[24.529,44.54,64.91,4.807,.359],
  [29.601,44.51,64.833,4.859,.38],[32.036,44.51,64.833,4.835,.384],
  [34.474,44.51,64.833,4.811,.385],[36.915,44.51,49.756,4.792,.354],
] as const
const silver='#b8b6ae',steel='#737a7b',warm='#cac6b8',grey='#84817a'

function photovoltaics(s:Section,detail:boolean){
  for(const [v,a,b,y,slope] of hillBanks){
    const modules=Math.round((b-a)/1.026),w=(b-a)/modules
    const f=-.781,t=.781
    const p=(x:number,z:number,d=0)=>s.at(x,y-z*slope+d,z+v)
    s.g.quad(p(a,f),p(a,t),p(b,t),p(b,f),'#273955',SOLAR,modules,1)
    for(const [z,x,X] of [[f,b,a],[t,a,b]])
      s.g.quad(p(X,z,-.072),p(x,z,-.072),p(x,z),p(X,z),steel,ALUMINUM)
    if(detail){
      s.g.quad(p(a,t,-.063),p(a,f,-.063),p(b,f,-.063),p(b,t,-.063),graphite)
      for(let i=0;i<=modules;i++){
        const x=a+w*i
        s.pipe([x,y-slope*f+.007,v+f],[x,y-slope*t+.007,v+t],.014,silver,5)
        if(i%2===1&&i!==modules)continue
        for(const z of [-.531,.532]){
          const h=y-slope*z,base=shopRoofY(v+z)
          s.box(x,(base+h)/2,v+z,.043,h-base,.052,steel,ALUMINUM)
          s.box(x,base+.028,v+z,.143,.071,.278,warm)
        }
        s.pipe([x,shopRoofY(v+t-.221)+.039,v+t-.221],[x,y+.169,v-.521],.019,grey)
      }
    }
  }
}
function screen(s:Section,p:XY[],low:number,y:number,detail:boolean){
  s.edges(p,(e,i,w)=>{
    e.block(0,w,low,y-.084,-.283,0,'#b6aca0',LOUVER)
    e.box(w*.5,y-.044,-.205,w+.027,.088,.522,warm,ALUMINUM)
    if(!detail)return
    const count=Math.ceil(w/2.683)
    for(let j=0;j<count;j++)e.box(j*w/count,(y+low)/2,-.164,.082,y-low,.279,grey)
    if(i%2)e.box(w/2,y-.576,.024,w,.063,.062,steel)
  })
}

function cooling(s:Section,a:number,b:number,z:number,d:number,y:number,n:number,detail:boolean){
  s.block(a,b,3.701,y-.079,z,d,silver,LOUVER)
  s.block(a-.042,b+.042,y-.079,y,z-.042,d+.043,'#dbdbd1',ALUMINUM)
  if(!detail)return
  const w=(b-a)/n
  for(let i=0;i<n;i++){
    const u=a+w*(i+.5),v=(z+d)/2
    s.box(u,y+.024,v,w-.114,.047,d-z-.093,'#cfcec4')
    s.box(u,y-1.138,d+.03,w-.144,1.536,.087,steel,LOUVER)
    for(const r of [-1,1])s.box(u+r*(w*.5-.061),y-.984,d+.013,.076,1.982,.147,silver,ALUMINUM)
  }
}

export function studentEnergy(s:Section,detail:boolean){
  photovoltaics(s,detail)
  screen(s,westHVAC,3.637,6.219,detail)
  screen(s,rooftopWalk,3.799,6.748,detail)
  const unit=s.turn(-62.432,-6.559,Math.PI/2)
  cooling(unit,0,10.934,.021,4.107,6.917,8,detail)
  cooling(s,-3.961,7.321,-6.494,-2.994,6.545,7,detail)
  cooling(s,8.132,9.932,-5.918,-2.987,5.704,2,detail)
  s.block(-67.116,-63.64,3.46,4.663,-13.678,-10.048,steel,LOUVER)
  const hub=s.at(-65.377,5.378,-11.864)
  for(const [a,b,c,d] of [[-67.116,-13.678,-67.116,-10.048],[-67.116,-10.048,-63.64,-10.048],
    [-63.64,-10.048,-63.64,-13.678],[-63.64,-13.678,-67.116,-13.678]])
    s.g.tri(s.at(a,4.663,b),s.at(c,4.663,d),hub,grey,ALUMINUM)
  if(!detail)return
  const vents=[[-70.576,1.125,5.237,1.887],[-68.014,-3.494,5.047,1.41],[-55.913,-14.193,4.914,1.762],
    [-55.753,-21.321,4.596,1.186],[-53.808,-21.304,4.523,1.243],[-57.985,-21.283,4.47,1.211]]
  for(const [x,z,h,r] of vents){
    s.box(x,(h+3.674)/2,z,r,h-3.674,r*.798,silver,LOUVER)
    s.box(x,h-.023,z,r+.04,.062,r*.812,warm)
    s.post(x,h,z,r*.295,.063,ink,12)
  }
  for(const [x,z] of [[-77.42,-23.842],[-82.498,-15.296],[-80.347,-16.578],[-74.926,-27.083],[-74.696,-23.99]]){
    s.post(x,3.572,z,.341,1.024,silver,10,.228,ALUMINUM)
    s.post(x,4.512,z,.362,.206,grey,10,.546,ALUMINUM)
    s.post(x,4.726,z,.553,.082,silver,10,.434)
  }
}
