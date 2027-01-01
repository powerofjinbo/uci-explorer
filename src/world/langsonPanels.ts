import { Section } from './construction'
import { EXPOSED, GLASS, PRECAST, SMOKED_GLASS, type XYZ } from './mesh'
import { langson } from './libraryPlan'

const {pitch,top,soffit}=langson
const edge='#f5efe5',cast='#e7dfd3',stone='#907e6c'
const vents=[7,12,23,28]

// One exposed-pebble panel, with a continuous opening through the web.
// All five contours share the end-arc samples, including the joints with
// the flat portion. The strip at the back is genuinely narrower than
// the bright lip, so the recess occludes the glass at grazing angles.
function slot(s:Section,film:Section|undefined,x:number,z:number,near:boolean){
  const {at,g}=s,n=near?6:2,half=pitch/2-.066,y0=10.163,y1=16.604
  const ring=(r:number,d:number,outer=false)=>{
    const points:XYZ[]=[]
    for(const sign of [1,-1]){
      for(let i=0;i<=n;i++){
        const t=Math.PI*i/n
        const y=outer?(sign>0?top-.168:soffit-.006):(sign>0?y1:y0)+sign*r*Math.sin(t)
        points.push(at(x+sign*r*Math.cos(t),y,z+d))
      }
    }
    return points
  }
  const outside=ring(half,0,true)
  const join=ring(.302,0),lip=ring(.283,.117),mouth=ring(.201,.13),throat=ring(.18,-.116)
  for(let i=0;i<outside.length;i++){
    const j=(i+1)%outside.length
    g.quad(outside[i],outside[j],join[j],join[i],stone,EXPOSED)
    if(near){
      g.quad(join[i],join[j],lip[j],lip[i],cast)
      g.quad(lip[i],lip[j],mouth[j],mouth[i],edge)
      g.quad(mouth[i],mouth[j],throat[j],throat[i],'#9e8b76')
    }else g.quad(join[i],join[j],throat[j],throat[i],cast)
  }
  const pane=film??s
  pane.face(x-.19,x+.19,y0-.186,y1+.186,z-.118,film?'#566577':'#333b40',film?SMOKED_GLASS:GLASS,1,3)
  if(!near)return
  s.face(x-.33,x+.33,y0-.204,y1+.204,z-.36,'#252725')
  for(const h of [11.806,14.327]){
    // The ends and rear are buried in the slot. Keep the three visible
    // surfaces of the bronze transom across each of the narrow lights.
    const l=x-.1875,r=x+.1875
    s.face(l,r,h-.034,h+.034,z-.1145,'#514c44')
    s.lid(l,r,z-.252,z-.1145,h+.034,'#766957')
    s.lid(r,l,z-.252,z-.1145,h-.034,'#514c44')
    s.face(x-.176,x+.176,h-.019,h+.016,z-.113,'#7f705e')
  }
}

function rib(s:Section,x:number,z:number,near:boolean){
  // The paired arrises share a recessed spine. The two ends bend out at
  // different radii to meet the gallery head and the upper roof band.
  const {at,g}=s,n=near?5:2
  const rows:number[][]=[]
  for(let i=0;i<=n;i++){
    const t=Math.PI*.5*i/n,A=1-Math.sin(t)
    rows.push([soffit+1.084*(1-Math.cos(t)),.241+.247*A,z+.02+1.172*A])
  }
  for(let i=0;i<=n;i++){
    const t=Math.PI*.5*i/n,A=1-Math.cos(t)
    rows.push([top-.834+.686*Math.sin(t),.241+.069*A,z+.02+.573*A])
  }
  const profile=([y,w,v]:number[])=>{
    const l=x-w/2,r=x+w/2
    return [at(l,y,z-.32),at(l,y,v),at(l+.07,y,v),at(l+.078,y,v-.043),
      at(r-.078,y,v-.043),at(r-.07,y,v),at(r,y,v),at(r,y,z-.32)]
  }
  let a=profile(rows[0])
  for(let i=1;i<rows.length;i++){
    const b=profile(rows[i])
    for(let j=0;j<7;j++){
      const k=!near&&j===1?6:j+1
      g.quad(a[j],a[k],b[k],b[j],j===3?'#d1c4ae':j===2||j===4?'#b3a592':edge)
      j=k-1
    }
    a=b
  }
}

export function langsonPanels(s:Section,film:Section|undefined,side:number,depth:number,
  count:number,near:boolean){
  const half=pitch*count/2,z=depth-.257
  // The service side is deliberately different. Only four full-width
  // window stacks break its smooth precast panels.
  for(let i=0;i<=count;i++){
    const x=i*pitch-half
    rib(s,x,depth,near)
    if(i===count)continue
    if(side===0){
      if(vents.includes(i)){
        const glass=film??s
        glass.face(x+.067,x+pitch-.067,soffit,top-.165,z-.03,'#51646b',film?SMOKED_GLASS:GLASS,1,3)
        for(const k of [0,1,2,3]){
          const h=soffit+.164+(top-soffit-.422)*k/3
          s.box(x+pitch/2,h,z+.051,pitch-.186,.167,.379,cast)
        }
        if(near)s.face(x,x+pitch,soffit,top-.164,z-.445,'#393a35')
      }else s.face(x+.07,x+pitch-.07,soffit,top-.166,z,'#d4c7b7',PRECAST)
    }else slot(s,film,x+pitch/2,z,near)
  }
}
