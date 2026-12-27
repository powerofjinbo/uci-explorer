import type {Section} from './construction'
import {ALUMINUM,EXPOSED,GLASS,LIGHT,PLINTH_BLOCK,SANDED,shade} from './mesh'
import {course,eave,grade,head1,head2,plinth,sill1,sill2,soffit} from './croulPlan'

// The tan block is matched against the grey pier in the same photograph.
// The sunlit wing divided by the parallel grey pier in photos 0 and 6
// gives linear R/G 1.16–1.19, B/G .88–.90 after cancelling the light.
export const tan='#b6a697',split='#918d86',ashlar='#b3b0a9',cast='#d8ccb2'
export const maroon='#5b2427',red='#7d3038',concrete='#c3b79e',tint='#33474c'
export const steel='#4a4745',door='#7c4238'

// Openings share a recess running from the base course to the second
// floor head. The lower light can be blank, glazed, or an outside door.
export type Bay={a:number,b:number,lights:number,low?:'window'|'blank'|'door',
  leaf?:[a:number,b:number],deep?:number}

const slot=.205,rebate=.115

export function jambs(s:Section,a:number,b:number,y:number,top:number,front:number,back:number,c:string,finish=PLINTH_BLOCK){
  const p=s.at,g=s.g,d=front-back
  g.quad(p(a,y,back),p(a,top,back),p(a,top,front),p(a,y,front),c,finish,d,top-y)
  g.quad(p(b,y,front),p(b,top,front),p(b,top,back),p(b,y,back),c,finish,d,top-y)
  g.quad(p(a,top,back),p(b,top,back),p(b,top,front),p(a,top,front),shade(c,.76),finish,b-a,d)
}

// Aluminium grid with a single rail at sixty percent of the height.
export function grid(s:Section,a:number,b:number,y:number,top:number,v:number,n:number,detail:boolean){
  s.face(a,b,y,top,v,'#889ca6',GLASS,n)
  const rail=y+(top-y)*.602,w=b-a,x=(a+b)/2
  if(!detail)return
  for(let j=0;j<=n;j++){
    const edge=j===0||j===n
    const u=j===0?a+.033:j===n?b-.033:a+w*j/n
    s.box(u,(y+top)/2,v+.037,edge?.066:.052,top-y,.084,maroon,ALUMINUM)
  }
  for(const h of [y+.034,rail,top-.034])s.box(x,h,v+.043,w-.05,h===rail?.05:.068,.09,maroon,ALUMINUM)
}

function sill(s:Section,a:number,b:number,y:number,v:number,detail:boolean){
  // The casting carries back under the glazing rebate. Its outside
  // projection alone would leave an open slot seen from the gallery.
  const lip=.12
  s.box((a+b)/2,y-.0475,v+(lip-rebate)/2,b-a-.006,.095,lip+rebate,cast,SANDED)
  if(!detail)return
  const n=Math.round((b-a)/.91)
  for(let j=1;j<n;j++)s.face(a+(b-a)*j/n-.004,a+(b-a)*j/n+.004,y-.091,y-.005,v+lip+.001,'#9b9079')
}

