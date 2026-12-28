import type {Section} from './construction'
import {courtPaving} from './highBayPaving'
import {type XYZ,TILES,AGGREGATE,SANDED,LIGHT,ALUMINUM} from './mesh'
import {bins} from './fixtures'
import {sweep,tube} from './cohenTheatreRoof'
import {hallGrade,eastStart,eastEnd,eastRise,eastRamp,planterBreaks,planterY,rampStations,courtSteps} from './engineeringHallSite'

const wall='#bfb8ab',lip='#d2cbc0',rail='#a5aba6',pole='#3e4240'
type Joint=ReturnType<typeof courtPaving>

// Continuous small paving units in the forecourt and through the portal.
// Keep their joints on the building grid despite the double crossfall.
function plaza(s:Section,mark:Joint){
  const pos=([u,y,v]:XYZ)=>s.at(u,y,v)
  for(const {a,b,c,finish} of hallGrade.faces){
    if(finish!=='step')continue
    s.g.tri(pos(a),pos(b),pos(c),'#b6ad9f',TILES)
    s.g.mapUV(a[0]*1.33,a[2]*1.33,b[0]*1.33,b[2]*1.33,c[0]*1.33,c[2]*1.33)
  }
  for(const z of [-21.451,-18.388,-15.297,-12.173,-9.133,-6.041,-2.948]){
    const x=z< -10.66?19.711:15.812
    mark([x,z],[40.285,z],.064,'#cac1b3')
  }
  for(const u of [19.848,23.668,26.851,30.034,33.217,36.4,39.583])
    mark([u,-22.62],[u,.096],.058,'#cfc8bb',.008)
  for(const z of [-6.673,-3.446,-.241,2.982,6.126])
    mark([1.15,z],[15.74,z],.077,'#d0c1ab')
  for(const u of [2.903,5.962,9.063,12.137,15.226])
    mark([u,-5.725],[u,6.821],.018,'#998874')
  const x=30.384,z=-8.703,h=hallGrade.level(x,z)!
  bins(s.g,s.at(x,h,z),s.grid.angle)
}

function ramp(s:Section,mark:Joint){
  // The concrete wall on the building side rises with the ramp.
  const {at,g}=s
  const cross=(u:number,v:number,h:number)=>at(u,eastRamp(v)+h,v)
  const path=[.676,...rampStations.slice(1,-1).map(([z])=>z),29.884]
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i]
    const p=(z:number)=>[cross(32.36,z,-.28),cross(32.36,z,.292),
      cross(32.966,z,.292),cross(32.966,z,-.28)]
    const l=p(a),r=p(b)
    for(let j=0;j<3;j++)g.quad(l[j],r[j],r[j+1],l[j+1],wall,AGGREGATE)
    if(i===1)g.quad(l[0],l[1],l[2],l[3],wall,SANDED)
    if(i===path.length-1)g.quad(r[3],r[2],r[1],r[0],wall,SANDED)
    mark([32.985,a],[34.437,a],.021,'#92897d')
  }
  for(const x of [33.008,34.407]){
    for(const [a,b] of [[.79,9.77],[11.3,19.75],[21.37,29.88]]){
      const y=eastRamp(a)+.909,h=eastRamp(b)+.909
      tube(s,sweep([[x,y-.206,a-.322],[x,y,a-.322],[x,y,a],
        [x,h,b],[x,h,b+.322],[x,h-.206,b+.322]],.067,3),.028,rail,7)
      for(let i=0;i<=5;i++){
        const t=.044+.912*i/5,v=a+(b-a)*t,k=eastRamp(v)
        s.post(x,k-.034,v,.026,y+(h-y)*t-k+.034,rail,7)
        s.post(x,k-.007,v,.069,.037,rail,8,.063,ALUMINUM)
      }
    }
  }
}

function street(s:Section,mark:Joint){
  for(let j=0;j<3;j++){
    const lo=planterBreaks[j],hi=planterBreaks[j+1],h=planterY[j]
    for(const u of [34.587,eastStart-.078]){
      s.box(u,h-.481,(hi+lo)*.5,.154,1.184,hi-lo,wall,AGGREGATE)
      s.box(u,h+.137,(hi+lo)*.5,.167,.057,hi-lo,lip,SANDED)
    }
    for(const z of [lo+.072,hi-.072]){
      s.block(34.66,36.307,h-1.164,h+.111,z-.072,z+.072,wall,AGGREGATE)
      s.block(34.656,36.312,h+.111,h+.163,z-.074,z+.074,lip,SANDED)
    }
    const x=36.065,v=lo+6.759
    s.post(x,h-.092,v,.061,3.87,pole,8)
    s.post(x,h+3.5,v,.081,.226,pole,8)
    s.run(x,v,x+.316,v,h+3.657,.079,.091,pole,ALUMINUM)
    s.post(x+.312,h+3.52,v,.234,.172,pole,12)
    s.post(x+.312,h+3.511,v,.197,.021,'#f7e4cb',12,.197,LIGHT)
  }
  for(const [a,b,y,h,n] of eastRise){
    for(let j=0;j<n;j++){
      const v=a+(b-a)*j/n+.073
      mark([eastStart+.011,v],[eastEnd-.011,v],.036,'#887d6c')
    }
    const u=eastStart+.116
    tube(s,sweep([[u,y+.664,a-.299],[u,y+.913,a-.299],[u,y+.913,a],
      [u,h+.913,b],[u,h+.913,b+.299],[u,h+.664,b+.299]],.069,3),.032,rail,8)
    for(const t of [.037,.964])s.post(u,y+(h-y)*t-.158,a+(b-a)*t,.031,1.068,rail,8)
  }
  for(const v of [.94,4.307,6.717,9.18,13.978,16.522,19.074,23.44,26.103,28.86,31.119,33.62])
    mark([eastStart+.011,v],[eastEnd-.011,v],.016,'#958875')
}

function court(s:Section,mark:Joint){
  for(const u of [-24.05,-22.416,-20.714,-19.082,-17.36,-15.712])
    mark([u,1.784],[u,5.246],.017,'#928679')
  for(const v of [3.442,4.43])
    mark([-26.04,v],[-14.24,v],.019,'#9e9282')
  for(const z of courtSteps.slice(0,-1))mark([-21.932,z+.044],[-14.245,z+.044],.022,'#897c6f')
  // The two canopy legs are supplied by the pavilion mesh. Their shoes
  // land on different treads across the side slope.
  for(const u of [-22.927,-14.846]){
    const h=hallGrade.level(u,5.872)!
    s.post(u,h-.025,5.872,.108,.096,'#856132',8)
    s.box(u,(12.609+h)*.5,5.872,.125,12.609-h,.136,'#b38341')
  }
}

export function hallForecourt(s:Section){
  const mark=courtPaving(s,hallGrade)
  plaza(s,mark)
  ramp(s,mark)
  street(s,mark)
  court(s,mark)
}
