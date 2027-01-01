import type {Section} from './construction'
import {ALUMINUM,FORMED,SOLAR,type XYZ} from './mesh'
import {decks} from './mpsDeck'

// One fitted plane per canopy. Each band ends at a module row. Columns
// are counted from the left of that canopy, including the clipped corners
// over the end towers and the lift cutout in the middle pair.
type Row=[end:number,left:number,right:number]
type Canopy=[angle:number,x:number,z:number,rise:number,fall:number,height:number,bands:Row[]]
const arrays:Canopy[]=[
  [.20708,-64.346,-21.953,.08556,-.00111,15.65819,[
    [1,5,19],[2,3,19],[3,1,19],[14,0,19],[33,0,20],[34,2,20],[35,4,20],[36,5,20]]],
  [.10872,-44.63,-26.323,.08483,.00197,14.28086,[[17,2,16],[26,1,16],[36,0,16]]],
  [.06570,-27.871,-27.196,.08607,.00092,12.94261,[[14,1,15],[36,0,15]]],
  [.02076,-12.001,-27.735,.08729,.00026,11.56785,[
    [5,2,15],[18,1,15],[20,1,16],[33,0,16],[35,0,9]]],
  [-.03093,4.507,-27.338,.08641,.00003,10.10599,[[16,1,15],[24,1,16],[33,0,16],[36,1,16]]],
  [-.07201,21.267,-26.747,.08749,-.00112,8.69189,[[5,1,14],[15,0,14],[36,0,15]]],
  [-.11580,37.258,-25.421,.12985,-.00312,5.63838,[[8,0,14],[36,0,15]]],
  [-.1978,52.731,-21.29,.083805,.00051,6.5868,[
    [1,1,10],[2,1,12],[32,1,15],[33,0,15],[34,0,14],[35,0,13],[36,0,11]]],
]
const pitch=.993,row=1.69,glass='#304460',rim='#b5babd',steel='#929ea4'
export function mpsSolar(s:Section,near:boolean){
  for(const [angle,x,z,rise,fall,height,bands] of arrays){
    const n=s.turn(0,0,angle),p=n.at,g=n.g
    const y=(u:number,v:number)=>height+rise*u+fall*v
    const at=(u:number,v:number,h=0):XYZ=>p(u,y(u,v)-h,v)
    const edge=(l:number,a:number,r:number,b:number)=>{
      g.quad(at(l,a),at(l,a,.07),at(r,b,.07),at(r,b),rim,ALUMINUM)
    }
    const bar=(l:number,r:number,v:number,h:number,w:number,d:number)=>{
      const a=v-w,b=v+w
      g.quad(at(l,b,h),at(l,b,h+d),at(r,b,h+d),at(r,b,h),steel)
      g.quad(at(r,a,h),at(r,a,h+d),at(l,a,h+d),at(l,a,h),steel)
      g.quad(at(l,a,h+d),at(r,a,h+d),at(r,b,h+d),at(l,b,h+d),steel)
    }
    let first=0
    for(const [end,left,right] of bands){
      const l=x+left*pitch,r=x+right*pitch,a=z+first*row,b=z+end*row
      g.quad(at(l,a),at(l,b),at(r,b),at(r,a),glass,SOLAR,right-left,end-first)
      g.quad(at(l,a,.07),at(r,a,.07),at(r,b,.07),at(l,b,.07),glass,near?SOLAR:0,end-first,right-left)
      edge(l,a,l,b)
      edge(r,b,r,a)
      edge(r,a,l,a)
      edge(l,b,r,b)
      if(near)for(let j=first;j<end;j++)bar(l,r,z+(j+.5)*row,.061,.046,.127)
      first=end
    }
    // Transfer beams clear the two open ramp ends. Place posts on the
    // exposed slab underneath, including the lower half-storey at Athletics.
    const c=Math.cos(angle),d=Math.sin(angle)
    for(const k of [2.45,13,23,33.45]){
      const range=bands.find(b=>k<b[0])!
      const l=x+range[1]*pitch,r=x+range[2]*pitch,v=z+k*row
      bar(l+.124,r-.124,v,.174,.12,.321)
      for(const u of [l+1.19,r-1.19]){
        const a=c*u-d*v,b=c*v+d*u
        const floor=decks[4].level(a,b)??decks[3].level(a,b)
        if(floor===undefined)continue
        const h=y(u,v)-.447
        n.block(u-.118,u+.118,floor-.036,h,v-.111,v+.111,steel,ALUMINUM)
        if(near){
          n.block(u-.232,u+.232,floor-.052,floor+.55,v-.238,v+.238,'#d7ccbb',FORMED)
          const side=(l+r)*.5>u?1:-1
          n.pipe([u,h-.89,v],[u+1.86*side,y(u+1.86*side,v)-.417,v],.073,steel,4)
        }
      }
    }
  }
}
