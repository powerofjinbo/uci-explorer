import {decks} from './mpsDeck'

// One fitted plane per canopy. Each band ends at a module row. Columns
// are counted from the left of that canopy, including the clipped corners
// over the end towers and the lift cutout in the middle pair.
type Row=[end:number,left:number,right:number]
type Canopy=[angle:number,x:number,z:number,rise:number,fall:number,height:number,bands:Row[]]
export const arrays:Canopy[]=[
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
export const pitch=.993,row=1.69
type Support={x:number,z:number,floor:number}
const bases:Support[]=[]
// Transfer beams clear the two open ramp ends. Place posts on the
// exposed slab underneath, including the lower half-storey at Athletics.
export const frames=arrays.map(([angle,x,z,,,,bands])=>{
  const c=Math.cos(angle),d=Math.sin(angle)
  return [2.45,13,23,33.45].map(k=>{
    const band=bands.find(b=>k<b[0])!
    const l=x+band[1]*pitch,r=x+band[2]*pitch,v=z+k*row
    const legs=[]
    for(const u of [l+1.19,r-1.19]){
      const a=c*u-d*v,b=c*v+d*u
      const floor=decks[4].level(a,b)??decks[3].level(a,b)
      if(floor===undefined)continue
      bases.push({x:a,z:b,floor})
      legs.push({u,floor})
    }
    return {l,r,v,legs}
  })
})
export function solarObstacle(x:number,z:number,y:number,r:number){
  if(y<3.07)return false
  for(const post of bases){
    if(Math.abs(post.floor-y)<.291&&Math.abs(post.x-x)<.253+r&&Math.abs(post.z-z)<.253+r)return true
  }
  return false
}