export function doors(s:Section,a:number,b:number,y:number,v:number,pair:boolean,detail:boolean){
  const top=y+2.13,high=y+2.985,w=b-a,x=(a+b)/2
  s.face(a,b,top,high,v-.012,tint,GLASS,pair?2:1)
  s.face(a,b,y,top,v,door,ALUMINUM)
  for(const u of [a+.04,b-.04])s.box(u,(y+high)/2,v+.044,.08,high-y,.13,maroon,ALUMINUM)
  for(const h of [top+.03,high-.03])s.box(x,h,v+.045,w,.074,.13,maroon,ALUMINUM)
  if(pair)s.box(x,(top+high)/2,v+.035,.055,high-top,.09,maroon,ALUMINUM)
  if(!detail)return
  const n=pair?2:1,leaf=(w-.16)/n
  for(let j=0;j<n;j++){
    const c=a+.08+leaf*(j+.5)
    s.face(c-leaf*.24,c+leaf*.24,y+1.03,y+1.86,v+.011,tint,GLASS)
    for(const u of [-1,1])s.box(c+u*leaf*.255,y+1.445,v+.016,.032,.88,.026,maroon,ALUMINUM)
    for(const h of [1.015,1.875])s.box(c,y+h,v+.016,leaf*.53,.034,.026,maroon,ALUMINUM)
    const side=pair?(j?-1:1):1
    s.box(c+side*leaf*.4,y+.98,v+.055,.036,.34,.052,'#b7b5af',ALUMINUM)
    s.box(c,y+.13,v+.012,leaf*.88,.2,.014,'#6d3a32',ALUMINUM)
  }
  s.box(x,y+.012,v+.1,w,.025,.34,'#a9a79f',ALUMINUM)
  // Hooded down light on the panel above the transom.
  s.box(a+.42,high+.27,v+.16,.5,.15,.3,steel,ALUMINUM)
  s.box(a+.42,high+.188,v+.17,.4,.014,.21,'#fff0d2',LIGHT)
}

// Lower two storeys. All masonry stops at the cast third-floor course.
export function masonry(s:Section,w:number,bays:Bay[],detail:boolean,foot=grade-.55,top=course-.12){
  const wall=(a:number,b:number,y:number,h:number,v=0,c=tan)=>{
    if(b-a>.004&&h-y>.004)s.face(a,b,y,h,v,c,PLINTH_BLOCK,b-a,h-y)
  }
  const base=(a:number,b:number,v=.035)=>{
    if(b-a<.004)return
    s.block(a,b,foot,grade+.13,v-.12,v+.045,concrete,EXPOSED)
    s.block(a,b,grade+.13,plinth,v-.12,v,split,EXPOSED)
    if(!detail)return
    // Pitched-face units catch grazing light at their four bed joints.
    for(let j=1;j<4;j++)s.face(a,b,grade+.13+j*.2-.006,grade+.13+j*.2+.006,v+.003,'#706d67')
    const n=Math.floor((b-a)/.4064)
    for(let j=0;j<4;j++)for(let i=0;i<n;i++){
      const k=(i*37+j*53+Math.round(a*19))%11
      if(k%3===1)continue
      const u=a+.03+(i+.5*(j%2))*.4064
      if(u+.35>b)continue
      const y=grade+.142+j*.2
      s.box(u+.18,y+.093,v+.011,.3,.13,.028+.0035*k,shade(split,.94+.012*k),EXPOSED)
    }
  }
  let edge=0
  for(const bay of [...bays].sort((p,q)=>p.a-q.a)){
    const {a,b,lights,low='window',deep=slot}=bay
    wall(edge,a,plinth,top)
    base(edge,a)
    wall(a,b,head2,top)
    const back=-deep,pane=back-rebate
    const start=low==='window'?plinth:grade-.05
    jambs(s,a,b,start,head2,0,pane,tan)
    if(low==='window'){
      base(a,b,deep>.4?.035-deep+.2:.035)
      s.lid(a,b,back,.035,plinth,split)
      wall(a,b,plinth,sill1,back)
      wall(a,b,head1,sill2,back)
      jambs(s,a,b,sill1,head1,back,pane,tan)
      grid(s,a,b,sill1,head1,pane,lights,detail)
      sill(s,a,b,sill1,back,detail)
    }else{
      base(a,b,back+.035)
      if(low==='door'&&bay.leaf){
        const [l,r]=bay.leaf,lintel=grade+3
        wall(a,l,plinth,sill2,back)
        wall(r,b,plinth,sill2,back)
        wall(l,r,lintel,sill2,back)
        s.block(l,r,foot,grade+.006,pane-.1,back+.1,concrete,EXPOSED)
        doors(s,l,r,grade+.01,back+.05,r-l>1.5,detail)
      }else wall(a,b,plinth,sill2,back)
    }
    grid(s,a,b,sill2,head2,pane,lights,detail)
    sill(s,a,b,sill2,back,detail)
    edge=b
  }
  wall(edge,w,plinth,top)
  base(edge,w)
  if(detail&&w>9)for(let u=6.2;u<w-1;u+=9.3){
    if(bays.some(p=>u>p.a-.1&&u<p.b+.1))continue
    s.face(u-.004,u+.004,plinth,top,.003,'#837868')
  }
}

