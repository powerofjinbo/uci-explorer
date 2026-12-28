import type {Section} from './construction'
import {ALUMINUM,LIGHT,PERFORATED_STEEL,SANDED,type XYZ} from './mesh'
import {bladeStep,blades,block,columns,columnV,columnW,deck,four,gallery,garden,hung,soffit,southStair,
  three,tower,two} from './contemporaryPlan'
import {blade,cream,Elevation,glaze,guard,pierce,plaster,steel,under,type Hole} from './contemporaryWall'

// Perforated leaves stand 48 degrees off the front. Their outer edge leads
// towards +u, so the galleries read open from one side and closed from the
// other. The span in v matches the returns from the blade tips.
export const leaf={v:15.14,w:.6,t:.055,angle:Math.atan2(.74,.67)}
export type Tier={u:number,step:number,n:number,y:number,top:number}
export const tiers:Tier[]=[
  {u:blades.upper,step:bladeStep,n:blades.n,y:8.2,top:12.05},
  {u:blades.upper,step:bladeStep,n:blades.n,y:4.2,top:8.17},
  {u:blades.right,step:bladeStep,n:blades.n,y:4.2,top:7.4},
  {u:blades.lower,step:2*bladeStep,n:blades.low,y:-.3,top:4.17},
]

// Each leaf is a shallow rolled lens, so sunlight grades across it. The
// facets share smooth normals and two thin plates close the ends.
function foil(t:Section,y:number,top:number){
  const n=4,half=leaf.w/2,p=t.at,o=p(0,0,0)
  const x=(i:number)=>-half+leaf.w*i/n,deep=(i:number)=>.006+(leaf.t/2-.006)*(1-(x(i)/half)**2)
  const way=(i:number,k:number):XYZ=>{
    const slope=2*(leaf.t/2-.006)*x(i)/half**2*1.9,q=p(slope,0,k),l=Math.hypot(q[0]-o[0],q[2]-o[2])
    return [(q[0]-o[0])/l,0,(q[2]-o[2])/l]
  }
  for(const k of [1,-1])for(let i=0;i<n;i++){
    const [a,b]=k>0?[i+1,i]:[i,i+1],at=(j:number,h:number)=>p(x(j),h,k*deep(j))
    t.g.smoothPanel([at(a,y),at(a,top),at(b,top),at(b,y)],[way(a,k),way(a,k),way(b,k),way(b,k)],
      blade,PERFORATED_STEEL,0,0,1,1)
  }
  for(const k of [1,-1])t.block(k>0?half-.004:-half-.004,k>0?half+.004:-half+.004,y,top,-.012,.012,blade,ALUMINUM)
  for(const h of [y,top-.012])t.block(-half+.05,half-.05,h,h+.012,-.02,.02,steel,ALUMINUM)
}

function screens(s:Section,detail:boolean){
  for(const [k,{u,step,n,y,top}] of tiers.entries()){
    for(let i=0;i<n;i++){
      const q=u+step*i,t=s.turn(q,leaf.v,leaf.angle)
      if(!detail){
        t.box(0,(y+top)/2,0,leaf.w,top-y,leaf.t,blade,PERFORATED_STEEL)
        continue
      }
      foil(t,y,top)
      const high=k===2?top-.12:top-.22,foot=y+.2
      for(const h of [high,foot]){
        if(k===3&&h===foot)continue
        s.box(q,h,(gallery.v+leaf.v)/2,.045,.07,leaf.v-gallery.v+.04,steel,ALUMINUM)
        s.box(q,h,gallery.v+.012,.12,.17,.024,steel,ALUMINUM)
      }
    }
    if(!detail||k===3)continue
    // A slim rod ties the brackets together behind each tier.
    for(const h of [y+.32,top-.34])s.pipe([u,h,gallery.v+.05],[u+step*(n-1),h,gallery.v+.05],.014,steel,5)
  }
  const low=tiers[3],end=low.u+low.step*(low.n-1)
  s.block(low.u-.42,end+.42,-.42,-.3,14.86,15.16,steel,ALUMINUM)
  for(let q=low.u;q<end+.1;q+=low.step*(detail?1:3))
    s.box(q,-.36,(hung.v+14.86)/2,.07,.08,14.86-hung.v,steel,ALUMINUM)
}

