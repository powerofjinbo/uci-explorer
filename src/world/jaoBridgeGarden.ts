import {random,type Campus} from './campus'
import type {Section} from './construction'
import {jaoEdge,mouth,pathAxis,pathHalf,span} from './jaoBridgePlan'
import {upper,lower} from './jaoBridgeSite'

// The exposed slope is covered with low trailing plants, thinning at the
// pale concrete rim. Keep the lane, hard shoulder and dark soffit clear.
export function trailingPlants(s:Section,world:Campus){
  const rng=random(84392)
  const dark=['#3e502f','#4d6132','#4f6231','#5d7040','#586540','#426030']
  const light=['#516c2b','#667c2d','#728f35','#667a2f','#829c3a','#4b6031']
  function sample(u:number,v:number){
    const side=Math.sign(v)
    if(side*(v-jaoEdge(u,side))<.573)return
    if(Math.abs(u)<span+.17&&Math.abs(v)>Math.abs(mouth(u,side))-.87){
      if(Math.abs(v)<Math.abs(mouth(u,side))+.31)return
      const gap=u-pathAxis(v)
      if(Math.abs(gap)<pathHalf(v)+(gap>0?.136:1.336))return
      if(side<0||v>43.6)return
      if(v<=31)return lower.level(u,v)
      const [x,,z]=s.at(u,0,v)
      return world.ground(x,z)+.017
    }
    const y=upper.level(u,v)
    if(y!==undefined)return y
    const [x,,z]=s.at(u,0,v)
    return world.ground(x,z)
  }
  for(let i=0;i<860;i++){
    const v=i<350?5.48+11.65*rng():i<421?-5.24-9.66*rng():15.236+28.1*rng()
    const side=rng()<.68?1:-1
    const offset=side*(pathHalf(v)+(side>0?.14:1.33)+rng()**2*3.18)
    const u=i<350?-12.021+25.063*rng():i<421?-8+16.65*rng():pathAxis(v)+offset
    const colors=v>15&&u>0?light:dark
    for(let j=0;j<3;j++){
      const a=rng()*2*Math.PI,d=.401*Math.sqrt(rng())
      const x=u+Math.sin(a)*d,z=v+Math.cos(a)*d
      const h=sample(x,z)
      if(h===undefined)continue
      const base=s.at(x,h-.012,z)
      const length=.061+.06*rng()
      for(let k=0;k<4;k++){
        const angle=a+1.573*k+.63*rng()
        const dx=Math.cos(angle),dz=Math.sin(angle)
        const rise=length*(.43+.44*rng()),reach=length*(.72+.31*rng())
        const leaf=(l:number,w:number,y:number)=>{
          const u=x+dx*l-dz*w,v=z+dz*l+dx*w
          return s.at(u,(sample(u,v)??h)+y,v)
        }
        const tip=leaf(reach,0,rise*.69)
        const left=leaf(reach*.536,.026,rise)
        const right=leaf(reach*.552,-.021,rise*.844)
        s.g.quad(base,left,tip,right,colors[Math.floor(rng()*colors.length)],0,1,1,.925)
      }
    }
  }
}
