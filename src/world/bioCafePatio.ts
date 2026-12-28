import {Section} from './construction'
import {courtPaving} from './highBayPaving'
import {bioCafeGrid} from './surveySites'
import {type Batch,SANDED,EXPOSED,ALUMINUM} from './mesh'
import {bioCafeGrade,cafeWall,cafeWallJoint,cafeWallStations,cafeStairLow,cafeStairHigh} from './bioCafeSite'

const buff='#c9bca9',edge='#d6caba',metal='#b5b6b3'
function seat(s:Section){
  const {at,g}=s
  const stations=cafeWallStations
  for(let j=1;j<stations.length;j++){
    const a=stations[j-1],b=stations[j]
    const section=(u:number)=>{
      const v=cafeWall(u),half=.306*19.044/(13.142-v)
      const h=(a>=cafeWallJoint?7.969+.009*(u-cafeWallJoint):7.589+.0246*(u+9.54))
      return [at(u,7.095,v-half),at(u,h-.018,v-half),at(u,h,v-half+.018),
        at(u,h,v+half-.018),at(u,h-.018,v+half),at(u,7.095,v+half)]
    }
    const p=section(a),q=section(b)
    for(let k=0;k<5;k++){
      const tint=k===2?edge:buff
      g.quad(p[k],p[k+1],q[k+1],q[k],tint,k===2?SANDED:EXPOSED)
    }
    if(j===1||a===cafeWallJoint)g.quad(p[5],p[4],p[1],p[0],buff,EXPOSED)
    if(j===stations.length-1||b===cafeWallJoint)g.quad(q[0],q[1],q[4],q[5],buff,EXPOSED)
  }
}

function rails(s:Section){
  const low=cafeStairLow+.887,high=cafeStairHigh+.887
  for(const v of [-3.246,-1.398]){
    const path=[[5.744,cafeStairLow],[5.744,low-.081],[5.768,low-.024],[5.825,low],
      [6.035,low],[7.149,high],[7.521,high],[7.578,high-.024],[7.602,high-.081],[7.602,cafeStairHigh-.039]]
    for(let i=1;i<path.length;i++){
      const [x,y]=path[i-1],[u,h]=path[i]
      s.g.rod(s.at(x,y,v),s.at(u,h,v),.026,metal,9)
    }
    for(const [x,h] of [[5.744,cafeStairLow],[7.602,cafeStairHigh+.005]])
      s.post(x,h-.022,v,.066,.041,metal,12,.062,ALUMINUM)
  }
  s.block(6.979,8.16,7.181,7.926,-1.271,-.95,buff,SANDED)
  s.block(8.16,9.62,7.163,7.946,-.577,-.395,buff,EXPOSED)
}

export function bioCafePatio(g:Batch){
  const s=new Section(g,bioCafeGrid)
  courtPaving(s,bioCafeGrade)
  seat(s)
  rails(s)
}
