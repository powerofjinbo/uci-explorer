import type {Section} from './construction'
import {ALUMINUM,LOUVER} from './mesh'
import {membraneY,type RoofGrid} from './roofSurface'
import {fan} from './roofFan'

const film='#ebe3d2',lead='#6b6763',nickel='#adb0a6',slate='#857e76'

// Positions are measured in the coordinate system of each membrane.
// The offset gives the end containing the fan, visible in the ortho.
export type Plant=[x:number,z:number,width:number,depth:number,top:number,end:number]
export function plantBank(s:Section,net:RoofGrid,units:Plant[],detail:boolean,angle=0){
  for(const [x,z,w,d,h,k] of units){
    const y=membraneY(net,x,z)
    const a=Math.max(w,d),b=Math.min(w,d)
    const t=s.turn(x,z,angle+(w>=d?0:Math.PI/2))
    const curb=Math.min(h-.202,y+.18)
    t.box(0,(curb+y-.089)/2,0,.88*a,curb-y+.089,.86*b,lead,ALUMINUM)
    t.box(0,(h+curb)/2,0,a,h-curb,b,'#d6d2bf',ALUMINUM)
    t.box(0,h-.021,0,a+.037,.052,b+.041,film,ALUMINUM)
    if(h-y<.5)continue
    const u=k*(a-b)*.5
    fan(t,u,0,h,Math.min(.357,b*.295),detail)
    if(!detail)continue
    for(const sign of [-1,1]){
      const e=t.turn(0,sign*b*.5,sign<0?Math.PI:0)
      const l=u*sign-b*.413,r=u*sign+b*.413
      e.face(l,r,curb+.08,h-.104,.011,'#6b716d',LOUVER,r-l,h-.184-curb)
      for(const i of [l,r])e.box(i,(h+curb)/2,.02,.025,h-curb,.042,nickel)
      if(a>b+.31){
        const q=sign*k*(a*.5-.148)
        e.box(-q,h-.16,.026,.123,.105,.046,slate)
      }
    }
  }
}
