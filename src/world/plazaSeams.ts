import type {Section} from './construction'
import {ALUMINUM} from './mesh'

// Each standing seam locks two adjacent metal pans. A very narrow
// raised bead follows the exact chords of the barrel. Joining to the
// same chord avoids detached seams at glancing angles.
export function lockSeams(s:Section,x:number,u:number,y:number,h:number,
  start:number,end:number){
  const {g,at}=s
  const pitch=.465,n=Math.floor((end-start-.106)/pitch)
  const shift=(start+end)/2
  const dy=.032*Math.hypot(u-x,h-y)/(u-x)
  for(let k=0;k<=n;k++){
    const z=(k-n*.5)*pitch+shift
    const a=at(x,y-.006,z-.014),b=at(x,y+dy,z-.005)
    const c=at(x,y+dy,z+.005),d=at(x,y-.006,z+.014)
    const e=at(u,h-.006,z-.014),f=at(u,h+dy,z-.005)
    const i=at(u,h+dy,z+.005),j=at(u,h-.006,z+.014)
    g.quad(a,b,f,e,'#874338',ALUMINUM)
    g.quad(b,c,i,f,'#bd6553',ALUMINUM)
    g.quad(c,d,j,i,'#9f5043',ALUMINUM)
  }
}
