import type {Section} from './construction'
import {ALUMINUM,DICHROIC,type Batch} from './mesh'
import {eave,hub,polar,rim,storefront} from './naturalPlan'
import {run} from './naturalFacade'
import {upperNorth} from './naturalWings'
import {sector} from './naturalTwoFlights'
import {glassPanel} from './naturalTwoGlass'
import {downlight} from './naturalTwoLobby'

// The two aerials resolve the long radial members at 8.9° intervals.
// The wider sweep above the stair has a circular seam at radius 13.1 m.
export const canopyTop=33.95,canopyStep=-36.53,canopyWest=20.6,stripWest=2.284
export const stripFront=(u:number)=>-19.5+.14921*(u-stripWest)
const rimEnd=Math.acos((canopyWest-hub[0])/rim)*-180/Math.PI
export const stationAngles=[8.6,-1.87,-10.73,-19.59,-28.45,canopyStep,-46.04,-54.90,-63.76,-72.62,-81.48,rimEnd]
const copper='#49342d',patina='#695146',cap='#93847a',glass='#a5c5cd'
const lo=canopyTop-.213,light=canopyTop-.023,beam=canopyTop-.53,foot=canopyTop-.858
const start=storefront+.106

function fan(s:Section,detail:boolean,film?:Batch) {
  const point=(r:number,a:number)=>{
    const [u,v]=polar(r,a)
    return s.at(u,light,v)
  }
  for(let i=0;i<stationAngles.length-1;i++){
    const a=stationAngles[i],b=stationAngles[i+1],deep=a<=canopyStep
    const edge=deep?rim:eave,flange=edge-.471,breakAt=deep?13.096:flange
    const ring=(inner:number,outer:number)=>glassPanel(s,film,point(inner,a),point(inner,b),
      point(outer===flange?outer+.087:outer,b),point(outer===flange?outer+.087:outer,a),glass,DICHROIC,ALUMINUM)
    ring(start,breakAt)
    if(deep)ring(breakAt,flange)
    // A stepped copper fascia is continuous through the change in radius.
    sector(s,flange,edge,a,b,lo,canopyTop,copper,ALUMINUM,2,cap)
    sector(s,edge-.614,edge-.199,a,b,foot,lo,copper,ALUMINUM,2)
    if(!detail)continue
    const t=s.turn(...hub,b*Math.PI/180),outer=edge-.437
    const middle=(outer+start)/2,width=outer-start
    t.box(middle,beam,0,width,.592,.185,copper,ALUMINUM)
    t.box(middle,lo+.044,0,width,.247,.112,patina,ALUMINUM)
    t.box(middle,canopyTop+.007,0,width,.036,.139,'#a3a49b',ALUMINUM)
    t.box(middle,foot+.033,0,width,.059,.223,'#574238',ALUMINUM)
    if(deep){
      sector(s,breakAt-.1,breakAt+.1,b,a,foot+.04,lo+.074,copper,ALUMINUM,2)
      sector(s,breakAt-.055,breakAt+.055,b,a,lo+.074,canopyTop+.008,'#918479',ALUMINUM,2)
    }
    const d=deep?10.93:10.52
    sector(s,d-.061,d+.061,b,a,beam-.069,lo+.036,copper,ALUMINUM,2)
    if(i%2===0){
      const [x,z]=polar(9.386,b)
      downlight(s,x,z,foot-.027,.091)
    }
  }
  // Close the end face where the crown projects out over the balcony.
  const joint=s.turn(...hub,canopyStep*Math.PI/180)
  joint.box((eave+rim)/2-.1,(lo+canopyTop)/2,.02,rim-eave+.2,canopyTop-lo,.42,copper,ALUMINUM)
  joint.box((eave+rim)/2-.3,(foot+lo)/2,-.12,rim-eave-.4,lo-foot,.3,copper,ALUMINUM)
}

function gallery(s:Section,detail:boolean,film?:Batch) {
  const f=stripFront,n=15,a=stripWest,p=s.at
  const slope=Math.tan(rimEnd*Math.PI/180)
  const end=hub[0]+(upperNorth-hub[1])/slope
  const b=(hub[0]*slope+f(0)-hub[1])/(slope-.14921)
  for(let i=0;i<n;i++){
    const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n
    glassPanel(s,film,p(u,light,f(u)),p(u,light,upperNorth),p(i===n-1?end:v,light,upperNorth),p(v,light,f(v)),
      glass,DICHROIC,ALUMINUM)
    if(!detail)continue
    const mid=(f(u)+upperNorth)/2,depth=upperNorth-f(u)
    s.box(u,beam+.027,mid,.148,.606,depth,copper,ALUMINUM)
    s.box(u,lo+.081,mid,.098,.207,depth,patina,ALUMINUM)
    s.box(u,canopyTop+.004,mid,.108,.031,depth,'#a3a49b',ALUMINUM)
    if(i%3===2)downlight(s,u,upperNorth-.774,foot+.005,.093)
  }
  run(s,[b,f(b)],[a,f(a)],(t,d)=>{
    t.box(d/2,(lo+canopyTop)/2,-.2,d,canopyTop-lo,.42,copper,ALUMINUM)
    t.lid(0,d,-.41,.012,canopyTop+.016,cap,ALUMINUM)
    t.box(d/2,(foot+lo)/2,-.42,d,lo-foot,.3,copper,ALUMINUM)
  })
  s.box(a+.19,canopyTop-.1,(f(a)+upperNorth)/2,.398,.24,upperNorth-f(a),copper,ALUMINUM)
  // The tapered gallery terminates on the last rafter of the fan.
  run(s,polar(rim,rimEnd),[b,f(b)],(t,d)=>{
    t.box(d/2,canopyTop-.42,0,d+.047,.849,.298,copper,ALUMINUM)
    t.box(d/2,canopyTop-.105,0,d+.083,.224,.421,cap,ALUMINUM)
  })
}

export function canopy(s:Section,detail:boolean,film?:Batch) {
  fan(s,detail,film)
  gallery(s,detail,film)
}
