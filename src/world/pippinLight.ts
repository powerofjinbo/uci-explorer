import { pippinOrigin, pippinLobby } from './pippinPlan'

// Use the west entry frame in both the geometry and the lamp falloff.
const [x, z, a] = pippinOrigin
const c = Math.cos(a).toFixed(8), s = Math.sin(a).toFixed(8)
export const pippinLight = `
  if(pos.x>534.&&pos.x<546.&&pos.z>123.&&pos.z<136.&&pos.y>12.83&&pos.y<16.38){
    mat2 porch=mat2(${-Number(s)},-${c},${c},${-Number(s)});
    vec2 pt=porch*(pos.xz-vec2(${x},${z}))-vec2(${pippinLobby.centre},${-pippinLobby.glass});
    vec2 n2=porch*n.xz;
    if(abs(pt.x)<3.74&&pt.y> -4.48&&pt.y<4.24){
      bool room=pt.y<.023;
      float dx=2.4*clamp(round(pt.x/2.4),-1.,1.)-pt.x;
      float dz=(room?(pt.y< -2.09?-3.09:-1.09):1.648)-pt.y;
      vec3 lum=fixtureIrradiance(vec3(n2.x,n.y,n2.y),vec3(dx,(room?16.029:16.16)-pos.y,dz),.74);
      vec3 source=room?vec3(1.,.854,.647):vec3(1.,.732,.48);
      float falloff=(1.-smoothstep(3.45,3.74,abs(pt.x)))*(1.-smoothstep(1.86,4.24,pt.y));
      rgb+=source*falloff*(.174+2.549*lum)*(room?.381+.588*night:.812*night);
    }
  }
`
