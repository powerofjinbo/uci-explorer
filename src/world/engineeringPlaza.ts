import { engineeringGrid } from './surveySites'
import { Section } from './construction'
import { vehicleCourt } from './vehicleCourt'
import { AGGREGATE, CONCRETE, LIGHT, TILES, WOOD, type Batch } from './mesh'
import { parapet } from './craft'
import { bins,bikeBank } from './fixtures'
import { cafe,lounge,shadeBench,umbrella } from './terraceFurniture'
import { deckEnd,plinth,quadSteps,stairAxis,tableLine,terraces,towerTables } from './engineeringSite'
import type { flight } from './plazas'

const clay='#c69178',stone='#c3b6a6',cream='#eee5d4',iron='#494744'
const sides=[-1,1]

function lounges(s:Section){
  const h=plinth+.489
  for(const [u,v,w,d] of terraces){
    for(let i=0;i<3;i++){
      const a=(2-i)*.42
      const y=plinth+i*.163
      s.box(u,y+.074,v,w+a*2,.174,d+a*2,i===2?'#ca9983':'#b1846e',TILES)
      s.box(u,y+.159,v,w+a*2+.04,.022,d+a*2+.042,'#d9b199')
    }
    for(const sign of sides){
      const z=v+sign*2.268
      for(const side of sides){
        lounge(s,u+side*2.421,h,z,side*Math.PI*.5,true)
        lounge(s,u+side*.938,h,z+sign*1.312,sign<0?.027:Math.PI+.036)
        lounge(s,u+side*.978,h,z-sign*1.129,sign>0?-.025:Math.PI-.062)
        s.box(u+side*.738,h+.166,z,1.04,.264,.732,'#493b30',WOOD)
        s.box(u+side*.738,h+.322,z,1.078,.061,.768,'#69594d',WOOD)
        const inside=sign*Math.sign(v)<0
        const direction=side<0?1:-1
        const closed=inside?side===Math.sign(v):u> -31&&Math.sign(v)===1
        umbrella(s,u+side*(w/2-.691),h,z+sign*1.903,1.86,
          Math.atan2(-direction,-sign),u> -31?'#dfcaa7':'#dac19c',2.185,closed)
      }
    }
  }
}
function lamp(s:Section,u:number,v:number){
  const y=plinth
  s.post(u,y,v,.109,.126,'#817968',8)
  s.post(u,y+.112,v,.063,2.943,'#726655',8)
  s.box(u,y+2.944,v,.291,.083,.271,iron)
  s.box(u,y+3.401,v,.237,.887,.221,'#e3e6db',LIGHT)
  for(const a of sides)for(const b of sides)
    s.box(u+a*.123,y+3.411,v+b*.114,.023,.92,.023,'#716456')
  s.box(u,y+3.883,v,.315,.087,.307,iron)
}

export function engineeringPlaza(g:Batch,stairs:typeof flight){
  const s=new Section(g,engineeringGrid),y=plinth
  s.block(-106.79,deckEnd,y-.515,y-.058,-23.33,23.33,'#cbbbaa')
  s.block(-106.81,deckEnd+.02,y-.083,y,-23.352,23.352,clay,TILES)
  for(const u of [-93.3,-75.7,-58.1,stairAxis,-18.72,0,17.616]){
    const k=u===stairAxis
    s.lid(u-.041,u+.041,-23.31,23.31,y+.004,k?'#875a49':'#a77561')
  }
  for(const sign of sides){
    const edge=s.turn(0,0,sign>0?0:Math.PI)
    for(const [a,b] of [[-106.74,stairAxis-8.194],[stairAxis+8.197,deckEnd]]){
      const x0=sign===1?a:-b,x1=sign===1?b:-a
      if(sign<0||a>=-31){
        // The walk around the back of 305 flares into the east end of
        // the public deck. Leave the opening visible on both aerials.
        if(sign>0&&x1>22){
          parapet(g,edge.at,edge.grid.angle,x0,15.31,y,23.295,1.039)
          parapet(g,edge.at,edge.grid.angle,22.073,x1,y,23.295,1.039)
        }else parapet(g,edge.at,edge.grid.angle,x0,x1,y,23.295,1.039)
        edge.box((x0+x1)/2,y-.382,23.263,x1-x0,.461,.314,cream)
      }
      edge.box((x0+x1)/2,y-.741,22.899,x1-x0,.682,.546,'#b19e87')
      for(let j=x0+2.072;j<x1-.92;j+=7.667) {
        edge.box(j,4.209,21.67,.752,4.937,.793,'#bfaf9e')
        edge.box(j,6.282,21.69,1.029,.577,2.747,stone)
      }
    }
    for(const u of [-46.54,-26.119]) {
      const n=sign>0?1:2
      for(let j=0;j<n;j++)shadeBench(s,u+(j-.5*(n-1))*2.493,y,sign*21.366)
    }
  }
  for(const k of [-1,1]){
    const edge=s.turn(0,0,-k*Math.PI*.5),u=k===1?deckEnd-.288:106.718
    if(k===1){
      edge.box(0,y+.255,u,46.611,.526,.49,cream)
      edge.box(0,y+.867,u,46.611,.163,.584,cream)
      for(let j=-14;j<=14;j++)edge.box(j*1.646,y+.645,u,.183,.328,.462,cream)
    }else parapet(g,edge.at,edge.grid.angle,-23.267,23.263,y,u,1.036)
    edge.box(0,y-.39,u,46.611,.46,k===1?.626:.313,cream)
    for(let j=-3;j<=3;j++){
      if(k===1&&j>=0&&j<3)continue
      edge.box(j*7.28,4.21,u-1.126,.739,4.965,.792,'#c4b5a4')
    }
  }
  // The stair towards the park drops 2.1 m. The two sections on the
  // other side run uphill, separated by a twelve metre landing.
  const run=s.turn(stairAxis,0,Math.PI*.5)
  for(const grade of quadSteps){
    const w=grade[5]
    stairs(g,run.at,grade,w,[-w+.342,-3.66,3.66,w-.342],false,'#66655e')
  }
  run.block(-32.046,-28.617,4.286,5.124,-7.673,7.673,stone,CONCRETE)
  run.block(27.409,39.488,7.32,8.667,-8.021,8.021,'#cfbca3',AGGREGATE)
  run.block(43.63,46.023,8.06,10.193,-8.021,8.021,stone,CONCRETE)
  for(const side of sides) {
    run.box(33.45,8.697,8.106*side,12.207,.245,.336,cream)
    run.box(33.45,8.669,7.467*side,12.034,.018,.153,'#dacdb3')
    lamp(s,stairAxis+side*7.622,16.99)
    lamp(s,stairAxis+side*7.622,-16.988)
  }
  vehicleCourt(s)
  lounges(s)
  cafe(s,15.29,y,-20.964,4.12)
  for(const v of towerTables){
    cafe(s,tableLine,y,v,v*.219)
    umbrella(s,tableLine,y,v,1.387,.433,'#6d8591',0,false,2.409)
  }
  cafe(s,-17.138,y,-20.778)
  umbrella(s,-17.138,y,-20.778,1.423,.328,'#507992',0)
  for(const u of [-89.833,-84.86,-72.384,-63.27])cafe(s,u,y,-21.116)
  bikeBank(g,s.at(-16.15,y,21.833),s.grid.angle,15)
  bins(g,s.at(-33.851,8.664,37.967),s.grid.angle)
  bins(g,s.at(-30.227,y,18.838),s.grid.angle)
}
