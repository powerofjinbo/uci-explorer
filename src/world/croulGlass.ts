import type {Section} from './construction'
import {AGED_BRONZE,ALUMINUM,SMOKED_GLASS,EXPOSED,GLASS,LIGHT,SANDED} from './mesh'
import {bend,diagonal,eave,flat,glassV,namePier,onGlass,run} from './croulPlan'
import {concrete,maroon,red,tint} from './croulWall'

// Resected heights of the curtain wall. The deep transom at 17.6 m
// divides the storefront from the full-height lobby glazing.
export const base=14.87,transom=[17.5,17.71],rows=[20.21,21.95,24.33],top=25.84
export const southRibs=[9.42,10.42,11.39,12.33,13.28,14.26,15.19,16.12,17.06]
export const eastRibs=[.51,2.36,3.68,4.27,5.72,7.27,8.87,10.48,10.99]
export const canopy={a:3.8,b:11.2,out:2.6}
export const entrances=[[4.8,6.76],[7.78,9.84]]

const ledge='#8f8b83'

function lattice(s:Section,film:Section|undefined,w:number,ribs:number[],gaps:number[][]){
  const g=film??s,all=[0,...ribs,w]
  for(let i=1;i<all.length;i++){
    const a=all[i-1],b=all[i]
    const open=gaps.some(([l,r])=>a>=l-.6&&b<=r+.6)
    g.face(a,b,transom[1],top,-.06,film?'#66787c':tint,film?SMOKED_GLASS:GLASS,1,4)
    g.face(a,b,open?16.82:base+.16,transom[0],-.06,film?'#6f7f80':tint,GLASS,1,2)
  }
  s.box(w/2,14.75,-.08,w,.27,.3,ledge,EXPOSED)
  if(!film){
    for(const u of all)s.box(u,(base+top)/2,.01,.1,top-base,.12,maroon,ALUMINUM)
    for(const y of [transom[0]+.1,...rows])s.box(w/2,y,.01,w,.11,.12,maroon,ALUMINUM)
    return
  }
  for(const [i,u] of all.entries()){
    const edge=i===0||i===all.length-1
    s.box(u,(top+transom[1])/2,-.02,edge?.125:.07,top-transom[1],.21,maroon,ALUMINUM)
    s.box(u,(base+transom[0])/2,-.02,edge?.17:.135,transom[0]-base,.2,maroon,ALUMINUM)
    s.box(u,(top+base)/2,.099,.034,top-base,.035,red,ALUMINUM)
  }
  for(const y of rows){
    s.box(w/2,y,-.02,w,.07,.2,maroon,ALUMINUM)
    s.box(w/2,y,.094,w,.038,.036,red,ALUMINUM)
  }
  s.box(w/2,(transom[0]+transom[1])/2,.005,w,transom[1]-transom[0],.26,maroon,ALUMINUM)
  s.box(w/2,transom[1]-.02,.09,w,.05,.17,red,ALUMINUM)
  s.box(w/2,top-.035,-.01,w,.11,.24,maroon,ALUMINUM)
  let start=0
  for(const [l,r] of [...gaps,[w,w]]){
    if(l-start>.05){
      s.box((l+start)/2,base+.08,-.01,l-start,.18,.22,maroon,ALUMINUM)
      s.box((l+start)/2,15.88,-.01,l-start,.075,.19,maroon,ALUMINUM)
    }
    start=r
  }
}

function leaves(s:Section,film:Section|undefined,[a,b]:number[]){
  const y=14.63,h=16.82,n=2,w=(b-a)/n
  if(!film){s.face(a,b,y,h,-.05,tint,GLASS,2);return}
  s.box((a+b)/2,h+.06,-.005,b-a+.2,.13,.24,maroon,ALUMINUM)
  for(const u of [a-.04,b+.04])s.box(u,(y+transom[0])/2,-.005,.13,transom[0]-y,.24,maroon,ALUMINUM)
  for(let i=0;i<n;i++){
    const l=a+i*w+.018,r=l+w-.036,c=(l+r)/2
    film.face(l+.1,r-.1,y+.25,h-.13,-.035,'#6f7f80',GLASS)
    for(const u of [l+.058,r-.058])s.box(u,(y+h)/2,-.01,.116,h-y,.075,red,ALUMINUM)
    s.box(c,h-.065,-.01,r-l,.13,.075,red,ALUMINUM)
    s.box(c,y+.13,-.01,r-l,.25,.075,red,ALUMINUM)
    s.box(c,y+1.02,-.06,r-l-.1,.065,.07,'#b9bab6',ALUMINUM)
    const k=i?l+.075:r-.075
    s.pipe([k,y+.82,.1],[k,y+1.3,.1],.016,'#c6c8c4',7)
    for(const q of [.84,1.28])s.pipe([k,y+q,.01],[k,y+q,.1],.013,'#c6c8c4',6)
  }
  s.box((a+b)/2,y+.012,-.02,b-a,.03,.42,'#a5a49c',ALUMINUM)
}

