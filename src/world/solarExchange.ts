import { Vector3, type Vector4 } from 'three'
import sectors from './solarSectors.json'

// Sampling directions are shared with scripts/solar_exchange.py. The
// first five follow the low sun, the last three the high summer arc.
const axes=sectors.map(([x,y,z])=>new Vector3(x,y,z).normalize())
export function solarWeights(sun:Vector3,first:Vector4,second:Vector4){
  let sum=0
  for(let i=0;i<axes.length;i++){
    const w=Math.exp(15.74*(sun.dot(axes[i])-1))
    sum+=w
    if(i<4)first.setComponent(i,w)
    else second.setComponent(i-4,w)
  }
  first.multiplyScalar(1/sum)
  second.multiplyScalar(1/sum)
}

export const sunExchange=`
uniform vec4 solarWeightA,solarWeightB;
uniform float hasSolarPaths;
vec3 bounceSun(vec3 transfer,vec4 a,vec4 b){
  float elev=max(.0,sunDir.y);
  vec3 estimate=transfer*(.182+.687*elev);
  if(hasSolarPaths<.5||sunDir.y<.0)return estimate;
  float path=.68*(dot(a*a,solarWeightA)+dot(b*b,solarWeightB));
  float neutral=dot(transfer,vec3(.2126,.7152,.0722));
  vec3 pigment=(transfer+.006)/(neutral+.006);
  // Direct illumination can reach a first hit hidden from most of
  // the sky. Reintroduce its colour without double counting irradiance.
  vec3 reflected=path*clamp(pigment,vec3(.39),vec3(1.98));
  return mix(reflected,estimate,.057+.257*cloud);
}
`
