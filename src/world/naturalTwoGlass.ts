import type {Section} from './construction'
import {COATED_GLASS,GLASS,RAIL_GLASS,type Batch,type Tint,type XYZ} from './mesh'

// The shared clear-glass program uses front faces. Keep both orientations
// for the view from the lobby and for the walk below the glass roofs.
export function glassPanel(s:Section,film:Batch|undefined,a:XYZ,b:XYZ,c:XYZ,d:XYZ,
  tint:Tint,finish=COATED_GLASS,fallback=GLASS){
  const g=film??s.g,m=film?finish:fallback
  g.quad(a,b,c,d,tint,m)
  g.quad(d,c,b,a,tint,m)
}
export function lite(s:Section,film:Batch|undefined,a:number,b:number,bottom:number,top:number,
  inset=0,finish=GLASS,tint:Tint='#819599'){
  const p=s.at
  glassPanel(s,film,p(b,bottom,inset),p(b,top,inset),p(a,top,inset),p(a,bottom,inset),tint,finish)
}
export const railingLite=(s:Section,film:Batch|undefined,w:number,y:number)=>
  lite(s,film,.012,w-.012,y+.104,y+1.012,0,RAIL_GLASS,'#92afb1')
