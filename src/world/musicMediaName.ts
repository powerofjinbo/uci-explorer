import type {Section} from './construction'
import {ALUMINUM} from './mesh'

// Slim channel letters on a steel angle over each of Smith Hall's
// doors. Stroke centre lines are in hundredths of the capital height.
const characters:Record<string,number[][]>={
  W:[[0,100,22,0,46,76,70,0,92,100]],
  I:[[0,0,0,100]],
  N:[[0,0,0,100,68,0,68,100]],
  F:[[0,0,0,100,56,100],[0,53,44,53]],
  R:[[0,0,0,100,37,100,52,96,61,85,61,66,54,54,36,49,0,49],[29,49,64,0]],
  E:[[56,0,0,0,0,100,56,100],[0,52,49,52]],
  D:[[0,0,0,100,31,100,49,95,61,83,67,63,67,36,61,17,49,5,31,0,0,0]],
  S:[[60,86,50,96,34,100,16,97,5,88,4,72,10,61,26,53,44,47,
      57,38,62,26,60,14,49,4,32,0,13,4,0,16]],
  M:[[0,0,0,100,40,33,80,100,80,0]],
  T:[[0,100,68,100],[34,100,34,0]],
  H:[[0,0,0,100],[66,0,66,100],[0,51,66,51]],
  A:[[0,0,35,100,70,0],[10,33,59,33]],
  L:[[0,100,0,0,57,0]],
}
const letters=Array.from('WINIFRED SMITH HALL',ch=>{
  const paths=characters[ch]??[]
  const w=paths.length?Math.max(...paths.flat().filter((_,i)=>!(i%2))):47
  return {paths,w}
})
const tracking=48
const total=letters.reduce((a,b)=>a+b.w+tracking,0)-tracking
export function smithName(t:Section){
  const length=4.159,scale=length/total,r=.0087
  let u=-length/2
  for(const {paths,w} of letters){
    for(const stroke of paths)for(let j=2;j<stroke.length;j+=2){
      const x=u+scale*stroke[j-2],y=2.021+.00181*stroke[j-1]
      const a=u+scale*stroke[j],h=2.021+.00181*stroke[j+1]
      const l=Math.hypot(a-x,h-y),dx=(a-x)/l,dz=(h-y)/l
      const point=(end:number,side:number,v:number)=>{
        const k=end?l+.004:-.004
        return t.at(x+dx*k-dz*side*r,y+dz*k+dx*side*r,v)
      }
      const p=(v:number)=>[point(0,-1,v),point(1,-1,v),point(1,1,v),point(0,1,v)]
      const f=p(1.798),b=p(1.772)
      t.g.quad(f[0],f[1],f[2],f[3],'#b3b5b1',ALUMINUM)
      t.g.quad(b[3],b[2],b[1],b[0],'#716f6a',ALUMINUM)
      for(let k=0;k<4;k++){
        const m=(k+1)%4
        t.g.quad(b[k],b[m],f[m],f[k],'#525754',ALUMINUM)
      }
    }
    u+=scale*(w+tracking)
  }
}
