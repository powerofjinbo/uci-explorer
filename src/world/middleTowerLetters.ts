import type {XYZ} from './mesh'
import type {TowerFace} from './middleTowerSkin'

// Plain signpainter strokes on a unit square, for a word set on its side.
// The shared alphabet only has upright Roman capitals.
type Point=[number,number]
const strokes:Record<string,Point[][]>={
  A:[[[0,0],[.5,1],[1,0]],[[.2,.34],[.8,.34]]],
  D:[[[0,0],[0,1],[.55,1],[.88,.84],[1,.5],[.88,.16],[.55,0],[0,0]]],
  E:[[[1,0],[0,0],[0,1],[1,1]],[[0,.52],[.8,.52]]],
  F:[[[0,0],[0,1],[1,1]],[[0,.5],[.8,.5]]],
  M:[[[0,0],[0,1],[.5,.3],[1,1],[1,0]]],
  O:[[[.5,0],[.14,.16],[0,.5],[.14,.84],[.5,1],[.86,.84],[1,.5],[.86,.16],[.5,0]]],
  R:[[[0,0],[0,1],[.66,1],[.95,.86],[.95,.64],[.66,.48],[0,.48]],[[.5,.48],[1,0]]],
  S:[[[.95,.84],[.7,1],[.28,1],[.04,.84],[.06,.62],[.3,.53],[.72,.47],[.96,.36],[.96,.15],[.7,0],[.28,0],[.02,.15]]],
  T:[[[0,1],[1,1]],[[.5,1],[.5,0]]],
}
// The word climbs from `y` to `top`, centred on q, with letters `h` tall.
export function towerWord(e:TowerFace,word:string,q:number,y:number,top:number,h:number,depth=.008,c='#f1f1ec'){
  const step=(top-y)/word.length,w=Math.min(step*.66,h*.8),r=h*.075
  const put=(x:number,z:number):Point=>[q-e.sign*(z-.5)*h,x]
  for(const [i,letter] of [...word].entries()){
    const x0=y+step*(i+.5)-w/2
    for(const path of strokes[letter]??[])for(let k=1;k<path.length;k++){
      const a=put(x0+path[k-1][0]*w,path[k-1][1]),b=put(x0+path[k][0]*w,path[k][1])
      const du=(b[0]-a[0])*e.sign,dy=b[1]-a[1],l=Math.hypot(du,dy)
      const nx=-dy/l*r*e.sign,ny=du/l*r,ex=du/l*r*.9*e.sign,ey=dy/l*r*.9
      const at=(p:Point,s:number,t:number,d:number):XYZ=>e.at(p[0]+nx*s+ex*t,p[1]+ny*s+ey*t,d)
      const o=[at(a,-1,-1,depth),at(b,-1,1,depth),at(b,1,1,depth),at(a,1,-1,depth)]
      const u=[at(a,-1,-1,0),at(b,-1,1,0),at(b,1,1,0),at(a,1,-1,0)]
      e.s.g.quad(o[1],o[2],o[3],o[0],c)
      for(let j=0;j<4;j++){
        const m=(j+1)%4
        e.s.g.quad(u[j],o[j],o[m],u[m],'#b9b9b3')
      }
    }
  }
}
