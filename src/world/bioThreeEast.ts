import type {Section} from './construction'
import {ALUMINUM,CONCRETE,LIGHT,SANDED,shade} from './mesh'
import {balcony as K,bayTrio,coping,cornerPair,east as E,eastPosts,flashing,floor1,floor2,floor3,head1,head2,ledge,
  porchColumn,porchHead,sill2,soffit,terrace as T,terracePosts,type Hole,type P} from './bioThreePlan'
import {concrete,doors,downlight,eave,fill,green,guard,panels,parapet,plaster,plinth,reveal,ribbon,roofEdge,sash,trellis} from './bioThreeWall'
import {title} from './bioThreeLetters'

const quarter=Math.PI/2,span=E.s-E.n,bayStart=E.s-E.bayS,bayLength=E.bayS-E.bayN,out=E.bay-E.e

// Ring Mall front, read from south to north.
function mallFront(s:Section,detail:boolean,film?:Section){
  const t=s.turn(E.e,E.s,-quarter),mirror=([a,b]:P):P=>[span-b,span-a]
  const [door,win]=cornerPair,[winN,doorN]=[mirror(win),mirror(door)]
  const pair=(([a,b]:P,low:Partial<Hole>&{y:number}):Hole[]=>[{a,b,y:sill2,top:head2},{a,b,top:head1,...low}])
  const south=[...pair(door,{y:floor1-.02,kind:'open',top:10.57}),...pair(win,{y:8.5})]
  const north=[...pair(winN,{y:7.42}),...pair(doorN,{y:5.78,kind:'door'})]
  for(const [holes,a,b,foot] of [[south,0,bayStart,7.1],[north,bayStart+bayLength,span,5.3]] as [Hole[],number,number,number][]){
    panels(t,b,9.6,ledge-.1,holes,detail,a)
    plinth(t,b,foot,holes,detail,foot-1.4,[a?0:.08,a?.08:0],undefined,a)
    for(const h of holes)fill(t,h,detail)
  }
  // Side entrance set back under the building number.
  const entry=south[1]
  reveal(t,entry,1.25)
  doors(t,entry.a,entry.b,entry.y,entry.y+2.1,-1.25,detail,false)
  t.face(entry.a,entry.b,entry.y+2.1,entry.top,-1.25,shade(concrete,.7),SANDED)
  // The projecting bay has its own flat green coping below the ribbon.
  const b=s.turn(E.bay,E.bayS,-quarter),flip=([p,q]:P):P=>[bayLength-q,bayLength-p]
  const recess:Hole={a:E.bayS-K.a,b:E.bayS-K.b,y:floor1,top:K.head,kind:'open'}
  const holes=[...bayTrio.flatMap(w=>pair(w,{y:8.5})),recess,...bayTrio.map(flip).flatMap(w=>pair(w,{y:7.42}))]
  panels(b,bayLength,9.6,17.06,holes,detail)
  plinth(b,bayLength,5.5,holes,detail,4.2)
  for(const h of holes)fill(b,h,detail)
  b.block(-.05,bayLength+.05,17.04,17.14,-out-.05,.05,green,ALUMINUM)
  for(const [u,v,a] of [[E.e,E.bayS,0],[E.bay,E.bayN,Math.PI]]){
    const side=s.turn(u,v,a)
    panels(side,out,9.6,17.05,[],detail)
    plinth(side,out,a?5.3:7.1,[],detail,4.2,[0,0])
  }
  ribbon(t,span,eastPosts,detail,film?.turn(E.e,E.s,-quarter))
  balcony(b,recess,detail)
  if(!detail)return
  // Number and name between the two storeys at the south corner.
  title(t.turn(2.33),'519',.35,11.33,.205)
  title(t.turn(4.42),'BIOLOGICAL SCIENCES 3',2.64,11.33,.21)
}

