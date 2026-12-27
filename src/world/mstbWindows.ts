import {ALUMINUM,BRONZE,DISPLAY_GLASS,LIGHT,SANDED,STUDY_GLASS,type XYZ} from './mesh'
import type {Section} from './construction'
import {doorDepth,doorHalf,floor,head,sill,upperHead,upperSill} from './mstbPlan'

export const plaster='#e8dfd0',stone='#c9af95',base='#ad8058',sash='#743b35'
export const paneHalf=1.148,upperHalf=1.166
const bronze='#925143',gasket='#482e2b'

// Bridge consecutive outlines of the opening. Zero change in width
// gives the actual jambs and soffit, zero depth gives a mitred face.
function surround(s:Section,u:number,w:number,y:number,h:number,detail:boolean){
  const contour=(inset:number,z:number)=>{
    const a=u-w+inset,b=u+w-inset,lo=y+inset,hi=h-inset
    return [s.at(a,lo,z),s.at(b,lo,z),s.at(b,hi,z),s.at(a,hi,z)]
  }
  let last=contour(0,0)
  return (inset:number,z:number,c:string,m=SANDED,nearOnly=false)=>{
    if(nearOnly&&!detail)return
    const ring=contour(inset,z)
    for(let i=0;i<4;i++){
      const k=(i+1)%4
      s.g.quad(last[i],last[k],ring[k],ring[i],c,m)
    }
    last=ring
  }
}

export function windowBay(s:Section,u:number,upstairs:boolean,detail:boolean){
  const w=upstairs?upperHalf:paneHalf,y=upstairs?upperSill:sill,top=upstairs?upperHead:head
  const frame=surround(s,u,w,y,top,detail)
  const reveal=upstairs?.323:0,back=upstairs?-.208:-.13
  if(upstairs){
    frame(.016,-.031,'#a6907a',SANDED,true)
    frame(reveal,-.031,stone)
  }
  frame(reveal,back+.038,'#b5997f')
  frame(reveal+.059,back+.038,sash,ALUMINUM)
  frame(reveal+.075,back,gasket,ALUMINUM,true)
  const inset=reveal+(detail?.075:.059)
  const lo=y+inset,hi=top-inset,r=w-inset
  const dye=upstairs?'#385465':'#473f3d'
  s.face(u-r,u+r,lo,hi,back,dye,upstairs?STUDY_GLASS:DISPLAY_GLASS,2,upstairs?2:3)
  const z=back+.029
  // The upper lights have one crossbar, the taller units have two.
  const p=s.at
  s.face(u-.026,u+.026,lo,hi,z+.016,sash,ALUMINUM)
  if(detail){
    // Open mullion sections stop at the glass. Omit hidden backs and
    // the end closures which would lie entirely in the perimeter stops.
    for(const k of [-1,1]){
      const x=u+k*.026,a=k>0?z+.016:back,b=k>0?back:z+.016
      s.g.quad(p(x,lo,a),p(x,lo,b),p(x,hi,b),p(x,hi,a),gasket,ALUMINUM)
    }
  }
  for(const k of upstairs?[.5]:[1/3,2/3]){
    const v=lo+(hi-lo)*k
    s.face(u-r,u+r,v-.024,v+.024,z+.009,sash,ALUMINUM)
    if(detail){
      s.lid(u-r,u+r,back,z+.009,v+.024,bronze,ALUMINUM)
      s.g.quad(p(u-r,v-.024,z+.009),p(u-r,v-.024,back),
        p(u+r,v-.024,back),p(u+r,v-.024,z+.009),gasket,ALUMINUM)
    }
  }
}

function pull(s:Section,x:number,z:number){
  const pipe=(a:XYZ,b:XYZ)=>s.pipe(a,b,.016,'#ac9a80',6)
  for(const y of [floor+.898,floor+1.242])pipe([x,y,z],[x,y,z+.079])
  pipe([x,floor+.882,z+.077],[x,floor+1.258,z+.077])
}

export function doubleDoor(s:Section,u:number,detail:boolean){
  const w=doorHalf,y=floor,h=y+2.932,z=-doorDepth
  const frame=surround(s,u,w,y,h,detail)
  frame(0,z+.036,'#a89077')
  frame(.074,z+.036,sash,ALUMINUM)
  frame(.094,z,'#4f3029',ALUMINUM,true)
  const l=u-w+.074,r=u+w-.074
  s.face(l,r,y+.074,h-.074,z,'#31424a',DISPLAY_GLASS,2,1)
  s.box(u,y+2.218,z+.019,r-l,.109,.065,bronze,ALUMINUM)
  s.box(u,y+1.137,z+.021,.147,2.076,.078,sash,ALUMINUM)
  s.box(u,y+.128,z+.024,r-l,.184,.071,bronze,BRONZE)
  s.box(u,y-.028,-.065,2*w,.065,.273,'#b9a890',ALUMINUM)
  if(!detail)return
  for(const a of [l+.028,r-.028])s.box(a,y+1.137,z+.023,.056,2.071,.073,sash,ALUMINUM)
  for(const k of [-1,1]){
    const x=u+k*.152
    pull(s,x,z+.037)
    s.box(x,y+.961,z+.028,.112,.354,.023,'#9a7d60',BRONZE)
    for(const b of [.476,1.317,1.958])s.box(u+k*.979,y+b,z+.062,.031,.148,.029,'#c6b8a1',ALUMINUM)
  }
  s.face(u-.068,u+.068,y+2.59,y+2.74,z+.009,'#cfc4a3')
  // Round light on the underside of the entry canopy.
  s.post(u,20.044,.383,.114,.115,'#654035',10,.102,BRONZE)
  s.post(u,19.993,.383,.073,.062,'#fce9b3',10,.093,LIGHT)
}
