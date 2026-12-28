import {random,type Campus} from './campus'
import type {Section} from './construction'
import {jaoEdge,mouth,pathAxis,pathHalf,span} from './jaoBridgePlan'
import {upper,lower} from './jaoBridgeSite'
import {type XYZ} from './mesh'

// The exposed slope is covered with low trailing plants, thinning at the
// pale concrete rim. Keep the lane, hard shoulder and dark soffit clear.
export function trailingPlants(s:Section,world:Campus){
  const rng=random(84392)
  const colors=['#5e7532','#526a34','#8a994d','#748e38','#90a745','#657138']
  function sample(u:number,v:number){
    const side=Math.sign(v)
    if(side*(v-jaoEdge(u,side))<.573)return
    if(Math.abs(u)<span+.17&&Math.abs(v)>Math.abs(mouth(u,side))-.87){
      if(Math.abs(v)<Math.abs(mouth(u,side))+.31)return
      const gap=u-pathAxis(v)
      if(Math.abs(gap)<pathHalf(v)+(gap>0?.115:1.336))return
      if(side<0||gap<0&&v>22.37||v>28.36)return
      return lower.level(u,v)
    }
    const y=upper.level(u,v)
    if(y!==undefined)return y
    const [x,,z]=s.at(u,0,v)
    return world.ground(x,z)
  }
  for(let i=0;i<380;i++){
    const u=i<223?-12.021+25.063*rng():i<313?-8+16.65*rng():rng()*5.733+.465
    const v=i<223?5.48+11.65*rng():i<313?-5.24-9.66*rng():14.726+13.68*rng()
    const size=.089+rng()*.151
    for(let j=0;j<5;j++){
      const a=rng()*2*Math.PI,d=.56*Math.sqrt(rng())
      const x=u+Math.sin(a)*d,z=v+Math.cos(a)*d
      const h=sample(x,z)
      if(h===undefined)continue
      const e=(a:number,r:number,dy:number):XYZ=>{
        const run=r*size
        const u=x+Math.cos(a)*run,v=z+Math.sin(a)*run
        return s.at(u,(sample(u,v)??h)+size*dy,v)
      }
      const center=s.at(x,h+size*(.391+.321*rng()),z)
      const p=e(a,1.043,.092),q=e(a+2.218,.926,.066),r=e(a+4.423,.922,.13)
      const k=Math.floor(rng()*colors.length)
      s.g.tri(center,q,p,colors[k])
      s.g.tri(center,r,q,colors[(k+2)%colors.length])
      s.g.tri(center,p,r,colors[(k+1)%colors.length])
    }
  }
}
