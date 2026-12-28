// Centre line of Gateway Plaza. Grades on the planted shoulders follow
// the sloping soil rather than the individual stair treads. Units in m.
export const beds = [
  {u:[180.38,182.57,185.68], h:[3.166,3.442,4.323], v0:7.973, v1:15.882},
  {u:[227.476,230.97,234.658,237.93,241.469], h:[4.37,4.393,4.419,3.902,2.93], v0:8.009, v1:17.554},
]
export function pineLevel(u:number,v:number){
  const z=Math.abs(v)
  if(u<175.8||u>241.47||z<7.96||z>17.701)return undefined
  if(u<180.38)return 1.76
  for(const b of beds){
    if(v<0&&b===beds[1])continue
    if(z<b.v0-.028||z>b.v1+.11||u<b.u[0])continue
    for(let i=1;i<b.u.length;i++){
      if(u>b.u[i])continue
      const f=(u-b.u[i-1])/(b.u[i]-b.u[i-1])
      return b.h[i-1]*(1-f)+b.h[i]*f
    }
  }
}

export const gardenLights=[
 [175.433,8.588],[175.384,-8.608],
 [185.973,8.012],[185.978,-7.982],
 [226.981,8.107],[226.942,-8.122],
 [240.204,15.793],[240.312,-14.375],
 [272.789,14.343],[272.805,-14.168],
 [286,13],[286,-13],[296,15],[296,-14]
] as const
// Upper Plaza benches face the middle promenade. The row next to the
// Study Center alternates with trunks. Only one bench sits beyond it.
export const carobBenches=[
 [198,5.965],[204,5.965],[210,5.965],[216,5.965],
 [200.93,-10.768],[206.85,-10.768],[212.9,-10.768],[218.93,-10.768],
 [197.82,9.547],
]

