import type {Section} from './construction'
import {BOND,GLASS,LOUVER,SANDED} from './mesh'
import {clay,gold,sw,nw,corner,west,rearLedge,service,head,court,almond,ivory,
  bronze,glazing} from './behaviorPlan'

export function openingRow(s:Section,south:boolean,detail:boolean){
  const t=s.turn(0,south?sw:nw,south?0:Math.PI)
  const x=south?west:-rearLedge,end=south?corner:-west
  t.face(x,end,service-.722,court-.138,0,clay,BOND)
  t.face(x,end,court-.138,head,.006,gold,SANDED)
  const n=south?9:7,d=(end-x)/n
  for(let j=0;j<n;j++){
    const a=x+d*(j+.5)
    const w=j%2?3.027:2.543
    if(detail){
      t.box(a,7.757,.026,w+.27,2.318,.104,almond,SANDED)
      t.ribbon(a-w/2,a+w/2,6.713,8.816,.106,2,glazing,ivory,.077,8.291)
      t.box(a,6.667,.154,w+.214,.073,.319,almond)
      const u=south?a:-a
      if(u< -27.926){
        const floor=south?4.216:3.138
        t.box(a,(floor+5.736)/2,.031,2.549,5.736-floor,.12,bronze)
        t.face(a-1.1,a+1.1,floor+.062,5.594,.103,'#514939',LOUVER)
      }
    }else t.face(a-w/2,a+w/2,6.713,8.816,.026,glazing,GLASS,2)
  }
}
