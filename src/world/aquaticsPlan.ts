import type {XY} from './surveySites'

// The inside of the pool is 70 by 25 yards. The two long lips lie
// near v -55.8 and -32.94 and the water returns are 27 cm below them.
// Coordinates use Crawford's structural grid, including the movable
// bulkhead as seen in the 2026 aerial.
export const aquaticsId=171170906
export const poolU=-4.374,poolV=-44.369,width=70*.9144,depth=25*.9144
export const left=poolU-width/2,right=poolU+width/2,north=poolV-depth/2,south=poolV+depth/2
export const bulkhead=-4.24,divider=1.756,water=-3.054,coping=-2.777
export const outline:XY[]=[[left,north],[right,north],[right,south],[left,south]]
export const tiers=[[-20.98,-15.34],[-14.08,-4.77],[-3.55,6.06],[7.28,13.36]] as const
export const lampBanks:XY[]=[[-23.109,-23.31],[14.34,-23.308]]
export const shadeTent=[-7.527,-1.289,-63.871,-60.741] as const
export const scoring=[35.682,36.373,-47.828,-40.853] as const
export const eastSeats=[[-55.363,-46.08],[-41.982,-33.564]] as const

export const returnV=-33.436,driveU=34.115,standU=36.242,fenceV=-63.942,hedgeU=-42.096
export const spares:XY[]=[[-34.278,-62.088],[-26.871,-62.628],[-19.425,-62.509]]
export const floorY=-2.822
export function inWater(u:number,v:number){
  return u>left&&u<right&&v>north&&v<south
}
export function poolLevel(u:number,v:number){
  if(inWater(u,v))return water
  const dx=Math.max(left-u,u-right,0),dz=Math.max(north-v,v-south,0)
  return coping-.014-.039*Math.min(1,Math.max(dx,dz)/3.15)
}
