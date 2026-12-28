import type {Section} from './construction'
import {ALUMINUM,GLASS,SANDED,SMOKED_GLASS,shade} from './mesh'
import {bays,east,half,lower,upper,west} from './merageTwoPlan'

// Sunlit plaster in photo 14 is (186,167,140) and shaded plaster in photo 17
// is (135,124,106). Their channel ratios agree and set the base colour.
export const plaster='#c9b598',joint='#a28f74',navy='#2b3350',metal='#dadad4',
  dark='#2d2b2d',tint='#39464d',brown='#3d2a21'

// One opening in a facade, measured from the left as seen from outside.
// A corner light has no jamb on the side where the glass turns.
export type Opening={a:number,b:number,y:number,top:number,stops:number[],rails:number[],
  corner?:'a'|'b',hood?:boolean}
// Photo 17 was taken 4.2 m from the wall. Its window frames lie almost flush,
// and the underside of each hood spans about 0.12 m, with its reflection in
// the glass below. Laser footprints widen such thin edges to 0.29 m.
export const reveal=.04,hoodOut=.12

export const even=(a:number,b:number,n:number)=>Array.from({length:n-1},(_,i)=>a+(b-a)*(i+1)/n)

// The repeating four-light window. The end bays stop at the building corner.
export function bayWindows(row:'upper'|'lower',side:'north'|'south'):Opening[]{
  const {y,top}=row==='upper'?upper:lower,rails=even(y,top,row==='upper'?2:3)
  return bays.map(c=>{
    const u0=Math.max(west,c-half),u1=Math.min(east,c+half),flip=side==='north'
    const at=(u:number)=>flip?east-u:u-west
    const [a,b]=flip?[at(u1),at(u0)]:[at(u0),at(u1)]
    const stops=[-1,0,1].map(k=>at(c+k*half/2)).filter(q=>q>a+.2&&q<b-.2).sort((p,q)=>p-q)
    return {a,b,y,top,stops,rails,hood:true,
      corner:a<.001?'a' as const:b>east-west-.001?'b' as const:undefined}
  })
}

// Rectangular wall with real openings. Each course is split only where a
// window interrupts it, so neighbouring sheets share exact edges.
export function pierce(s:Section,a:number,b:number,y:number,top:number,holes:Opening[],v=0,c=plaster,finish=SANDED){
  const cuts=[y,top,...holes.flatMap(h=>[h.y,h.top])].filter(q=>q>=y&&q<=top).sort((p,q)=>p-q)
  for(let i=1;i<cuts.length;i++){
    const lo=cuts[i-1],hi=cuts[i]
    if(hi-lo<.001)continue
    let x=a
    const row=holes.filter(h=>h.y<lo+.001&&h.top>hi-.001).sort((p,q)=>p.a-q.a)
    for(const h of row){
      if(h.a-x>.001)s.face(x,h.a,lo,hi,v,c,finish,h.a-x,hi-lo)
      x=Math.max(x,h.b)
    }
    if(b-x>.001)s.face(x,b,lo,hi,v,c,finish,b-x,hi-lo)
  }
}

// Painted inner face of the same wall, seen across a room through the glass.
export function lining(s:Section,a:number,b:number,y:number,top:number,holes:Opening[],v=reveal+.02){
  pierce(s.turn(0,0,Math.PI),-b,-a,y,top,holes.map(h=>({...h,a:-h.b,b:-h.a})),v,'#d8cebb')
}

export function under(s:Section,a:number,b:number,v:number,front:number,y:number,c:string,finish=SANDED){
  const p=s.at
  s.g.quad(p(a,y,v),p(b,y,v),p(b,y,front),p(a,y,front),c,finish,b-a,front-v)
}

export function glazed(s:Section,film:Section|undefined,h:Opening,detail:boolean,frame=metal){
  const {a,b,y,top,stops,rails,corner}=h,p=s.at,g=s.g,back=-reveal,d=reveal
  const l=corner==='a'?a+d:a,r=corner==='b'?b-d:b
  if(corner!=='a')g.quad(p(a,y,back),p(a,top,back),p(a,top,0),p(a,y,0),plaster,SANDED,d,top-y)
  if(corner!=='b')g.quad(p(b,y,0),p(b,top,0),p(b,top,back),p(b,y,back),plaster,SANDED,d,top-y)
  under(s,a,b,back,0,top,shade(plaster,.8).getStyle())
  s.lid(a,b,back,0,y,plaster,SANDED)
  if(film)film.face(l,r,y,top,back,'#8c9a9a',SMOKED_GLASS,stops.length+1,rails.length+1)
  else s.face(l,r,y,top,back,tint,GLASS,stops.length+1,rails.length+1)
  if(h.hood){
    // A thin projecting plate shades each window.
    const u0=corner==='a'?a-hoodOut:a-.04,u1=corner==='b'?b+hoodOut:b+.04
    s.block(u0,u1,top-.045,top+.015,-.01,hoodOut,metal,ALUMINUM)
  }
  if(!detail)return
  const mid=(y+top)/2,w=r-l-.004
  for(const u of [l+.032,r-.032])s.box(u,mid,back,.06,top-y,.085,frame,ALUMINUM)
  for(const u of stops)s.box(u,mid,back,.05,top-y,.075,frame,ALUMINUM)
  for(const q of [y+.03,top-.07])s.box((l+r)/2,q,back,w,.06,.085,frame,ALUMINUM)
  for(const q of rails)s.box((l+r)/2,q,back,w,.05,.065,frame,ALUMINUM)
}

// Navy sill course and the dark metal edge at the shoulder.
export function course(s:Section,a:number,b:number,y:number,h=.11,out=.045,c=navy){
  s.block(a,b,y-h,y,-.02,out,c,ALUMINUM)
}

// Narrow control joints fall on the bay centres. A level joint continues the
// window heads across the wall between them.
export function joints(s:Section,width:number,at:number[],bands:[number,number][],levels:number[],holes:Opening[]){
  const e=.006,v=.003
  for(const u of at)for(const [y,top] of bands)s.face(u-e,u+e,y,top,v,joint)
  for(const y of levels){
    let x=0
    for(const h of holes.filter(h=>Math.abs(h.top-y)<.05).sort((p,q)=>p.a-q.a)){
      if(h.a-.04-x>.05)s.face(x,h.a-.04,y-e,y+e,v,joint)
      x=h.b+.04
    }
    if(width-x>.05)s.face(x,width,y-e,y+e,v,joint)
  }
}
export const bayLines=(side:'north'|'south')=>bays.map(c=>side==='north'?east-c:c-west)
