import type {Section} from './construction'
import {GLASS,type Tint} from './mesh'

// The outdoor courts, stairs and through bridges can all be seen from
// either side. The transparent batch is culled on its back faces.
export function pane(s:Section,f:Section|undefined,a:number,b:number,y:number,h:number,
                     v:number,c:Tint,m=GLASS,n=1,rows=1){
  const sheet=f??s
  sheet.face(a,b,y,h,v,c,f?m:GLASS,n,rows)
  sheet.face(b,a,y,h,v,c,f?m:GLASS,n,rows)
}
