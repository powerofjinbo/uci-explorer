import type {Section} from './construction'
import {ALUMINUM,EXPOSED,LOUVER,MEMBRANE,SANDED,WALL} from './mesh'
import type {XY} from './surveySites'
import {bar,block,lodge,pan,panY,tower,wing} from './athleticsPlan'
import {parapet,redRoof} from './athleticsWall'
import {sheet} from './athleticsLinks'

const inset=parapet.t-.01
// Shallow falls on the two large roofs run from a ridge to the edges.
export const wingRoof=(_u:number,v:number)=>wing.ridge-(wing.ridge-wing.roof)*Math.abs(v-wing.mid)/5.1
export const blockRoof=(u:number,_v:number)=>u<block.mid?
  block.ridge-.014*(block.mid-u):block.ridge-(block.ridge-block.roof)*(u-block.mid)/7.1
export const barRoof=(_u:number,v:number)=>4.679-.0269*v
export const towerRoof=(u:number,v:number)=>7.101-.0046*u-.0346*v
export const lodgeRoof=(u:number,v:number)=>2.951+.014*u-.0332*v

function membranes(s:Section){
  const lay=(path:XY[],h:(u:number,v:number)=>number,c=redRoof)=>sheet(s,path,h,c,MEMBRANE)
  const {a,b,v,d,mid}=wing,l=a+inset,r=b-inset
  lay([[l,v+inset],[r,v+inset],[r,mid],[l,mid]],wingRoof)
  lay([[l,mid],[r,mid],[r,bar.v],[bar.a,bar.v],[bar.a,d-inset],[l,d-inset]],wingRoof)
  const k=block
  lay([[k.a+inset,k.v+inset],[k.mid,k.v+inset],[k.mid,k.d-inset],[b,k.d-inset],[b,v],[k.a+inset,v]],blockRoof)
  lay([[k.mid,k.v+inset],[k.b-inset,k.v+inset],[k.b-inset,k.d-inset],[k.mid,k.d-inset]],blockRoof)
  lay([[bar.a+inset,bar.v+inset],[tower.a,bar.v+inset],[tower.a,bar.d-inset],[bar.a+inset,bar.d-inset]],barRoof)
  lay([[tower.a+inset,tower.v+inset],[tower.b-inset,tower.v+inset],[tower.b-inset,tower.d-inset],[tower.a+inset,tower.d-inset]],towerRoof)
  lay([[lodge.a,lodge.v+inset],[lodge.b-inset,lodge.v+inset],[lodge.b-inset,lodge.d-inset],[lodge.a,lodge.d-inset]],lodgeRoof)
  // Raised pan with a turned-up edge above the north end of the bar.
  const p=pan,g=s.g,at=s.at,y=(u:number,z:number)=>at(u,panY(u,z),z),foot=wing.roof-.1
  lay([[p.a,p.v],[p.b,p.v],[p.b,p.d],[p.a,p.d]],panY,'#8a4b41')
  g.quad(at(p.a,foot,p.v),y(p.a,p.v),y(p.a,p.d),at(p.a,foot,p.d),'#7e443b',MEMBRANE)
  g.quad(at(p.b,foot,p.v),y(p.b,p.v),y(p.a,p.v),at(p.a,foot,p.v),'#7e443b',MEMBRANE)
}

// Packaged heat pumps, measured from isolated clusters above the roof.
export type Unit={u:number,v:number,w:number,d:number,top:number,fan?:-1|1,pale?:boolean}
export const units:Unit[]=[
  {u:-8.41,v:-1.69,w:1.26,d:1.92,top:5.08,fan:1},{u:-8.53,v:3.16,w:1.18,d:2.04,top:5,fan:-1},
  {u:-4.83,v:3.2,w:1.18,d:2.18,top:4.98,fan:-1},{u:-5.85,v:-1.84,w:1.16,d:1.16,top:4.38,pale:true},
  {u:-4.17,v:-1.98,w:1.12,d:1.12,top:4.33,pale:true},{u:-7.17,v:1.19,w:.9,d:.78,top:4.37,pale:true},
  {u:9.38,v:-10.82,w:1.2,d:2.2,top:5.02,fan:-1},{u:15.79,v:-10.74,w:1.32,d:1.86,top:5.03,fan:-1},
  {u:9.77,v:-8.04,w:1.18,d:1.3,top:4.52,pale:true},{u:15.89,v:-8.05,w:1.18,d:1.3,top:4.36,pale:true},
  {u:17.6,v:-7.86,w:.6,d:.86,top:4.04,pale:true},{u:13.31,v:-11.86,w:.52,d:1.05,top:4.2},{u:16.85,v:-15.6,w:.5,d:1,top:4.08},
]
const roofAt=(u:number,v:number)=>u<block.a||v>wing.v?wingRoof(u,v):blockRoof(u,v)

