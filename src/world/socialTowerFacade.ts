import type {Section} from './construction'
import {ALUMINUM,CONCRETE,GLASS,LIGHT,SANDSTONE} from './mesh'
import {bay,chalk,cream,floor,grey,grout,light,plusMinus,shade,shades,white} from './socialPlan'
import {beam,colonnade as deck,core,course as c,deckDoor,endCap,panelFoot,parapetLine,
  sweep,type Rib} from './socialTowerPlan'

const pane='#2c2e2f',frame='#4d463e',warm='#d9c9ac'
export const inner=core.u-core.ru          // where the long walls meet the cores
const ribs=Array.from({length:35},(_,k)=>(k-17)*bay)

// One sun-breaker: a thin blade that opens into a wide head under the hood.
function blade(s:Section,u:number,h:number,detail:boolean){
  const {g,at}=s,a=c.finWidth/2,b=c.flare/2
  const foot=h+c.finFoot,neck=h+c.flareFoot,cap=h+c.lipFoot,back=c.glass
  if(!detail){
    s.face(u-a,u+a,foot,cap,c.fin,chalk)
    for(const i of plusMinus){
      const [p,q]=i>0?[c.fin,back]:[back,c.fin]
      g.quad(at(u+i*a,foot,q),at(u+i*a,cap,q),at(u+i*a,cap,p),at(u+i*a,foot,p),white)
    }
    return
  }
  s.face(u-a,u+a,foot,neck,c.fin,chalk)
  g.quad(at(u+a,neck,c.fin),at(u+b,cap,c.flareFront),at(u-b,cap,c.flareFront),at(u-a,neck,c.fin),chalk)
  g.quad(at(u-a,foot-.03,back),at(u+a,foot-.03,back),at(u+a,foot,c.fin),at(u-a,foot,c.fin),shade)
  for(const i of plusMinus){
    // The flare dies away towards the glass, so its flank is folded.
    const x=u+i*a,low=at(x,foot-.03,back),toe=at(x,foot,c.fin),bend=at(x,neck,c.fin)
    const wing=at(u+i*b,cap,c.flareFront),rear=at(x,cap,back),mid=at(x,neck,back)
    if(i>0){
      g.quad(low,mid,bend,toe,white)
      g.tri(mid,rear,wing,white)
      g.tri(mid,wing,bend,white)
    }else{
      g.quad(toe,bend,mid,low,white)
      g.tri(mid,wing,rear,white)
      g.tri(mid,bend,wing,white)
    }
  }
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
    sweep(s,-inner,inner,panelLine(h-3.81+panelFoot,ledge),white,SANDSTONE,[shade,white,cream])
    s.face(-inner,inner,ledge,sill,c.apron,cream,SANDSTONE)
    s.face(-18*bay,18*bay,sill,head,c.glass,pane,GLASS,36)
    sweep(s,-c.end,c.end,hoodLine(h),white,SANDSTONE,[cream,chalk,white,white])
    s.face(-inner,inner,h+c.rise-.05,h+panelFoot,c.back,cream,SANDSTONE)
    for(const i of plusMinus){
      endCap(s,i*c.end,hoodLine(h),i,white)
      // The cheeks close each storey against the cores. Unlike the blades
      // they are plain slabs and rise above the hood.
      const a=i<0?-c.cheek:c.end,b=i<0?-c.end:c.cheek
      s.block(a,b,h+c.cheekFoot,h+c.cheekTop,c.back,c.cheekFront,white,SANDSTONE)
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
    // Drip groove in the soffit, and the open joint above each panel.
    s.box(0,head-.002,c.lip-.11,2*c.end,.008,.022,grout)
    s.box(0,ledge+.006,c.apron+.012,2*inner,.014,.024,grout)
    if(j===4)for(const u of [-18.29,-6.1,6.1,18.29])s.face(u-.006,u+.006,h+panelFoot+.01,35.36,c.pier+.001,grout)
  }
  sweep(s,-inner,inner,[[parapetLine[0][0],c.back],...parapetLine],white,SANDSTONE,
    [shade,white,chalk,white,chalk,chalk,white,cream,cream])
}

function opening(s:Section,u:number,half:number,sill:number,head:number){
  const {g,at}=s,v=deck.wall,d=deck.glass,a=u-half,b=u+half
  g.quad(at(a,sill,v),at(a,head,v),at(a,head,d),at(a,sill,d),warm)
  g.quad(at(b,sill,d),at(b,head,d),at(b,head,v),at(b,sill,v),warm)
  g.quad(at(a,sill,d),at(b,sill,d),at(b,sill,v),at(a,sill,v),cream)
  g.quad(at(a,head,v),at(b,head,v),at(b,head,d),at(a,head,d),shade)
}

// The deck level stands two metres behind the panels above it. Narrow full
// height lights alternate with slender ribs; the soffit runs through.
export function colonnade(s:Section,detail:boolean){
  const v=deck.wall,mid=(k:number)=>(k-17.5)*bay
  sweep(s,-inner,inner,[[beam.soffit+.03,deck.glass],[beam.soffit+.03,beam.gap],[beam.soffit,beam.gap],
    [beam.soffit,beam.front],[beam.lip,beam.front],[beam.lip,beam.gap],[beam.foot,beam.gap],[beam.foot,c.back]],
  cream,SANDSTONE,[warm,warm,warm,chalk,white,shade,shade])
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
    s.post(i*u,beam.soffit-.07,8.5,.165,.1,grey,12)
    s.post(i*u,beam.soffit-.085,8.5,.12,.02,light,12,.12,LIGHT)
  }
}
