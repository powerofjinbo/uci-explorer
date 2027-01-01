import {Section} from './construction'
import {courtPaving} from './highBayPaving'
import {ALUMINUM,SANDED,type Batch} from './mesh'
import {continuingGrid} from './surveySites'
import {frontRise,northRise,eastRise,frontRails,stairRails,plaza} from './continuingSite'
import {stairOpen,stairEdge,northLanding,terrace} from './continuingPlan'
import {ceFlight} from './continuingStairs'
import {guard,side} from './continuingGlass'

export function continuingCourt(g:Batch){
  const s=new Section(g,continuingGrid)
  const line=courtPaving(s,plaza)
  for(const v of [-1.462,1.268,3.718,6.462,8.132,10.832,13.514,16.291])
    line([32.813,v],[37.644,v],.087,'#e7ded0',.018)
  for(const [v,h] of [[1.268,3.718],[6.462,8.132]]){
    for(let x=33.167;x<37.644;x+=.798){
      const d=Math.min(h-v,37.644-x)
      line([x,v],[x+d,v+d],.086,'#ede4d9',.019)
    }
    line([32.587,v-.624],[32.587,h+.326],.288,'#4a7ebc',.018)
    line([30.52,h-.242],[32.059,h-.242],.67,'#e9b454',.015)
  }
  for(const v of [5.083,9.524]){
    line([36.32,v],[37.43,v],1.11,'#3974aa',.016)
    line([36.58,v-.161],[37.23,v-.161],.097,'#f4ede2',.02)
    line([36.872,v-.161],[36.872,v+.263],.09,'#f4ede2',.02)
  }
  for(const [j,f] of [frontRise,northRise].entries())
    ceFlight(s,f,(j===0?frontRails:stairRails).map(v=>v-f.z),true,true)
  ceFlight(s,eastRise,[.099-eastRise.half,eastRise.half-.099],true,true)
  s.block(northLanding-.158,northLanding,10.024,terrace,3.008,stairOpen,'#baae9f',SANDED)
  const w=s.turn(0,stairEdge),p=w.at
  w.g.quad(p(northRise.x,10.462,0),p(northLanding,10.462,0),p(northLanding,terrace+.14,0),
    p(northRise.x,northRise.low+.14,0),'#b4ab9d',SANDED)
  w.pipe([northRise.x,northRise.low+.169,0],[northLanding,terrace+.169,0],.069,'#c0b8a9',5)
  guard(s,northLanding,-21.35,16.436,terrace,true)
  guard(s.turn(-10.867,0,side),17.231,19.649,0,14.366,true)
  s.block(-10.788,12.167,12.878,14.927,19.578,19.838,'#d4c8b4',SANDED)
  s.box(.694,15.595,19.669,22.897,.049,.075,'#898e8d',ALUMINUM)
}
