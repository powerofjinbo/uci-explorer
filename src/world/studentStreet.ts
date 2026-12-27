import type {Campus} from './campus'
import type {Batch,XYZ} from './mesh'
import {type XY,plan,studentMainGrid as grid} from './surveySites'

const chalk='#ddd9c8',faint='#c7bfac',gold='#dda846'
const center=(x:number)=>-61.418-(x+60)*.06135
const lane=3.323

// Stroke outlines of the small, elongated roadway stencils, in local
// coordinates. Each line conforms to the crown of the road.
const stencil:Record<string,number[][]>={
  O:[[.8,0,2.9,0,3.5,.87,3.5,5.1,2.9,6,.8,6,0,5.1,0,.9,.8,0]],
  N:[[0,6,0,0,3.6,6,3.6,0]],L:[[0,0,0,6,3.5,6]],
  Y:[[0,0,1.8,2.8,3.6,0],[1.8,2.8,1.8,6]],
  S:[[3.5,1,2.9,0,.7,0,0,.9,0,2,3.5,4,3.5,5,2.9,6,.7,6,0,5.1]],
  T:[[0,0,3.6,0],[1.8,0,1.8,6]],P:[[0,6,0,0,2.9,0,3.5,.9,3.5,2.2,2.9,3,0,3]],
  K:[[0,0,0,6],[3.6,0,0,3.7],[1.5,2,3.6,6]],E:[[3.5,0,0,0,0,6,3.5,6],[0,3,3,3]],
  C:[[3.5,1,2.8,0,.7,0,0,.8,0,5.2,.7,6,2.8,6,3.5,5]],
  A:[[0,6,1.8,0,3.6,6],[.65,4,2.96,4]],
  R:[[0,6,0,0,2.9,0,3.5,.9,3.5,2,2.8,3,0,3],[1.8,3,3.5,6]],
}
export function pereiraPaint(world:Campus,g:Batch){
  const at=(x:number,z:number,y=.022):XYZ=>{
    const [u,v]=plan(grid,x,z)
    return [u,world.surface(u,v)+y,v]
  }
  function stroke(a:XY,b:XY,width=.135,paint=chalk){
    const [x,z]=a,[u,v]=b,L=Math.hypot(u-x,v-z)
    if(L<.0001)return
    const dx=(v-z)*width*.5/L,dz=(x-u)*width*.5/L
    const count=Math.ceil(L/.945)
    let p=at(x+dx,z+dz),q=at(x-dx,z-dz)
    for(let i=1;i<=count;i++){
      const cx=x+(u-x)*i/count,cz=z+(v-z)*i/count
      const r=at(cx-dx,cz-dz),s=at(cx+dx,cz+dz)
      g.quad(p,q,r,s,paint)
      p=s;q=r
    }
  }
  function run(a:number,b:number,l:number,w=.136,paint=chalk){
    stroke([a,center(a)+l*lane],[b,center(b)+l*lane],w,paint)
  }
  const local=(x:number,z:number,theta:number)=>{
    const c=Math.cos(theta),s=Math.sin(theta)
    return (a:number,b:number):XY=>[x+c*a-s*b,z+c*b+s*a]
  }
  function word(atPoint:(u:number,v:number)=>XY,letters:string,w:number,h:number){
    const unit=w/(letters.length*5-1.4)
    for(const [i,char] of Array.from(letters).entries()){
      const letter=(x:number,y:number)=>atPoint((i*5+x)*unit-w*.5,h*(y/6-.5))
      for(const path of stencil[char]){
        for(let j=2;j<path.length;j+=2)
          stroke(letter(path[j-2],path[j-1]),letter(path[j],path[j+1]),.099,faint)
      }
    }
  }
  function arrow(x:number,k:number,turn:number){
    const side=k>0?-1:1
    const a=local(x,center(x)+k*lane,(side===1?0:Math.PI)-.0613)
    const tip=(x:number,z:number,dir:number)=>{
      const ends=[[x+.341*Math.cos(dir),z+.341*Math.sin(dir)],
                  [x-.893*Math.cos(dir)+.604*Math.sin(dir),z-.893*Math.sin(dir)-.604*Math.cos(dir)],
                  [x-.893*Math.cos(dir)-.604*Math.sin(dir),z-.893*Math.sin(dir)+.604*Math.cos(dir)]]
      const [l,m,n]=ends.map(([q,h])=>at(...a(q,h)))
      g.tri(l,m,n,chalk)
    }
    if(!turn){
      stroke(a(-1.976,0),a(.932,0),.33)
      tip(1.656,0,0)
      return
    }
    stroke(a(-1.961,-.436*turn),a(.023,-.436*turn),.302)
    let p=a(.023,-.436*turn)
    for(let i=1;i<=8;i++){
      const f=Math.PI*.5*i/8
      const q=a(.023+.656*Math.sin(f),turn*(.22-.656*Math.cos(f)))
      stroke(p,q,.316)
      p=q
    }
    tip(.679,.913*turn,turn*Math.PI/2)
  }
  function bike(x:number,k:number){
    const q=local(x,center(x)+k*lane,k>0?Math.PI-.061:-.061)
    for(const c of [-.731,.739]){
      for(let j=0;j<16;j++){
        const p=(i:number)=>q(c+.493*Math.cos(i*Math.PI/8),.314*Math.sin(i*Math.PI/8))
        stroke(p(j),p(j+1),.083,faint)
      }
    }
    for(const [a,b,c,d] of [[-.74,0,-.267,-.544],[-.74,0,-.067,.223],[-.268,-.541,-.067,.223],
        [-.267,-.533,.416,-.533],[.416,-.533,-.067,.223],[.739,0,.267,-.729],
        [.267,-.719,.661,-.719],[-.479,-.638,-.177,-.638]])
      stroke(q(a,b),q(c,d),.091)
  }
  // Three westbound lanes and two eastbound lanes. The centre strip
  // stops before the parking entrance and opens into a turning bay.
  run(-106.642,-53.772,-.047,.132,gold)
  run(-106.602,-53.778,.037,.103,gold)
  for(let x=-106.17;x< -54.36;x+=.926){
    const p=at(x,center(x),.014)
    g.cylinder(...p,.057,.042,'#71572b',7)
    g.cylinder(p[0],p[1]+.041,p[2],.023,.546,'#dfaa35',6,.018)
    g.cylinder(p[0],p[1]+.507,p[2],.025,.079,'#eee5c4',6)
  }
  for(const k of [-1,1,2]){
    run(-106,-96.6,k)
    for(let x=-94.417;x< -69.76;x+=7.24)run(x,x+2.268,k)
    run(-69.763,-50.943,k)
  }
  stroke([-51.652,-69.069],[-50.397,-55.414],.288)
  stroke([-50.397,-55.414],[-34.118,-56.306],.121)
  for(const x of [-102.75,-58.196])for(const k of [.5,1.5,2.5])
    arrow(x,k,k<2?-1:0)
  arrow(-104.296,-.5,0)
  arrow(-104.296,-1.5,-1)
  arrow(-57.877,-.5,0)
  arrow(-57.877,-1.5,-1)
  bike(-79.321,2.514)
  bike(-79.321,-.497)
  bike(-79.321,-1.517)
  for(const k of [.5,1.5,2.5])word(local(-60.839,center(-60.839)+k*lane,-Math.PI/2-.061),'ONLY',1.813,2.117)
  word(local(-54.144,-66.845,Math.PI/2-.061),'ONLY',1.844,2.176)
  word(local(-36.274,-54.396,Math.PI/2-.063),'STOP',2.101,2.07)
  word(local(-34.117,-62.415,Math.PI/2+.156),'KEEP',2.331,2.154)
  word(local(-37.982,-62.876,Math.PI/2+.156),'CLEAR',2.884,2.117)
  word(local(-48.226,-58.953,-Math.PI/2-.046),'KEEP',2.287,2.092)
  for(const z of [-59.181,-56.666]){
    const a:XY=[-42.053,z],b:XY=[-33.693,z+.259]
    stroke(a,b,.117,gold)
    for(let i=0;i<18;i++)stroke([a[0]+i*.473,z+i*.014],[a[0]+i*.473+.171,z+i*.014],.137,'#403d32')
  }
  for(let x=-41.98;x< -33.863;x+=1.037)
    stroke([x,-56.605+(x+42)*.033],[x-1.11,-59.214+(x+42)*.032],.063,faint)
}
