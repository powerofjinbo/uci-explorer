import {between,join,moved,type Garden,type Stake} from './athleticsGardenGrade'

// The two walks climbing east are independent. The northern walk rises
// continuously. The southern one gains 0.77 m in five short broad steps.
// Returns on each side of the low dividing wall differ by up to 0.53 m.
export const atPlaza=(v:number)=>between(join('plaza',6),join('plaza',7),(v-9.6)/7.4)
export const foot=37.34,top=39.76
const drift=(u:number)=>-.038*(u-foot)
export const rampEdge=(u:number):Stake=>[u,12.87+drift(u),-2.535+.082*(u-foot)]
const straight=(u:number,y:number):Stake[]=>{
  const p=rampEdge(u)
  return [p,moved(p,0,1.84,-.016),[u,14.99+drift(u),y],[u,17,y+.014]]
}
// A strip across both paved walks, from the tree bank down to the curb
// planting. At the far end of the turn both meet the cycle racks.
const bends:Stake[][]=[
  straight(foot,-2.554),straight(top,-1.784),straight(41.5,-1.702),straight(43.8,-1.588),
  straight(46.55,-1.427),
  [[47.93,12.34,-1.691],[48.14,14.24,-1.704],[48.25,14.57,-1.347],[48.37,16.95,-1.355]],
  [[48.92,11.9,-1.617],[49.63,13.7,-1.634],[49.78,14.04,-1.29],[50.68,16.27,-1.274]],
  [[49.72,11.21,-1.536],[51,12.61,-1.541],[51.29,12.88,-1.142],[52.61,14.11,-1.091]],
  [[50.45,10.08,-1.397],[52.04,10.97,-1.349],[52.31,11.11,-1.049],[53.67,11.89,-1.006]],
  [[51.41,8.04,-1.222],[52.99,8.79,-1.165],[53.24,8.91,-.958],[54.63,9.6,-.922]],
  [[52.35,5.89,-.978],[53.89,6.55,-.979],[54.11,6.65,-.874],[55.47,7.25,-.845]],
  [[53.25,3.74,-.767],[54.77,4.38,-.807],[54.97,4.46,-.81],[56.29,5.01,-.784]],
]
export const northLine=bends.map(row=>row[0]),southLine=bends.map(row=>row[3])
export const divider=bends.map(row=>row[2])
export const crossings=bends.slice(1,-1).flatMap(([a,b,c,d],i)=>i?[[a,b],[c,d]]:[[a,b]])
const n=5,rise=.154,first=37.49,last=39.63
export const stepXs=Array.from({length:n},(_,j)=>first+(last-first)*j/(n-1))
export const stepY=(i:number)=>-2.554+rise*i
const stake=(i:number,j:number)=>straight(stepXs[i],stepY(j))

export function eastWalks(g:Garden){
  const [a,b,c,d]=bends[0]
  const lead=[a,b,c,d].map(([,v])=>atPlaza(v))
  g.stitch('walk',lead,[a,b,c,d])
  g.panel('walk',c,d,stake(0,0)[3],stake(0,0)[2])
  // Give every riser a full vertical face and a closed cheek on both ends.
  for(let i=0;i<n;i++){
    const [,,p,q]=stake(i,i+1),[,,r,s]=i===n-1?bends[1]:stake(i+1,i+1)
    g.panel('stone',p,q,s,r)
    g.lip('curb',rise+.015,p,q)
    g.lip('curb',.64,p,r)
    g.lip('curb',.38,q,s)
  }
  for(let i=1;i<bends.length;i++){
    const [p,q,r,s]=bends[i-1],[a,b,c,d]=bends[i]
    g.panel('walk',p,q,b,a)
    if(i>1)g.panel('walk',r,s,d,c)
    // The concrete cap follows the high walk. Keep the wall vertical on
    // the ramp side rather than drawing an unwalkably steep sliver.
    const at=([x,z]:Stake,[,,y]:Stake):Stake=>[x,z,y+.061]
    g.panel('curb',at(q,r),at(b,c),at(c,c),at(r,r))
    g.lip('curb',.65,at(q,r),at(b,c))
    g.lip('curb',.095,at(r,r),at(c,c))
    if(i===1)g.lip('curb',.1,at(q,r),at(r,r))
    if(i===bends.length-1)g.lip('curb',.1,at(b,c),at(c,c))
  }
  g.lip('curb',.35,...bends[bends.length-1])
  g.lip('curb',.28,...northLine)
  g.lip('curb',.28,...southLine.slice(1))
}

export type RailLine={feet:Stake[],h:number,guard?:boolean}
const edge=(u:number,i:number,y:number)=>moved(straight(u,y)[i],0,i===2?.122:-.12)
const slope=(i:number)=>[
  edge(37.26,i,-2.554),edge(first-.036,i,-2.554),edge(last+.014,i,-1.784),edge(39.97,i,-1.778),
]
const ramp=(i:number)=>{
  const points=bends.map(([p,q])=>between(p,q,i===0?.071:.929))
  const j=points.length-1
  points[j]=between(points[j],points[j-1],.061)
  return points
}
export const gardenRails:RailLine[]=[
  {feet:slope(2),h:.814},{feet:slope(3),h:.814},
  {feet:ramp(0),h:.814},{feet:ramp(1),h:.814},
  {feet:divider.slice(1,-1).map(p=>moved(p,0,0,.061)),h:.957,guard:true},
]