function balcony(b:Section,h:Hole,detail:boolean){
  const d=E.bay-K.back,x=(h.a+h.b)/2
  reveal(b,h,d,0,concrete,false)
  // Upper gallery: full glazing and a door behind the woven guard.
  b.block(h.a-.1,h.b+.1,K.foot,floor2,-d,.28,concrete,SANDED)
  sash(b,h.a,h.b-1.1,floor2,K.head,-d,detail,4)
  doors(b,h.b-1.1,h.b,floor2,floor2+2.15,-d,detail,false)
  sash(b,h.b-1.1,h.b,floor2+2.15,K.head,-d,detail,1,.02)
  guard(b,h.a-.05,h.b+.05,floor2,.24,detail)
  // Lower entrance on the raised terrace.
  const back=b.turn(0,-d),entry:Hole={a:x-1,b:x+1,y:floor1,top:10.3,kind:'open'}
  const win=(a:number):Hole=>({a,b:a+1,y:8.5,top:10.3,deep:.2})
  const holes=[win(h.a+1),entry,win(h.b-2)]
  panels(back,h.b,9.6,K.foot,holes,detail,h.a,[])
  plinth(back,h.b,floor1-.1,holes,detail,floor1-.4,[-.01,-.01],undefined,h.a)
  fill(back,holes[0],detail);fill(back,holes[2],detail)
  reveal(back,entry,.3)
  doors(back,entry.a,entry.b,floor1,floor1+2.1,-.3,detail)
  sash(back,entry.a,entry.b,floor1+2.1,10.3,-.3,detail,2,.02)
  // Terrace with its trellis, posts and low concrete wall.
  const f=T.u-E.bay,l=E.bayS-T.a,r=E.bayS-T.b
  b.lid(l,r,-d,f,T.top,'#c8bfae',CONCRETE)
  b.face(l,r,5.4,T.top+.04,f,concrete,SANDED)
  for(const [u,a,v] of [[l,quarter,0],[r,-quarter,f]])b.turn(u,v,a).face(0,f,5.4,T.top+.04,0,concrete,SANDED)
  b.box((l+r)/2,T.top+.02,f-.1,r-l,.1,.24,concrete,SANDED)
  guard(b,l,r,T.top+.04,f-.1,detail,.8)
  for(const u of [l+.05,r-.05])guard(b.turn(u,0,quarter),0,f-.1,T.top+.04,0,detail,.8)
  for(const [u,v] of terracePosts)b.box(E.bayS-v,(T.top+T.canopy-.2)/2,u-E.bay,.62,T.canopy-.2-T.top,.62,concrete,SANDED)
  b.box(x,T.canopy-.3,2,r-l+.1,.24,.16,'#5d9c8b',ALUMINUM)
  trellis(b,l,r,.05,f+.1,T.canopy,detail)
  if(detail)for(const u of [h.a+1.6,x,h.b-1.6]){downlight(b,u,K.head,-.9);downlight(b,u,K.foot,-.9)}
}

// Plaza corner. The upper wall spans an open two-storey porch.
function plazaFront(s:Section,detail:boolean,film?:Section){
  const t=s.turn(E.flank,E.s),w=E.e-E.flank,p=E.porch-E.flank
  const holes:Hole[]=[[10.25,11.95],[14.17,15.81]].flatMap(([a,b]):Hole[]=>[{a,b,y:sill2,top:head2},{a,b,y:8.5,top:head1}])
  panels(t,p,porchHead,ledge-.1,[],detail)
  panels(t,w,9.6,ledge-.1,holes,detail,p)
  plinth(t,w,7.1,holes,detail,5.9,[.08,.08],undefined,p)
  for(const h of holes)fill(t,h,detail)
  ribbon(t,w,[[.12,.24],[5.35,.5],[9.1,.5],[12.95,.55],[w-.25,.5]],detail,film?.turn(E.flank,E.s))
  const d=E.s-E.back,flank=s.turn(E.flank,E.back,quarter)
  panels(flank,d,porchHead,ledge-.1,[],detail)
  ribbon(flank,d,[[.2,.4],[d-.12,.24]],detail)
  const inner=s.turn(E.porch,E.back,quarter)
  panels(inner,d,9.6,porchHead,[],detail)
  plinth(inner,d,7.1,[],detail,5.9,[0,.08])
  // Porch soffit, facing down.
  const q=s.at,y=porchHead
  s.g.quad(q(E.porch,y,E.back),q(E.porch,y,E.s),q(E.flank,y,E.s),q(E.flank,y,E.back),shade(concrete,.68),SANDED,p,d)
  // Rear wall also closes the tall slot beside the laboratory wing.
  const back=s.turn(26.45,E.back),l=E.porch-26.45,slot=E.flank-26.45
  const entry:Hole={a:5,b:9,y:floor1,top:10.4,kind:'open'},high:Hole={a:4.2,b:9.8,y:floor2+.2,top:head2,lights:4,deep:.2}
  panels(back,l,9.6,porchHead,[entry,high],detail)
  panels(back,slot,porchHead,coping-.06,[],detail)
  plinth(back,l,7.3,[entry],detail,5.9,[0,0])
  fill(back,high,detail);reveal(back,entry,.35)
  doors(back,6,8,floor1,floor1+2.15,-.35,detail)
  for(const [a,b] of [[5,6],[8,9]])sash(back,a,b,floor1,floor1+2.15,-.35,detail)
  sash(back,5,9,floor1+2.15,entry.top,-.35,detail,4,.02)
  s.post(porchColumn.u,6.9,porchColumn.v,porchColumn.r,porchHead-6.9,concrete,detail?24:10,porchColumn.r,SANDED)
  roofEdge(back,slot,detail)
  if(detail)for(const u of [31.4,34,36.6])downlight(s,u,porchHead,16.1)
}