// The set-back top storey is one continuous ribbon. Paired frames mark
// structural bays, with a narrow and a wide light between each pair.
export function ribbon(s:Section,w:number,posts:number[],detail:boolean,corners:[boolean,boolean]=[false,false]){
  const v=-.115,lo=course+.045,hi=soffit+.035
  s.box(w/2,course-.045,-.03,w+.12,.15,.21,cast,SANDED)
  s.face(0,w,lo-.02,hi,v,tint,GLASS,Math.max(1,Math.round(w/1.55)))
  const h=hi-lo,y=(hi+lo)/2,rail=course+1.21
  for(const u of posts)s.box(u,y,v+.05,.205,h,.15,maroon,ALUMINUM)
  if(!detail)return
  for(let u=.92;u<w-.1;u+=.92)s.face(u-.004,u+.004,course-.115,course+.024,.0765,'#9b9079')
  for(const q of [lo+.025,rail,hi-.035])s.box(w/2,q,v+.045,w,q===rail?.05:.062,.1,maroon,ALUMINUM)
  const stops=[0,...posts,w]
  for(let i=0;i<stops.length-1;i++){
    const a=stops[i],b=stops[i+1]
    if(b-a<1.05)continue
    const left=i===0&&corners[0],right=i===stops.length-2&&corners[1]
    const u=left?a+.91:right?b-.91:a+(b-a)*(i%3===1?.335:.665)
    s.box(u,y,v+.05,.056,h,.105,maroon,ALUMINUM)
  }
}

// One mitred strip of roof overhang between a wall and its outer lip.
export function overhang(s:Section,inner:[number,number][],outer:[number,number][],detail:boolean){
  const [a,b]=inner,[c,d]=outer,p=s.at,under=soffit,lip=soffit+.055
  const g=s.g
  g.quad(p(a[0],eave,a[1]),p(c[0],eave,c[1]),p(d[0],eave,d[1]),p(b[0],eave,b[1]),concrete,EXPOSED)
  g.quad(p(b[0],under,b[1]),p(d[0],lip,d[1]),p(c[0],lip,c[1]),p(a[0],under,a[1]),shade(concrete,.8),EXPOSED)
  const t=s.turn(c[0],c[1],Math.atan2(d[1]-c[1],d[0]-c[0])),w=Math.hypot(d[0]-c[0],d[1]-c[1])
  t.face(0,w,lip,eave,0,concrete,EXPOSED)
  t.box(w/2,eave-.012,-.03,w,.034,.092,'#d3c8b0',SANDED)
  if(!detail)return
  // Form joints on the soffit line up with the tapered cantilevers.
  const n=Math.max(1,Math.round(w/3.1)),e=.006
  for(let i=1;i<n;i++){
    const m=(k:[number,number],q:[number,number],f:number):[number,number]=>[k[0]+(q[0]-k[0])*f,k[1]+(q[1]-k[1])*f]
    const f=i/n,q=e/w
    const i0=m(a,b,f-q),i1=m(a,b,f+q),o0=m(c,d,f-q),o1=m(c,d,f+q)
    g.quad(p(i1[0],under-.004,i1[1]),p(o1[0],lip-.004,o1[1]),p(o0[0],lip-.004,o0[1]),p(i0[0],under-.004,i0[1]),'#887d69')
  }
}
