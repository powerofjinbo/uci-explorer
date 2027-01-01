import {bookstoreSurface,laneEdge,farEdge} from './studentLaneGrade'
import {roadLine} from './studentPereiraEast'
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
export {stencil as roadStencil}

export function streetPaint(g:Batch,at:(x:number,z:number,y?:number)=>XYZ){
  function stroke(a:XY,b:XY,width=.135,paint=chalk){
    const [x,z]=a,[u,v]=b,L=Math.hypot(u-x,v-z)
    if(L<.0001)return
    const dx=(v-z)*width*.5/L,dz=(x-u)*width*.5/L
    const count=Math.ceil(L/.945)
    // Recess the blue ground and the scored joints beneath the white
    // symbol and stop line, even at grazing angles across the pavement.
    const level=paint==='#264e75'?.011:width<.027?.007:.022
    let p=at(x+dx,z+dz,level),q=at(x-dx,z-dz,level)
    for(let i=1;i<=count;i++){
      const cx=x+(u-x)*i/count,cz=z+(v-z)*i/count
      const r=at(cx-dx,cz-dz,level),s=at(cx+dx,cz+dz,level)
      g.quad(p,q,r,s,paint)
      p=s;q=r
    }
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
  function direction(a:(u:number,v:number)=>XY,turn:number){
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
  return {stroke,local,word,direction}
}

export function pereiraPaint(world:Campus,g:Batch){
  const at=(x:number,z:number,y=.022):XYZ=>{
    const [u,v]=plan(grid,x,z)
    return [u,(bookstoreSurface(x,z)??world.surface(u,v))+y,v]
  }
  const {stroke,local,word,direction}=streetPaint(g,at)
  function run(a:number,b:number,l:number,w=.136,paint=chalk){
    stroke([a,center(a)+l*lane],[b,center(b)+l*lane],w,paint)
  }
  function arrow(x:number,k:number,turn:number){
    const side=k>0?-1:1
    const a=local(x,center(x)+k*lane,(side===1?0:Math.PI)-.0613)
    direction(a,turn)
  }
  function bike(x:number,k:number,q=local(x,center(x)+k*lane,k>0?Math.PI-.061:-.061)){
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
  // Paint only the surviving lines. Two short joints continue under
  // the stop bar and the vertical vehicle gate near Aldrich Hall.
  const joint='#827363'
  for(let z=-31.427;z<39;z+=3.065){
    const a=laneEdge(z),b=farEdge(z)
    stroke([a+.024,z],[b-.025,z],.018,joint)
  }
  for(let i=0;i<24;i++){
    const z=-37.331+i*3.065
    stroke([77.126,z],[77.126,z+3.05],.022,joint)
  }
  word(local(78.951,-33.887,.015),'STOP',2.207,2.415)
  stroke([76.776,-37.296],[80.906,-37.227],.271)
  stroke([76.766,-31.468],[80.876,-31.412],.129)
  bike(67.813,.5,local(67.813,-45.758,Math.PI+.037))
  for(let x=-7.484;x<61.7;x+=1.57){
    const u=Math.min(61.705,x+1.59)
    stroke([x,roadLine(x,.499)],[u,roadLine(u,.499)],.109,'#bc9147')
  }
  for(let j=0;j<23;j++){
    const p=(a:number):XY=>[-26.604+3.464*Math.cos(a),-57.547+3.464*Math.sin(a)]
    stroke(p(Math.PI*(.33+j*.054)),p(Math.PI*(.384+j*.054)),.332,faint)
  }
  // Perpendicular stalls, including the wheelchair access aisle.
  for(const z of [-30.037,-27.22,-24.676,-22.164,-19.611,-17.12,-14.538,-12.01,
    -9.472,-5.694,-3.138,1.034,11.209,13.944,16.45,18.996,21.711]){
    stroke([81.122,z],[85.338,z],.076,faint)
  }
  for(const z of [-7.587,-1.142]){
    const f=local(81.081,z,Math.PI*.5)
    for(const a of [-.548,.548]){
      stroke(f(-.554,a),f(.554,a),.071)
      stroke(f(a,-.554),f(a,.554),.071)
    }
    for(let j=-4;j<=4;j++)stroke(f(-.509,j*.11),f(.509,j*.11),.113,'#264e75')
    for(let j=0;j<10;j++){
      const w=(a:number)=>f(-.111+.227*Math.cos(a),.149+.22*Math.sin(a))
      stroke(w(.667+j*.428),w(1.104+j*.428),.062)
    }
    stroke(f(-.098,-.229),f(-.034,.06),.079)
    stroke(f(-.045,.041),f(.21,.041),.071)
    stroke(f(.21,.041),f(.34,.231),.077)
    stroke(f(-.137,-.337),f(-.135,-.295),.143)
  }
  stroke([80.257,-5.758],[80.257,-3.127],.092)
  for(let i=0;i<5;i++){
    const a=80.374+i*.918,b=Math.min(85.316,a+2.457)
    stroke([a,-5.698],[b,-5.704+(b-a)*1.009],.083,faint)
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
