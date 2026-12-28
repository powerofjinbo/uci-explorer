import {Section} from './construction'
import {ALUMINUM,GLASS,PLINTH_BLOCK,SMOKED_GLASS,type Batch} from './mesh'

export const stone='#cfa893',silver='#bebbb6'
const trim='#7d827e',dark='#395554'
export function blockwork(t:Section,a:number,b:number,lo:number,hi:number){
  if(b>a&&hi>lo)t.face(a,b,lo,hi,0,stone,PLINTH_BLOCK)
}

// Split-face lintels project in two courses. The main field is dressed
// eight-inch block. Stagger the vertical joints in the second course.
export function lintel(t:Section,a:number,b:number,y:number,near:boolean){
  const hue='#b3917d'
  t.block(a,b,y,y+.403,-.061,.034,hue,PLINTH_BLOCK)
  if(!near)return
  const n=Math.max(2,Math.round((b-a)/.4064)),unit=(b-a)/n
  const p=t.at
  for(let j=0;j<2;j++)for(let i=0;i<n+j;i++){
    const x=Math.max(a,a+(i-j*.5)*unit)+.006,r=Math.min(b,a+(i+1-j*.5)*unit)-.006
    const h=y+.2032*j+.006,k=h+.186
    const ridge=.052+.034*((i*13+j*17)%7)/6
    const m=x+(.37+.043*(i%6))*(r-x)
    const c=i%4===2?'#b28d77':'#bf9b85'
    t.g.quad(p(x,h,.035),p(m,h,ridge),p(m,k,ridge+.006),p(x,k,.037),c,PLINTH_BLOCK)
    t.g.quad(p(m,h,ridge),p(r,h,.035),p(r,k,.038),p(m,k,ridge+.006),c,PLINTH_BLOCK)
  }
}

function blinds(t:Section,x:number,w:number,y:number,h:number,seed:number){
  const color=['#97bcb6','#a3cac0','#9bcbc6','#b2d6cb'][seed%4]
  t.face(x,x+w,y,h,-.443,'#314c52')
  if(seed%13===4){
    t.face(x,x+w,y,y+.524,-.406,'#556b62')
    t.box(x+w*.74,(y+h)/2,-.412,.108,h-y,.067,'#455458')
    return
  }
  const n=Math.ceil(w/.112),dx=w/n
  const p=t.at
  for(let i=0;i<n;i++){
    const a=x+i*dx,r=a+dx*.976
    const end=-.261-(seed%3)*.017
    t.g.quad(p(a,y,-.323),p(r,y,end),p(r,h,end),p(a,h,-.323),i%4?color:'#91b6b0')
  }
  t.box(x+w/2,h-.043,-.261,w,.076,.082,silver,ALUMINUM)
}

function pane(t:Section,film:Batch|undefined,a:number,b:number,y:number,h:number,seed:number){
  if(!film){
    t.face(a,b,y,h,-.084,seed%13===4?'#39616c':'#659895',GLASS)
    return
  }
  new Section(film,t.grid).face(a,b,y,h,-.084,'#95c8bf',GLASS)
  blinds(t,a,b-a,y,h,seed)
}

// Continuous sea-green spandrels turn the east corner. Only the vision
// lights are transparent. Stack joints and transoms have separate profiles.
export function ribbon(t:Section,a:number,b:number,y:number,n:number,seed:number,film?:Batch){
  const dx=(b-a)/n,w=b-a,k=y+3.213
  t.face(a,b,y,y+.891,-.038,'#699d9e',ALUMINUM)
  const fascia=y<6?y+3.422:y+3.671
  t.block(a,b,k,fascia,-.315,.029,silver,ALUMINUM)
  t.face(a,b,fascia-.059,fascia-.002,.034,trim)
  for(let i=0;i<n;i++){
    const x=a+i*dx
    pane(t,film,x,x+dx,y+.891,k,seed+i)
    if(!film)continue
    t.face(x,x+dx,y+2.744,k,-.127,'#78aaa8',GLASS)
    if((seed+i)%9===5){
      t.box(x+dx*.5,y+.675,.02,dx-.089,.158,.119,trim,ALUMINUM)
      t.box(x+dx*.5,y+.687,.086,dx-.118,.063,.03,'#c9ceca',ALUMINUM)
    }
  }
  for(let i=0;i<=n;i++){
    const x=a+i*dx
    t.box(x,(k+y)/2,-.032,i===0||i===n?.078:.048,k-y,.137,silver,ALUMINUM)
  }
  for(const h of [y,y+.891,y+2.744,k])t.box((a+b)*.5,h,-.016,w,.057,.143,silver,ALUMINUM)
  t.box((a+b)*.5,y-.162,-.094,w,.312,.24,'#a7aaa9',ALUMINUM)
}

export type Opening=[centre:number,width:number,kind?:'steel'|'double'|'glass']
export function punched(t:Section,film:Batch|undefined,w:number,low:number,high:number,
                        sill:number,head:number,bays:Opening[]){
  let prev=0
  for(const [x,width,kind] of bays){
    const a=x-width/2,b=x+width/2
    const bottom=kind?(kind==='glass'?4.045:.368):sill
    blockwork(t,prev,a,low,high)
    blockwork(t,a,b,low,bottom)
    blockwork(t,a,b,head,high)
    lintel(t,a-.196,b+.196,head,!!film)
    prev=b
    for(const p of [a,b])t.box(p,(bottom+head)/2,-.111,.065,head-bottom,.237,silver,ALUMINUM)
    t.box(x,head-.027,-.094,width,.067,.224,trim,ALUMINUM)
    t.box(x,bottom+.027,-.092,width,.059,.231,silver,ALUMINUM)
    const s=t.turn(0,-.112)
    if(kind==='steel'||kind==='double'){
      s.block(a,b,bottom,head,-.087,.051,'#a1a6ab',ALUMINUM)
      if(kind==='double')s.face(x-.012,x+.012,bottom,head,.054,trim)
      if(film){
        const hx=kind==='double'?x-.09:b-.129
        s.box(hx,bottom+.976,.095,.139,.032,.093,dark)
      }
    }else{
      pane(s,film,a,b,bottom,head,Math.floor(100+x*7))
      if(!film)continue
      if(kind==='glass'){
        s.box(x,(bottom+head)/2,-.019,.071,head-bottom,.189,silver,ALUMINUM)
        s.box(x,bottom+.912,.048,width,.093,.094,silver,ALUMINUM)
      }else{
        s.box(x,bottom+.073,-.008,width,.088,.193,silver,ALUMINUM)
      }
    }
  }
  blockwork(t,prev,w,low,high)
}

export function drain(t:Section,x:number,y:number,low:number){
  t.box(x,(y+low)/2,.089,.163,y-low,.196,trim,ALUMINUM)
  t.box(x,y-.112,.173,.354,.374,.346,'#cfcac0',ALUMINUM)
  t.box(x,y+.084,.177,.372,.041,.368,'#d4d3ce',ALUMINUM)
  for(let h=low+.41;h<y-.48;h+=2.64)t.box(x,h,.116,.207,.047,.198,silver,ALUMINUM)
}

export function entryGlass(t:Section,film:Batch|undefined,x:number,w:number,lo:number,hi:number){
  const glass=film?new Section(film,t.grid):t
  glass.face(x,x+w,lo,hi,-.089,'#557a81',film?SMOKED_GLASS:GLASS)
}
