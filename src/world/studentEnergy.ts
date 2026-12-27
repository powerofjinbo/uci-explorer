import {airExtracts} from './studentRoofFittings'
import {fanCourt} from './studentFanCourt'
import {shopRoofY} from './studentBookRoof'
import {type Section} from './construction'
import {ALUMINUM,LOUVER,SOLAR} from './mesh'
import {graphite} from './studentDetails'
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
    e.block(0,w,low-.11,4.123,-.37,0,grey)
    e.block(0,w,4.123,y-.118,-.283,0,'#b6aca0',LOUVER)
    e.box(w*.5,y-.061,-.259,w+.031,.122,.574,warm,ALUMINUM)
    if(!detail)return
    const count=Math.ceil(w/2.294)
    for(let j=0;j<=count;j++){
      const u=j*w/count
      e.box(u,(y+low)/2,-.151,.085,y-low,.372,grey,ALUMINUM)
      e.box(u,4.219,-.292,.167,.452,.193,steel,ALUMINUM)
    }
    for(const a of [-.328,.022]){
      e.box(w/2,4.814,a,w,.107,.085,steel,ALUMINUM)
      if(i%2)e.box(w/2,y-.576,a,w,.063,.062,steel,ALUMINUM)
    }
  })
}

function cooling(s:Section,a:number,b:number,z:number,d:number,y:number,n:number,detail:boolean){
  s.block(a,b,3.548,4.176,z,d,steel,LOUVER)
  s.block(a,b,4.176,y-.079,z,d,silver,LOUVER)
  s.block(a-.042,b+.042,y-.079,y,z-.042,d+.043,'#dbdbd1',ALUMINUM)
  if(!detail)return
  const w=(b-a)/n
  for(let i=0;i<n;i++){
    const u=a+w*(i+.5),v=(z+d)/2
    s.box(u,y+.019,v,w-.088,.039,d-z-.067,'#c1bdb0')
    s.box(u,y+.041,v,w-.134,.026,d-z-.117,'#d1cdc3',ALUMINUM)
    for(const rim of [z+.18,d-.18])s.box(u,y+.06,rim,.138,.025,.129,grey,ALUMINUM)
    s.box(u,y-1.138,d+.03,w-.144,1.536,.087,steel,LOUVER)
    for(const r of [-1,1])s.box(u+r*(w*.5-.061),y-.984,d+.013,.076,1.982,.147,silver,ALUMINUM)
  }
}

export function studentEnergy(s:Section,detail:boolean){
  photovoltaics(s,detail)
  screen(s,westHVAC,3.555,6.192,detail)
  screen(s,rooftopWalk,3.674,6.727,detail)
  const unit=s.turn(-62.432,-6.559,Math.PI/2)
  cooling(unit,-.054,10.963,-.066,4.135,6.856,11,detail)
  cooling(s,-3.941,7.34,-6.333,-3.016,6.517,11,detail)
  cooling(s,8.123,9.953,-5.937,-2.929,5.655,2,detail)
  fanCourt(s,detail)
  airExtracts(s,detail)
}
