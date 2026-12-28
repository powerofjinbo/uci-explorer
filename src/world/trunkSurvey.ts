import type {Tree} from './campus'

// Crown positions are measured in the horizontal principal-axis frame of
// the individual tree. Correcting a stem from a street photo should not
// displace the entire crown measured from the air. Keep the original upper
// two bytes (crown base and colour) and all eight angular samples intact.
export function setTrunk(t:Tree,x:number,z:number){
  const [a,b,h,,w=h,d=w,yaw=0,,,p]=t
  if(p!==undefined){
    const c=Math.cos(yaw),s=Math.sin(yaw)
    // Limit both signs to 122/512 of the crown width, so rotating a
    // displaced crown through 180° never saturates the packed offset.
    const pack=(v:number)=>Math.max(6,Math.min(250,Math.round(v)))
    const u=pack((p&255)+((a-x)*c+(b-z)*s)*512/w)
    const v=pack(((p>>>8)&255)+((b-z)*c-(a-x)*s)*512/d)
    t[9]=((p&0xffff0000)|(v<<8)|u)>>>0
  }
  t[0]=x
  t[1]=z
}