function plant(s:Section,p:Unit,detail:boolean){
  const y=roofAt(p.u,p.v),{u,v,w,d,top}=p,c=p.pale?'#d9d8d0':'#a9b0b1',lo=y+.2,h=top-lo
  s.box(u,y+.1,v,w+.1,.2,d+.1,'#6d6a64')
  s.box(u,lo+h/2,v,w,h,d,c,ALUMINUM)
  if(!detail)return
  for(const q of [-1,1]){
    s.box(u+q*(w/2+.004),lo+h*.52,v,.012,h*.62,d*.8,'#7c8486',LOUVER,1,Math.max(3,Math.round(h/.12)))
    s.box(u,lo+h*.5,v+q*(d/2+.004),w*.84,h*.7,.01,'#959c9d',ALUMINUM)
  }
  s.box(u,top+.012,v,w+.05,.03,d+.05,p.pale?'#e6e4dc':'#b9bebd',ALUMINUM)
  if(p.fan){
    const z=v+p.fan*(d/2-.48),r=Math.min(.4,w*.39)
    s.post(u,top+.02,z,r,.085,'#7b8283',18,r,ALUMINUM)
    s.post(u,top+.106,z,r*.92,.012,'#23292c',18)
    for(let i=0;i<4;i++){
      const a=i*Math.PI/4
      s.pipe([u-r*Math.cos(a),top+.13,z-r*Math.sin(a)],[u+r*Math.cos(a),top+.13,z+r*Math.sin(a)],.006,'#aab0af',4)
    }
  }else if(p.pale)s.post(u,top+.02,v,.21,.09,'#c9c8c0',14,.17,ALUMINUM)
  // Insulated line set down to the pad.
  s.pipe([u+w/2,y+.42,v+d*.3],[u+w/2+.28,y+.42,v+d*.3],.035,'#d4d2c8',7)
  s.pipe([u+w/2+.28,y+.42,v+d*.3],[u+w/2+.28,y+.03,v+d*.3],.035,'#d4d2c8',7)
}

// Grey walkway pads reach the units and cross between the two roofs.
export const pads:[number,number,number,number][]=[
  [-10.1,-3.8,-2.4,-.15],[-10,.65,-3.05,5.1],[-8.7,-.15,-3.05,.65],
  [8.1,-12.8,11.4,-6.4],[14.2,-12.8,17.65,-6.4],[11.4,-9,14.2,-8.2],[7.4,-6.4,9,-5.4],
]
function walkways(s:Section,detail:boolean){
  if(!detail){
    for(const [a,v,b,d] of pads)s.box((a+b)/2,roofAt((a+b)/2,(v+d)/2)+.03,(v+d)/2,b-a,.04,d-v,'#a3a19c')
    return
  }
  for(const [a,v,b,d] of pads){
    const n=Math.max(1,Math.round((b-a)/.92)),m=Math.max(1,Math.round((d-v)/.92)),w=(b-a)/n,l=(d-v)/m
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const u=a+w*(i+.5),z=v+l*(j+.5),k=(i*31+j*17+Math.round(a*7))%7
      s.box(u,roofAt(u,z)+.028,z,w-.035,.03,l-.035,['#a7a6a1','#9d9c98','#b0aea7','#a29f98','#96958f','#aaa8a2','#9f9e9a'][(k+7)%7],EXPOSED)
    }
  }
  // Dark slatted treads along the north side of the wing.
  for(let u=-2.3;u<5.35;u+=.305)s.box(u,wingRoof(u,-1.82)+.035,-1.82,.25,.04,.94,'#57524d',SANDED)
}

function fittings(s:Section){
  // Low pale platform and its hatch where the two roofs meet.
  const y=wing.roof+.02
  s.box(6.83,y+.12,-3.53,2.85,.24,2.1,'#d8cfb8',SANDED)
  s.box(6.45,y+.3,-3.62,.95,.14,1.1,'#cfc5a9',ALUMINUM)
  s.box(6.45,y+.375,-3.62,1.02,.03,1.17,'#a7a298',ALUMINUM)
  // Overflow openings along the parapets.
  for(const [u,v,w] of [[-16.1,wing.v+inset+.07,2.4],[-16.2,wing.d-inset-.07,.55]])s.box(u,y+.17,v,w,.2,.13,'#ded9cd',ALUMINUM)
  s.box(4.55,barRoof(0,6)+.16,bar.v+inset+.08,.9,.22,.15,'#ded9cd',ALUMINUM)
  for(const [u,v,r] of [[13,6.9,.11],[13.7,6.9,.11],[15.85,6.9,.11],[15.85,8.5,.11],[17,8.5,.12],[14.5,6.35,.05]]){
    const h=barRoof(u,v)
    s.post(u,h-.01,v,r*1.7,.03,'#8d463c',12,r*1.4)
    s.post(u,h,v,r,.24,'#dedcd3',12,r,ALUMINUM)
    s.post(u,h+.24,v,r*1.25,.05,'#c5c3ba',12,r*.7,ALUMINUM)
  }
  // Two-stage drains sit in the low corners.
  for(const [u,v] of [[-25.3,-4.05],[-25.3,5.5],[-1.4,5.45],[3.4,-4.05],[6.3,-16.6],[19.6,-16.6],[19.6,-3.2],[.1,9.9],[19.9,9.9],[23.4,9.9],[26,9.9]]){
    const h=u>lodge.a?lodgeRoof(u,v):u>tower.a&&v>5?towerRoof(u,v):v>8?barRoof(u,v):roofAt(u,v)
    s.post(u,h+.004,v,.15,.02,'#5b5550',12)
    s.post(u,h+.02,v,.09,.055,'#3b3936',8,.05)
  }
  // Refrigerant pipe on sleepers, seen as a line across the west pads.
  const z=5.33
  s.pipe([-9.6,wingRoof(0,z)+.14,z],[-1.6,wingRoof(0,z)+.14,z],.03,'#b9b5aa',7)
  for(let u=-9.2;u<-1.6;u+=1.5)s.box(u,wingRoof(u,z)+.05,z,.1,.1,.26,'#5d5148',WALL)
}

export function athleticsRoof(s:Section,detail:boolean){
  membranes(s)
  walkways(s,detail)
  for(const p of units)plant(s,p,detail)
  if(detail)fittings(s)
}
