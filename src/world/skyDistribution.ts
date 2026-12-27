import { Matrix3, MathUtils, type Vector3 } from 'three'

// Project the linear RGB hemispheres onto the same basis integrated by
// scripts/sky_transfer.py. Each row starts with the solar elevation sine,
// followed by azimuthal, vertical and low-horizon RGB coefficients. The
// broad red western lobe and the blue zenith need separate coefficients.
const keys=[
  [.05, .694,.549,.290, .905,.071,-.618, -.175,.846,1.387],
  [.17, .738,.619,.406, .407,-.297,-.237, .466,1.21,.737],
  [.31, .772,.674,.480, -.994,-.694,-.059, 1.983,1.46,.443],
  [.55, .725,.649,.474, -1.257,-.830,-.118, 1.97,1.434,.438],
  [.78, .669,.618,.448, -1.409,-.801,-.136, 2.304,1.516,.429],
  [.98, .491,.510,.394, -1.865,-1.021,-.273, 2.74,1.718,.534],
]
export function distribution(sun:Vector3, cloud:number, day:number, result=new Matrix3()){
  let i=1
  while(i+1<keys.length && sun.y>keys[i][0])i++
  const a=keys[i-1],b=keys[i]
  const t=MathUtils.clamp((sun.y-a[0])/(b[0]-a[0]),0,1)
  // The scalar projected field already contains the diffuse distribution
  // 1 + .543 * (h - 2/3). Only add its residual in clear conditions.
  const weight=(1-MathUtils.smoothstep(cloud,0,1))*day
  for(let k=0;k<9;k++){
    const offset=k>=3&&k<6?.543:0
    result.elements[k]=weight*(MathUtils.lerp(a[k+1],b[k+1],t)+offset)
  }
  return result
}

// Code zero has to stay neutral across bilinear interpolation, including
// the fallback texture for older baked scenes. Keep vectors unnormalised
// so a sliver of sky cannot light an entire recess.
export const skyDirection=`
uniform sampler2D skyMoments;
uniform mat3 skyDistribution;
vec3 windowSky(vec2 coord,float projected){
  vec4 integral=(texture2D(skyMoments,coord*2.).rgba*255.-128.)
               * (vec4(.44,.44,.21,.13)/127.);
  vec2 axis=sunDir.xz/max(length(sunDir.xz),.251);
  vec3 change=skyDistribution*vec3(dot(integral.xy,axis),integral.zw);
  return clamp(vec3(projected)+change,vec3(.34*projected),vec3(2.44*projected));
}
`

