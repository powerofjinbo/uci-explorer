import type {Section} from './construction'
import {ALUMINUM,CONCRETE,GLASS} from './mesh'
import {eastBays,eastLines,rails as y,screen,slab,southBays,southLines,westBays,westLines} from './trevorTheatrePlan'
import {blue,blueDark,concrete,pane,silver} from './trevorTheatreFabric'

const quarter=Math.PI/2
type Side={at:[u:number,v:number,angle:number],lines:number[],bays:number[],back:number}
// Each side is laid out from left to right for an observer outside it.
export const screenSides:Side[]=[
  {at:[0,screen.s,0],lines:southLines,bays:southBays,back:screen.s-slab.s},
  {at:[screen.e,screen.s,-quarter],lines:eastLines.map(v=>screen.s-v),bays:eastBays,back:screen.e-slab.e},
  {at:[screen.w,screen.west,quarter],lines:westLines.map(v=>v-screen.west),bays:westBays,back:slab.w-screen.w},
]

// Every bay is a separate aluminium frame. A narrow shadow gap remains
// between neighbouring frames, as in the close evening photograph.
function bay(t:Section,film:Section,a:number,b:number,n:number){
  const rail=(l:number,r:number,h:number,w=.055)=>t.box((l+r)/2,h,-.01,r-l,w,.085,silver,ALUMINUM)
  const post=(u:number,lo:number,hi:number,w=.055)=>t.box(u,(lo+hi)/2,-.01,w,hi-lo,.085,silver,ALUMINUM)
  const l=a+.014,r=b-.014,lo=y.foot,hi=y.top-.06
  film.face(l,r,lo,y.head,-.02,pane,GLASS,n)
  film.face(l,r,y.head,hi,-.02,pane,GLASS,n)
  for(const u of [l+.034,r-.034])post(u,lo,hi,.068)
  rail(l,r,lo+.034,.068);rail(l,r,hi-.034,.068);rail(l,r,y.head,.08)
  const w=b-a
  if(n===1){rail(l,r,y.rail,.075);return}
  if(n===2){
    const p=a+w/3,q=a+w*2/3
    post(p,lo,y.head);post(q,lo,y.head)
    rail(l,q,y.rail);rail(q,r,y.low,.045)
    return
  }
  const p=a+w*.263,q=a+w*.53,z=a+w*.735
  rail(l,r,y.rail,.075)
  post(p,y.rail,hi);post(q,y.rail,y.head);post(z,lo,y.rail)
  rail(l,p,y.low,.045);rail(q,r,y.high,.045)
}

export function trevorTheatreScreen(s:Section,film:Section|undefined,detail:boolean){
  const post=.2,inset=.28
  for(const [side,{at,lines,bays,back}] of screenSides.entries()){
    const t=s.turn(...at),f=film?.turn(...at)
    const a=lines[0],b=lines.at(-1)!
    // A blue channel carries the screen and a shallow cap closes its head.
    t.block(a-.02,b+.02,y.under,y.foot,-.17,.05,blue,ALUMINUM)
    t.block(a-.03,b+.03,y.top-.06,y.cap,-back-.03,.055,blue,ALUMINUM)
    // White sheet metal on top of the cap appears in both aerials.
    t.lid(a+.03,b-.03,-back+(side===0?0:.02),.02,y.cap+.004,'#dfe1dc',ALUMINUM)
    if(f&&detail)bays.forEach((n,i)=>bay(t,f,lines[i],lines[i+1],n))
    else{
      t.face(a,b,y.foot,y.top-.06,-.02,pane,GLASS,Math.round((b-a)/1.17),2)
      for(const u of lines)t.box(u,(y.foot+y.top)/2,.01,.13,y.top-y.foot-.06,.09,silver,ALUMINUM)
      for(const h of [y.rail,y.head])t.box((a+b)/2,h,.01,b-a,.09,.09,silver,ALUMINUM)
    }
    // Structural posts line up with the frame joints. They hang from the
    // roof slab except at the ends of the two-module bays.
    const down=new Set<number>()
    bays.forEach((n,i)=>{if(n===2){down.add(i);down.add(i+1)}})
    lines.forEach((u,i)=>{
      const corner=side===0?i===lines.length-1||i===0:side===1?i===0:i===lines.length-1
      if(corner)return
      const pedestal=side===2||side===0&&i<3
      const bottom=down.has(i)?pedestal?-1.12:-2.3:y.under
      t.box(u,(bottom+y.top-.06)/2,-inset,post,y.top-.06-bottom,post,blue,ALUMINUM)
      if(down.has(i)&&pedestal)t.block(u-.25,u+.25,-3.3,-1.1,-inset-.25,-inset+.25,concrete,CONCRETE)
      if(!detail)return
      t.block(u-.075,u+.075,6.58,6.92,-back,-inset-post/2,blueDark,ALUMINUM)
      t.block(u-.13,u+.13,6.52,6.98,-back,-back+.03,blueDark,ALUMINUM)
      for(const h of [y.foot+.5,y.rail,y.head])t.block(u-.03,u+.03,h-.04,h+.04,-inset+post/2,-.052,blueDark,ALUMINUM)
    })
    bays.forEach((n,i)=>{
      if(n!==2)return
      for(const h of [.7,-.35])t.box((lines[i]+lines[i+1])/2,h,-inset,lines[i+1]-lines[i]-post,.075,.06,blue,ALUMINUM)
    })
  }
  // Corner posts sit in the glass plane and are perforated in the photo.
  for(const u of [screen.e-.055,screen.w+.055])
    s.box(u,(y.under+y.cap)/2,screen.s-.055,u>0?.25:.13,y.cap-y.under-.01,u>0?.25:.13,blue,ALUMINUM)
}