// The bronze marquee hangs from the diagonal wall. Its top is level while
// the ribbed soffit rises from the glass towards a deep front gutter.
function marquee(s:Section,detail:boolean){
  const {a,b,out:d}=canopy,p=s.at,g=s.g
  const hi=18.17,lip=17.83,low=17.52,dark='#463932',bronze='#62483b'
  g.quad(p(a,hi,0),p(a,hi,d),p(b,hi,d),p(b,hi,0),bronze,AGED_BRONZE,b-a,d)
  g.quad(p(b,low,.05),p(b,lip,d),p(a,lip,d),p(a,low,.05),dark,AGED_BRONZE,b-a,d)
  s.face(a,b,lip,hi,d,bronze,AGED_BRONZE,b-a,.4)
  g.quad(p(a,low,.05),p(a,hi,.05),p(a,hi,d),p(a,lip,d),bronze,AGED_BRONZE)
  g.quad(p(b,lip,d),p(b,hi,d),p(b,hi,.05),p(b,low,.05),bronze,AGED_BRONZE)
  if(!detail)return
  s.box((a+b)/2,hi+.02,d+.01,b-a+.07,.055,.08,'#735546',ALUMINUM)
  s.box((a+b)/2,lip+.015,d+.01,b-a+.07,.05,.07,'#3b302b',ALUMINUM)
  const n=11
  for(let i=0;i<=n;i++){
    const u=a+(b-a)*i/n
    s.box(u,(hi+lip)/2,d+.03,.042,hi-lip,.06,'#735546',ALUMINUM)
    s.box(u,hi+.035,d/2,.04,.05,d,'#54423a',ALUMINUM)
    const h=.11
    g.quad(p(u+.03,low-h*.2,.05),p(u+.03,lip-h,d-.06),p(u-.03,lip-h,d-.06),p(u-.03,low-h*.2,.05),'#392f2a')
    for(const k of [-1,1]){
      const q=[p(u+k*.03,low-h*.2,.05),p(u+k*.03,low+.02,.05),p(u+k*.03,lip+.01,d-.06),p(u+k*.03,lip-h,d-.06)] as const
      if(k>0)g.quad(q[3],q[2],q[1],q[0],'#43362f')
      else g.quad(q[0],q[1],q[2],q[3],'#43362f')
    }
    if(i%3===1&&i<n)s.post(u+(b-a)/n/2,17.655,d*.55,.09,.035,'#fff0cf',12,.09,LIGHT)
  }
}

function fascia(s:Section,w:number,detail:boolean,ends:[number,number]){
  const [l,r]=ends
  s.block(-l,w+r,top,eave,-.45,.4,concrete,EXPOSED)
  s.block(-l*.5,w+r*.5,eave,26.63,-.4,.16,concrete,EXPOSED)
  s.block(-l*.52,w+r*.52,26.63,flat+.08,-.3,.19,red,ALUMINUM)
  if(!detail)return
  s.box(w/2,flat+.085,-.06,w+.1,.045,.56,'#93434b',ALUMINUM)
  for(let u=.77;u<w;u+=1.55)s.pipe([u,26.37,.15],[u,26.37,.17],.035,'#6b6353',8)
  for(let u=3.1;u<w-1;u+=3.1)s.face(u-.005,u+.005,top,eave,.404,'#8e846f')
}

export function curtainWall(s:Section,film?:Section){
  const w=bend[0]-namePier.b,theta=Math.atan2(run[1],run[0]),detail=!!film
  const a=s.turn(namePier.b,glassV),b=s.turn(...bend,theta)
  lattice(a,film?.turn(namePier.b,glassV),w,southRibs.map(u=>u-namePier.b),[])
  lattice(b,film?.turn(...bend,theta),diagonal,eastRibs,entrances)
  for(const door of entrances)leaves(b,film?.turn(...bend,theta),door)
  marquee(b,detail)
  // Mitre at the convex fold. Each lip projects 40 cm from the glazing.
  const fold=.4*Math.tan(-theta/2)
  fascia(a,w,detail,[0,fold])
  fascia(b,diagonal,detail,[fold,0])
  if(!detail)return
  // Slim posts bear on the raised storefront stop at both entrances.
  const [x,z]=onGlass(7.27,.02)
  s.box(x,16.1,z,.14,2.9,.14,maroon,SANDED)
}