function slabs(s:Section){
  const {u,end,v,deep}=gallery,back=tower.d
  s.block(u,block.end,two-deep,two,back,v,cream,SANDED)
  s.block(u,end,three-deep,three,back,v,cream,SANDED)
  s.block(u,end,four-deep,four,back,v,cream,SANDED)
  // The second-floor deck runs past the block to the stair beside 725.
  s.block(deck.u,deck.end,two-.42,two,deck.v,deck.d,cream,SANDED)
  s.block(deck.u,deck.end-.3,two-deep,two-.42,14.1,14.6,cream,SANDED)
  for(const [i,q] of columns.entries()){
    const top=i<2?four-deep:block.low
    s.box(q,(garden-.5+top)/2,columnV,columnW,top-garden+.5,columnW,cream,SANDED)
  }
}

function guards(s:Section,detail:boolean){
  const {u,end,v}=gallery,edge=v-.11,left=u+.1
  for(const y of [three,four]){
    guard(s,[left,tower.d+.05],[left,edge],y,detail)
    guard(s,[left,edge],[end-.05,edge],y,detail,y,1.07,false)
  }
  guard(s,[left,tower.d+.05],[left,edge],two,detail)
  guard(s,[left,edge],[deck.u,edge],two,detail,two,1.07,false)
  guard(s,[deck.u,deck.d-.1],[deck.end-.1,deck.d-.1],two,detail)
  guard(s,[deck.end-.1,deck.d-.1],[deck.end-.1,deck.v+.1],two,detail,two,1.07,false)
}

// Studios line the galleries. Clear bays, white doors and plaster repeat on
// the structural module; their exact order is hidden by the blades.
export function studioBays(a:number,b:number,y:number):{glass:Hole[],doors:Hole[]}{
  const glass:Hole[]=[],doors:Hole[]=[],n=Math.round((b-a)/2.4384),w=(b-a)/n
  for(let i=0;i<n;i++){
    const q=a+w*i
    if(i%4===2){
      doors.push({a:q+.2,b:q+1.14,y,top:y+2.18})
      glass.push({a:q+1.32,b:q+w-.12,y:y+.08,top:y+2.5})
    }else glass.push({a:q+.12,b:q+w-.42,y:y+.08,top:y+2.5})
  }
  return {glass,doors}
}
function studios(s:Section,film:Section|undefined){
  const v=gallery.room,e=new Elevation(s,'garden',v),{start,end,deep}=gallery
  for(const [y,a,b,top] of [[two,start,end,three-deep],[two,end,block.end,block.low],[three,start,end,four-deep]]){
    const {glass,doors}=studioBays(a,b,y)
    pierce(e,a,b,y,top,[...glass,...doors],plaster,SANDED)
    for(const h of glass)glaze(e,film,h,{c:plaster,m:SANDED,room:0,back:.08,sill:false,bars:h.b-h.a>1.3?[y+2.16]:[]})
    for(const h of doors)glaze(e,film,h,{c:plaster,m:SANDED,room:0,back:.06,sill:false,bars:[y+1.02]})
    if(!film)continue
    const back=tower.d+.1,ceiling=Math.min(top-.05,y+2.85)
    new Elevation(s,'garden',back).face(a,b,y,ceiling,'#d8d3c6')
    s.lid(a,b,back,v-.1,y+.015,'#867e72',SANDED)
    under(s,a,b,back,v-.1,ceiling,'#ece8de')
    new Elevation(s,'south',a+.02).face(back,v-.1,y,ceiling,'#d8d3c6')
    new Elevation(s,'entry',b-.02).face(back,v-.1,y,ceiling,'#d8d3c6')
    for(let q=a+1.2;q<b-.6;q+=2.4384){
      s.box(q,ceiling-.012,10.8,1.2,.02,.2,'#fff5dc',LIGHT)
      s.box(q,top-.012,13.6,.17,.02,.17,'#fff2d4',LIGHT)
    }
  }
  for(const y of [two,three])new Elevation(s,'entry',start).face(tower.d,v,y,y===two?three-deep:four-deep,plaster,SANDED)
  new Elevation(s,'south',block.end).face(tower.d,v,two,block.low,plaster,SANDED)
  // The top terrace meets a tall glazed corner under the roof canopy.
  const t=new Elevation(s,'garden',tower.d),h={a:tower.end+.12,b:block.u-.12,y:four+.05,top:soffit-.2}
  pierce(t,tower.end,block.u,four,soffit,[h],plaster,SANDED)
  glaze(t,film,h,{c:plaster,m:SANDED,n:5,room:3.6,bars:[four+2.4],back:.1})}

export function contemporaryGallery(s:Section,film?:Section){
  const detail=!!film
  slabs(s)
  studios(s,film)
  screens(s,detail)
  guards(s,detail)
  // The guard stops at the head of the south stair.
  guard(s,[deck.u+.1,deck.v+.1],[southStair.u-.05,deck.v+.1],two,detail)
}
