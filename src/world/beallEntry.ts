import {annex,red} from './beallPlan'
import {between,bridgeEdge,central,cuts,edgeV,fall,plaza,rampEdge,sections,southRamp,tiles} from './beallGrade'
import type {Ground} from './studentGradeField'

export const rampStart=19.36,rampHead=3.315,rampCorner=-.965
export const rampY=(x:number,v:number)=>x<red.e?
  fall(-1.546,rampCorner,between(x,rampStart,red.e)):
  fall(-.531,rampCorner,between(v,rampHead,red.s))

// Both flights are splayed. A regression on 3DEP class 2 through the
// south flight gives dh/dv = -.443 and dh/du = -.139. Each individual
// tread is level across this plane, with the falls on the landings.
export const stairEnd=31.932
export const stairs=[
  {v:6.916,slope:-.305,step:.369,n:7,top:-.567,base:-1.669},
  {v:-.145,slope:.194,step:-.408,n:8,top:-.543,base:-1.715},
]
export const tread=(s:typeof stairs[number],x:number,i:number)=>s.v+s.slope*(x-30)+s.step*i
export const front=(x:number)=>tread(stairs[0],x,0)
export const rear=(x:number)=>tread(stairs[1],x,0)
const runout=(x:number)=>tread(stairs[0],x,6)
const service=(x:number)=>tread(stairs[1],x,7)
const pocket=30.62
const southU=[rampStart,21,24,red.e,27,rampEdge,30,stairEnd,33.4]
const toes=sections(southU,[9.56,10.72,southRamp,13.38,edgeV],[
  [-156,-156,-157,-159,-161,-166.9,-166.9,-166.9,-172],
  [-155,-156,-157,-158,-162,-166,-168,-169,-172],
  [-154.6,-156,-157,-159,-161,-164,-166,-171,-174],
  [-151,-157,-157,-160,-161,-163,-167,-171,-175],
  southU.map(x=>central(x,edgeV)*100),
])
const brink=sections([stairEnd,33.4,34.8,36.4,37.55,38.8,40.1,41.7],
  [red.n,-2.65,-1.2,.09,1.14,2.63,4,5.42,6.14,7.46,8.66,9.52,11.35,14],[
  [-176,-179,-190,-198,-206,-220,-232,-243],
  [-159,-169,-175,-190,-199,-206,-226,-236],
  [-108,-134,-155,-163,-178,-188,-198,-229],
  [-82,-126,-130,-156,-174,-170,-184,-219],
  [-68,-112,-122,-148,-164,-171,-177,-216],
  [-56,-76,-120,-150,-169,-189,-210,-222],
  [-54,-84,-133,-174,-195,-201,-205,-210],
  [-53,-116,-161,-191,-190,-196,-200,-206],
  [-54,-124,-174,-188,-180,-190,-199,-208],
  [-112,-132,-180,-183,-184,-190,-197,-203],
  [-160,-172,-178,-170,-174,-174,-179,-188],
  [-169,-172,-174,-173,-178,-174,-179,-185],
  [-171,-173,-176,-180,-181,-186,-192,-200],
  [-174,-175.9,-180,-182,-186,-186,-193,-201],
])
const loading=sections([annex.e,red.e,27.1,rampEdge,30,stairEnd],
  [annex.n,-5.13,red.n,-2.65,-1.2,.09],[
  [-144,-149,-156,-165,-174,-173],[-152,-154,-164,-169,-170,-179],
  [-156,-156,-164,-169,-172,-177],[-118,-118,-118,-141,-146,-159],
  [-59,-59,-53,-95,-102,-108],[-48,-48,-42,-51,-57,-82],
])
const threshold:Ground=(x,v)=>fall(red.floor-.015,-.531,between(x,red.e,rampEdge))-.014*Math.abs((v-1.49)/1.825)
export function beallEntrance(){
  const us=[rampEdge,30,pocket,stairEnd]
  for(const s of stairs){
    for(let i=1;i<s.n;i++){
      const h=fall(s.top,s.base,i/s.n)
      plaza.run(us,x=>tread(s,x,i-1),x=>tread(s,x,i),()=>h,'step')
    }
  }
  for(const [a,b] of [[rampEdge,pocket],[pocket,stairEnd]]){
    const xs=cuts(a,...us.filter(x=>x>a&&x<b),b)
    plaza.run(xs,rear,()=>1.81,(x,z)=>z===1.81?threshold(x,z):stairs[1].top,'stone')
    plaza.pad(xs,[1.81,rampHead,4.935],(x,z)=>z>rampHead?-.553:threshold(x,z),a===pocket?'earth':'stone',0)
    plaza.run(xs,()=>4.935,front,(_,z)=>z===4.935?-.553:stairs[0].top,'stone')
  }
  plaza.run([red.e,rampEdge],()=>red.n,rear,loading,'earth')
  plaza.run([red.e,rampEdge],rear,()=>.093,threshold,'stone')
  plaza.pad([red.e,rampEdge],[.093,1.81,rampHead],threshold,'stone',0)
  plaza.run(us,()=>-4.564,service,(_,z)=>z===-4.564?-1.733:stairs[1].base,'stall')
  plaza.pad([annex.e,red.e,27.1,rampEdge],[annex.n,-5.13,-4.564,red.n],loading,'stall',0)
  plaza.pad([rampEdge,30,pocket,stairEnd],[annex.n,-5.13,-4.564],loading,'stall',0)

  // The two connected ramp legs turn tightly around the red corner.
  // Their outer curbs are separate from the landing side of the steps.
  plaza.pad([red.e,rampEdge],[rampHead,red.s,southRamp],rampY,'stone',0)
  plaza.pad([rampStart,21,24,red.e],[red.s,southRamp],rampY,'stone',0)
  plaza.run(us,runout,()=>10.72,(x,z)=>z===10.72?toes(x,z):stairs[0].base,'walk')
  plaza.pad(us,[10.72,southRamp],toes,'walk',0)
  plaza.pad(cuts(...southU.filter(x=>x<33.4),pocket),[southRamp,13.38,14,edgeV],toes,'walk',0)
  plaza.pad([stairEnd,33.4],[14,edgeV],(x,z)=>x===33.4?bridgeEdge(z):toes(x,z),'walk',0)

  const xs=[stairEnd,33.4,34.8,35.63,36.4,37.55,38.8,40.1,41.7]
  const heights=[annex.n,red.n,service(stairEnd),-1.2,rear(stairEnd),1.14,2.63,4,5.42,front(stairEnd),7.46,runout(stairEnd),9.52,11.35,14]
  // Shrubs flow down the bank either side of a short east spur. The
  // diagonal landing edge and the stairs each retain their own footing.
  const bank:Ground=(x,z)=>{
    if(z<=red.n)return brink(x,z)+.017*(red.n-z)
    if(x>stairEnd)return brink(x,z)
    if(z>runout(x))return toes(x,z)
    return z===runout(x)?stairs[0].base:z===front(x)?stairs[0].top:brink(x,z)
  }
  tiles(xs,heights,bank,(x,z)=>z<red.n?(x>33.4&&x<40.1&&z<-4?'earth':x<40.1?'stall':'walk'):
    z>9.52||x>40.1||x>35.63&&z>=4&&z<5.42?'walk':'earth')
}
