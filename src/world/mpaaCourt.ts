import {Section} from './construction'
import {courtPaving} from './highBayPaving'
import {ALUMINUM,LIGHT,SANDED,type Batch} from './mesh'
import {mpaaGrid} from './surveySites'
import {bendY,edge,pavement,guard,turn,wall,walkY} from './mpaaSite'
import {elbow,entrance,first,firstFront,last,lastFront,middle} from './mpaaPlan'

const stone='#c3b8a9',metal='#d0d3ce',cap='#ded7ca'

// The rail follows the curved edge in the campus framework photograph.
// Share the mitres between adjacent lengths of the exposed retaining wall.
function retainingWall(s:Section){
  const rims=wall.map(([x,z],i)=>{
    const [a,b]=wall[Math.max(0,i-1)],[u,v]=wall[Math.min(wall.length-1,i+1)]
    const len=Math.hypot(u-a,v-b)
    const crest=i<bendY.length-1?bendY[i]+.521:7.507+.012*(x+36)
    const at=(d:number,y:number)=>s.at(x-d*(v-b)/len,y,z+d*(u-a)/len)
    const base=(i<bendY.length?turn(x,z):walkY(x))-.415
    return {x,z,crest,at,base}
  })
  for(let i=1;i<rims.length;i++){
    const a=rims[i-1],b=rims[i]
    const box=(t:number,k:number,bottom:number|undefined,c:string)=>{
      const ya=bottom===undefined?a.base:a.crest+bottom,yb=bottom===undefined?b.base:b.crest+bottom
      const aa=a.crest+k,bb=b.crest+k
      s.g.quad(a.at(t,ya),b.at(t,yb),b.at(t,bb),a.at(t,aa),c,SANDED)
      s.g.quad(b.at(-t,yb),a.at(-t,ya),a.at(-t,aa),b.at(-t,bb),c,SANDED)
      s.g.quad(a.at(-t,aa),a.at(t,aa),b.at(t,bb),b.at(-t,bb),c,SANDED)
      if(i===1)s.g.quad(a.at(-t,ya),a.at(t,ya),a.at(t,aa),a.at(-t,aa),c,SANDED)
      if(i===rims.length-1)s.g.quad(b.at(t,yb),b.at(-t,yb),b.at(-t,bb),b.at(t,bb),c,SANDED)
    }
    box(.106,-.057,undefined,stone)
    box(.136,0,-.058,cap)
    for(const h of [.071,.474])
      s.g.rod(a.at(0,a.crest+h),b.at(0,b.crest+h),h>.1?.029:.021,metal,6)
    const n=Math.round(Math.hypot(b.x-a.x,b.z-a.z)/.152)
    for(let j=0;j<n;j++){
      const f=j/n
      const x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f,y=a.crest+(b.crest-a.crest)*f
      s.pipe([x,y+(j?.068:0),z],[x,y+.479,z],j?.012:.022,metal,4)
    }
  }
  const {x,z,crest}=rims[rims.length-1]
  s.pipe([x,crest,z],[x,crest+.483,z],.023,metal,4)
}

export function mpaaCourt(g:Batch){
  const s=new Section(g,mpaaGrid)
  const joint=courtPaving(s,pavement,(x,z)=>z>edge(x)&&x> -17)
  retainingWall(s)
  for(let i=1;i<guard.length;i++){
    const [u,v]=guard[i-1],[x,z]=guard[i]
    s.run(u,v,x,z,7.065,.108,.461,stone,SANDED)
    s.run(u,v,x,z,7.312,.14,.039,cap,SANDED)
    const steps=Math.ceil(Math.hypot(u-x,v-z)/1.43)
    for(let k=0;k<=steps;k++){
      if(k===0&&i>1)continue
      const a=u+(x-u)*k/steps,b=v+(z-v)*k/steps
      s.box(a,7.73,b,.057,.867,.057,metal,ALUMINUM)
    }
    for(const h of [7.47,7.703,7.94,8.163])s.pipe([u,h,v],[x,h,z],h>8?.03:.016,metal,6)
  }
  // Saw cuts in the approach continue into the broader entrance apron.
  for(const [a,b,v] of [[first,middle,firstFront],[middle,last,entrance],[last,elbow,lastFront]]){
    for(let i=1;i<6;i++){
      const u=a+(b-a)*i/6
      joint([u,Math.max(v+.02,a<middle?edge(u)-2.355:v+.02)],[u,edge(u)-.05],.013)
    }
  }
  for(const x of [-32,-30,-28,-26,-24,-22,-20,-18,-16,-14,-12,18,26])
    joint([x,edge(x)-2.296],[x,edge(x)-.038],.011)

  // Small dark square poles with downlights appear along the west turn.
  for(const [x,z,y] of [[-34.14,6.029,7.088],[-20.33,7.829,7.27]]){
    s.box(x,y+1.628,z,.092,3.359,.092,'#35383a',ALUMINUM)
    s.box(x,y+3.349,z,.164,.145,.462,'#35383a',ALUMINUM)
    s.box(x,y+3.266,z-.108,.138,.028,.18,'#f5e8c1',LIGHT)
  }
}
