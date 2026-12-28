import type {Section} from './construction'
import {ALUMINUM,CONCRETE,GLASS,SANDSTONE} from './mesh'
import {bay,chalk,cream,floor,grout,plusMinus,shade,shades,white} from './socialPlan'
import {beam,colonnade as deck,core,course as c,deckDoor,endCap,lamp,panelFoot,parapetLine,
  sweep,type Rib} from './socialTowerPlan'

const pane='#2c2e2f',frame='#4d463e',warm='#d9c9ac'
const inner=core.u-core.ru                 // where the deck storey meets the cores
const reach=inner+core.cutU                // panels run on into the core notches
const ribs=Array.from({length:35},(_,k)=>(k-17)*bay)

// One sun-breaker: a flat blade, narrow at the foot and a little wider at the
// top, under a low flat rib that runs out to the lip of the hood. The far
// mesh keeps the same outline at one width.
function blade(s:Section,u:number,h:number,detail:boolean){
  const {g,at}=s,[a,b]=detail?[c.finBase/2,c.finTop/2]:[c.finWidth/2,c.finWidth/2]
  const foot=h+c.finFoot,cap=h+c.lipFoot,back=c.glass
  g.quad(at(u+a,foot,c.fin),at(u+b,cap,c.fin),at(u-b,cap,c.fin),at(u-a,foot,c.fin),chalk)
  g.quad(at(u+a,foot,back),at(u+b,cap,back),at(u+b,cap,c.fin),at(u+a,foot,c.fin),white)
  g.quad(at(u-a,foot,c.fin),at(u-b,cap,c.fin),at(u-b,cap,back),at(u-a,foot,back),white)
  if(!detail)return
  g.quad(at(u-a,foot,back),at(u+a,foot,back),at(u+a,foot,c.fin),at(u-a,foot,c.fin),shade)
  const w=c.rib/2,low=h+c.ribFoot,out=c.lip-.012,rear=c.ribBack
  g.quad(at(u-w,low,rear),at(u+w,low,rear),at(u+w,low,out),at(u-w,low,out),cream)
  s.face(u-w,u+w,low,cap,out,white)
  g.quad(at(u+w,low,rear),at(u+w,cap,rear),at(u+w,cap,out),at(u+w,low,out),white)
  g.quad(at(u-w,low,out),at(u-w,cap,out),at(u-w,cap,rear),at(u-w,low,rear),white)
}

// Broad tapering piers carry the next panel down to the hood. Between them
// the wall is set back half a metre, which casts the row of dark notches.
function pier(s:Section,u:number,h:number){
  const {g,at}=s,a=c.pierBase/2,b=c.pierTop/2,foot=h-.02,top=h+panelFoot
  g.quad(at(u+a,foot,c.pier),at(u+b,top,c.pier-.012),at(u-b,top,c.pier-.012),at(u-a,foot,c.pier),chalk)
  g.quad(at(u+a,foot,c.back),at(u+b,top,c.back),at(u+b,top,c.pier-.012),at(u+a,foot,c.pier),white)
  g.quad(at(u-a,foot,c.pier),at(u-b,top,c.pier-.012),at(u-b,top,c.back),at(u-a,foot,c.back),white)
}

const hoodLine=(h:number):Rib[]=>[[h+c.lipFoot,c.glass],[h+c.lipFoot,c.lip],[h+c.lipTop,c.lip],
  [h+c.crown,c.crownAt],[h+c.rise,c.back]]
const panelLine=(foot:number,head:number):Rib[]=>[[foot,c.back],[foot,c.foot],[head,c.head],[head,c.apron]]

export function screenWall(s:Section,detail:boolean){
  for(const [j,h] of shades.entries()){
    const sill=h+c.sill,head=h+c.lipFoot,ledge=h+c.ledge
    sweep(s,-reach,reach,panelLine(h-3.81+panelFoot,ledge),white,SANDSTONE,[shade,white,cream])
    s.face(-c.end,c.end,ledge,sill,c.apron,white,SANDSTONE)
    s.face(-18*bay,18*bay,sill,head,c.glass,pane,GLASS,36)
    sweep(s,-c.end,c.end,hoodLine(h),white,SANDSTONE,[cream,chalk,white,white])
    s.face(-inner,inner,h+c.rise-.05,h+panelFoot,c.back,white,SANDSTONE)
    for(const i of plusMinus){
      endCap(s,i*c.end,hoodLine(h),i,white)
      // The cheeks close each storey against the cores. Unlike the blades
      // they are plain slabs and rise above the hood.
      const a=i<0?-c.cheek:c.end,b=i<0?-c.end:c.cheek
      s.block(a,b,h+c.cheekFoot,h+c.cheekTop,core.v+core.rv-core.cutV+.004,c.cheekFront,white,SANDSTONE)
    }
    for(const u of ribs)blade(s,u,h,detail)
    if(!detail)continue
    for(const u of ribs)pier(s,u,h)
    sweep(s,-inner,inner,[[sill,c.glass],[sill,c.apron+.035],[sill+.03,c.apron+.03],[sill+.045,c.glass]],frame,ALUMINUM)
    s.face(-18*bay,18*bay,head-.05,head,c.glass+.03,frame,ALUMINUM)
    for(let k=0;k<36;k++)for(const i of plusMinus){
      const u=(k-17.5)*bay+i*(bay/2-c.finWidth/2-.022)
      s.face(u-.022,u+.022,sill+.045,head-.05,c.glass+.03,frame,ALUMINUM)
    }
    // Open joint above each panel.
    s.box(0,ledge+.006,c.apron+.012,2*inner,.014,.024,grout)
    if(j===4)for(const u of [-18.29,-6.1,6.1,18.29])s.face(u-.006,u+.006,h+panelFoot+.01,35.36,c.pier+.001,grout)
  }
  sweep(s,-reach,reach,[[parapetLine[0][0],c.back],...parapetLine],white,SANDSTONE,
    [shade,white,chalk,white,chalk,chalk,white,cream,cream])
  // Panels stand proud of the core faces, so their ends are seen.
  for(const i of plusMinus){
    for(const h of shades)endCap(s,i*reach,panelLine(h-3.81+panelFoot,h+c.ledge),i,white)
    endCap(s,i*reach,[[parapetLine[0][0],c.back],...parapetLine.slice(0,6)],i,white)
  }
}

