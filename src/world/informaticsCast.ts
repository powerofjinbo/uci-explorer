import type {Section} from './construction'
import {ALUMINUM,GLASS,RIBS,SANDED} from './mesh'
import {bay,corner,court,outside,palette,shell,windowTiers} from './informaticsPlan'

const {foot,cap,soffit,fin}=shell
const {limestone,cream,sand,bronze}=palette

// The opening is cut out of the rear panel. A narrow bronze frame
// separates the glazing from the four reveals, well behind the blade tips.
function openings(s:Section,n:number,pitch:number,plane:number,head:number,sill:number){
  const {g,at:p}=s
  const half=.499,clear=half-.043,glass=plane-.051
  const rear=glass+.012,rim=sill+.038
  for(let j=-n;j<n;j++){
    const x=(j+.5)*pitch
    for(const k of [-1,1]){
      const l=x+k*half,r=x+k*pitch/2
      s.face(Math.min(l,r),Math.max(l,r),sill,head,plane,cream,SANDED)
      const v=k<0?rear:plane,d=k<0?plane:rear
      g.quad(p(l,sill,d),p(l,sill,v),p(l,head,v),p(l,head,d),sand,SANDED)
      s.face(x+(k<0?-half:clear),x+(k<0?-clear:half),sill,head,rear,bronze,ALUMINUM)
    }
    s.lid(x-half,x+half,rear,plane,sill,palette.shadow,ALUMINUM)
    s.face(x-clear,x+clear,sill,rim,rear,bronze,ALUMINUM)
    s.face(x-clear,x+clear,head-.05,head,rear,bronze,ALUMINUM)
    // The upper rooms read almost black in full sun, with some blinds
    // resting below the head. Keep the panes individual for reflected light.
    const tone=(j+17*n+(sill>15?3:0))%7
    s.face(x-half,x+half,sill,head,glass,
      tone===1?'#373c40':tone===4?'#333a41':'#252b31',GLASS)
    if(tone===3||tone===5){
      const amount=tone===3?.381:.187
      s.face(x-clear,x+clear,head-amount,head-.051,glass+.005,'#535757',GLASS)
      s.face(x-clear,x+clear,head-amount-.013,head-amount,glass+.009,'#48443e')
    }
  }
}

function blades(s:Section,n:number,pitch:number,front:number,w:number,inner:boolean,detail:boolean){
  const {at:p,g}=s
  const back=front-shell.return
  const endDepth=front===outside.v?corner.v:corner.u
  if(!detail){
    s.face(-w,w,foot,cap,front,limestone,RIBS,2*n,2)
    // Close the returns between the two orthogonal curtain planes.
    if(!inner)for(const k of [-1,1]){
      const a=k<0?endDepth:front,b=k<0?front:endDepth
      g.quad(p(k*w,foot,a),p(k*w,foot,b),p(k*w,cap,b),p(k*w,cap,a),cream,SANDED)
    }
    return
  }
  // Two raking sunshades emerge from the solid aprons above each row.
  // Their undersides, short flat noses and upper falls are distinct.
  let h=foot
  for(const tier of windowTiers){
    const r=tier.head,t=r+.074,l=front-.005
    s.face(-w,w,h,tier.sill,back,cream,SANDED)
    openings(s,n,pitch,back,tier.head,tier.sill)
    g.quad(p(-w,r,back-.099),p(w,r,back-.099),p(w,r,l),p(-w,r,l),palette.sand,SANDED)
    s.face(-w,w,r,t,l,limestone,SANDED)
    g.quad(p(-w,t,l),p(w,t,l),p(w,tier.back,back),p(-w,tier.back,back),limestone,SANDED)
    h=tier.back
  }
  s.face(-w,w,h,cap,back,cream,SANDED)
  s.lid(-w,w,back,front,foot,limestone,SANDED)
  g.quad(p(-w,cap,back),p(w,cap,back),p(w,cap,front),p(-w,cap,front),cream,SANDED)
  for(let j=-n;j<=n;j++){
    const end=Math.abs(j)===n
    const x=end?Math.sign(j)*(w-fin/2):j*pitch
    const l=x-fin/2,r=x+fin/2
    for(const k of [-1,1]){
      const u=k<0?l:r
      const closed=end&&!inner&&k===Math.sign(j)
      const depth=closed?endDepth:back
      const a=k<0?depth:front,b=k<0?front:depth
      g.quad(p(u,foot,a),p(u,foot,b),p(u,cap,b),p(u,cap,a),k<0?cream:limestone,SANDED)
    }
    // Two narrow casting faces meet at a vertical shadow line.
    s.face(l,x-.005,foot,cap,front,limestone,SANDED)
    s.face(x+.005,r,foot,cap,front,'#ece6d8',SANDED)
    s.face(x-.005,x+.005,foot,cap,front,'#baa993')
    if(!inner||!end)s.face(l,r,windowTiers[0].back,windowTiers[0].back+.011,front+.001,'#c8bba7')
  }
}

// The skirt terminates on the same arris as the wings of the upper
// casting. Four pairs of triangular returns close the vertical notches.
function fold(s:Section,w:number,d:number,edge:number,detail:boolean){
  const {g,at:p}=s
  const drip=soffit+.095
  g.quad(p(-w,drip,edge),p(w,drip,edge),p(w,foot,d),p(-w,foot,d),sand,SANDED)
  s.face(-w,w,soffit,drip,edge,'#d4b997',SANDED)
  for(const k of [-1,1]){
    const a=p(k*w,drip,edge),b=p(k*w,foot,d),c=p(k*w,foot,edge)
    if(k>0)g.tri(a,c,b,cream,SANDED)
    else g.tri(a,b,c,cream,SANDED)
  }
  if(!detail)return
  s.face(-w,w,drip-.02,drip-.011,edge+.002,'#977c65')
  const count=Math.round((w-.092)/bay)
  for(let j=1-count;j<count;j++){
    const u=j*bay
    g.quad(p(u-.005,drip,edge+.002),p(u+.005,drip,edge+.002),p(u+.005,foot,d+.002),
      p(u-.005,foot,d+.002),'#c5ad90')
  }
}

export function informaticsCast(s:Section,i:number,detail:boolean){
  const long=i%2===0
  const w=long?corner.u:corner.v,edge=long?corner.v:corner.u
  const a=long?court.u:court.v,b=long?court.v:court.u
  const d=long?outside.v:outside.u
  blades(s,long?15:12,bay,d,w,false,detail)
  fold(s,w,d,edge,detail)
  const inward=s.turn(0,0,Math.PI),n=long?6:5
  blades(inward,n,(a-fin/2)/n,-b,a,true,detail)
  const q=s.at
  const r=b+.572,c=a+.572
  s.g.quad(q(-c,soffit,r),q(-a,foot,b),q(a,foot,b),q(c,soffit,r),sand,SANDED)
  // A recessed upper plane is visible between the coffer ribs below.
  s.g.quad(q(-w,soffit,edge),q(-c,soffit,r),q(c,soffit,r),q(w,soffit,edge),palette.soffit,SANDED)
}