function northFront(s:Section,detail:boolean,film?:Section){
  const t=s.turn(E.e,E.n,Math.PI),w=E.e-E.w
  // Only the top of this window clears the parapet of the lecture hall.
  const hole:Hole={a:1.24,b:2.59,y:12.95,top:head2}
  panels(t,w,12.1,ledge-.1,[hole],detail)
  fill(t,hole,detail)
  panels(t,.36,9.6,12.1,[],detail);plinth(t,.36,5.2,[],detail,4,[.08,0])
  const posts:P[]=[[.53,1.06],[2.8,.6],[9.1,.5],[12.35,.5],[15.6,.4],[18.8,.4],[22,.4],[25.2,.4],[w-.2,.4]]
  ribbon(t,w,posts,detail,film?.turn(E.e,E.n,Math.PI))
  const d=E.slot-E.n,west=s.turn(E.w,E.n,quarter)
  panels(west,d,9.6,ledge-.1,[],detail);plinth(west,d,6.6,[],detail,5,[0,0])
  ribbon(west,d,[[.2,.4],[d-.2,.4]],detail)
  const slot=s.turn(E.w+.06,E.slot,Math.PI)
  panels(slot,1.75,5.5,coping-.06,[],detail)
}

function eaves(s:Section,detail:boolean){
  const {e,n,s:d,w,flank:f,back,slot,eaveE:X,eaveN:N,eaveS:S,eaveW:W}=E
  eave(s,[[e,d],[e,n]],[[X,S],[X,N]],detail)
  eave(s,[[f,d],[e,d]],[[W,S],[X,S]],detail)
  eave(s,[[f,back],[f,d]],[[W,back],[W,S]],detail,[true,false])
  eave(s,[[e,n],[w,n]],[[X,N],[18.15,N]],detail)
  eave(s,[[w,n],[w,slot]],[[18.15,N],[18.15,slot-.9]],detail,[false,true])
  for(const [u,v,a,l] of [[e,d,-quarter,d-n],[f,d,0,e-f],[f,back,quarter,d-back],[e,n,Math.PI,e-w],[w,n,quarter,slot-n]]){
    const t=s.turn(u,v,a)
    t.face(0,l,flashing-.4,20.72,-.02,plaster,SANDED)
    parapet(t,l,20.7,coping,detail)
  }
}

// Third-floor rooms around the two glazed corners. The film shows blinds,
// lit ceilings and an inner corridor wall behind the dark mullions.
function rooms(s:Section){
  const a=30,b=E.e-.42,n=E.n+.42,d=E.s-.42,p=s.at,y=floor3+.02,h=soffit+.02
  s.lid(a,b,n,E.back,y,'#8f8a80',SANDED);s.lid(a,b,E.back,d,y,'#8f8a80',SANDED)
  s.g.quad(p(b,h,n),p(b,h,d),p(a,h,d),p(a,h,n),'#dcd9cd',SANDED,b-a,d-n)
  const core:P[]=[[a,n+4.2],[b-4.3,n+4.2],[b-4.3,d-4.2],[a,d-4.2]]
  s.edges(core,(t,_i,w)=>{
    t.face(0,w,y,h,0,'#cfc8b8',SANDED)
    for(let u=1.7;u<w-1.4;u+=3.4)t.face(u,u+.95,y,y+2.15,.012,'#8a6a49',SANDED)
  })
  s.turn(a,n,-quarter).turn(-(d-n)).face(0,d-n,y,h,0,'#cfc8b8',SANDED)
  // Party walls line up with the wide exterior piers.
  for(const v of [11.9,2.05,-6.85,-16.7])s.block(b-4.3,b,y,h,v-.07,v+.07,'#d3ccbd',SANDED)
  for(let v=n+1.4;v<d;v+=2.45)s.box(b-2,h-.02,v,1.2,.03,.55,'#fff3da',LIGHT)
  for(let u=a+1.6;u<b-4;u+=2.6)for(const v of [n+2,d-2])s.box(u,h-.02,v,.55,.03,1.2,'#fff3da',LIGHT)
  for(let v=n+1.8;v<d;v+=2.9)s.box(b-1,y+.74,v,.75,.05,1.6,'#a8835b',SANDED)
}

export function bioThreeEast(s:Section,detail:boolean,film?:Section){
  if(film)rooms(s)
  mallFront(s,detail,film)
  plazaFront(s,detail,film)
  northFront(s,detail,film)
  eaves(s,detail)
}