function opening(s:Section,u:number,half:number,sill:number,head:number){
  const {g,at}=s,v=deck.wall,d=deck.glass,a=u-half,b=u+half
  g.quad(at(a,sill,d),at(a,head,d),at(a,head,v),at(a,sill,v),warm)
  g.quad(at(b,sill,v),at(b,head,v),at(b,head,d),at(b,sill,d),warm)
  g.quad(at(a,sill,d),at(a,sill,v),at(b,sill,v),at(b,sill,d),cream)
  g.quad(at(a,head,v),at(a,head,d),at(b,head,d),at(b,head,v),shade)
}

// The deck level stands two metres behind the panels above it. Narrow full
// height lights alternate with slender ribs; the soffit runs through.
export function colonnade(s:Section,detail:boolean){
  const v=deck.wall,mid=(k:number)=>(k-17.5)*bay
  sweep(s,-reach,reach,[[beam.soffit+.03,deck.glass],[beam.soffit+.03,beam.gap],[beam.soffit,beam.gap],
    [beam.soffit,beam.front],[beam.lip,beam.front],[beam.lip,beam.gap],[beam.foot,beam.gap],[beam.foot,c.back]],
  cream,SANDSTONE,[warm,warm,warm,chalk,white,shade,shade])
  for(const i of plusMinus)endCap(s,i*reach,[[beam.soffit,beam.gap],[beam.soffit,beam.front],[beam.lip,beam.front],[beam.lip,beam.gap]],i,white)
  s.block(-inner,inner,floor-.07,floor,deck.glass-.03,8.136,'#c0b6a4',CONCRETE)
  s.face(-18*bay,18*bay,floor,deck.head+.05,deck.glass,pane,GLASS,36)
  const door=(k:number)=>k===17||k===18,half=deck.window/2
  s.face(-inner,inner,deck.head,beam.soffit+.03,v,warm,SANDSTONE)
  const d=deckDoor.half
  s.face(-inner,-d,floor,deck.sill,v,warm,SANDSTONE)
  s.face(d,inner,floor,deck.sill,v,warm,SANDSTONE)
  // Wall between neighbouring openings, including both plain end bays.
  const cuts:[number,number][]=[]
  for(let k=0;k<36;k++)if(!door(k))cuts.push([mid(k)-half,mid(k)+half])
  cuts.push([deckDoor.u-d,deckDoor.u+d])
  cuts.sort((a,b)=>a[0]-b[0])
  let from=-inner
  for(const [a,b] of [...cuts,[inner,inner]]){
    s.face(from,a,deck.sill,deck.head,v,warm,SANDSTONE)
    from=b
  }
  for(const u of ribs){
    const foot=u===deckDoor.u?deckDoor.head:floor,a=deck.ribWidth/2
    s.block(u-a,u+a,foot,beam.soffit+.02,v-.02,deck.rib,warm)
  }
  if(!detail)return
  for(let k=0;k<36;k++){
    if(door(k))continue
    const u=mid(k)
    opening(s,u,half,deck.sill,deck.head)
    for(const i of plusMinus)s.face(u+i*(half-.02)-.02,u+i*(half-.02)+.02,deck.sill,deck.head,deck.glass+.025,frame,ALUMINUM)
    for(const y of [deck.sill+.025,deck.head-.025])s.face(u-half,u+half,y-.025,y+.025,deck.glass+.027,frame,ALUMINUM)
  }
  opening(s,deckDoor.u,d,floor,deckDoor.head)
  s.ribbon(deckDoor.u-d+.05,deckDoor.u+d-.05,floor+.03,deckDoor.head-.04,deck.glass+.03,2,pane,frame,.07,floor+2.2)
  for(const i of plusMinus)s.pipe([i*.14,floor+.8,deck.glass+.19],[i*.14,floor+1.35,deck.glass+.19],.02,'#a9aaa5')
  // Round surface lights sit under every fourth bay; the last pair stands
  // close beside the cores.
  for(const i of plusMinus)for(const u of [3.048,9.144,15.24,21.336,26.95]){
    lamp(s,i*u,beam.soffit+.03,8.5)
  }
}
