import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,BUFF_BLOCK,MEMBRANE, CHECK_TILE, SANDED} from './mesh'
import {outlineAt,type XY} from './surveySites'
import {near,ringLanding,ringArc,right,lastBay,terraceY,third} from './studentSouthPlan'
import {ink,baseboard,capstone,straw,cream,graphite,tile,sconce,steelRail} from './studentDetails'
import {arcade,shopfront} from './studentStorefront'
import {mallTower} from './studentVault'

const floor=terraceY,top=4.158,ledge=4.422
const corner=ringArc(0)[0]
const arcLength=14*.70353
function radius(t:number){
  const a=.08841+.70353*t
  return [Math.cos(a),-Math.sin(a)]
}
function along(s:Section,t:number){
  return s.turn(...ringArc(t),-Math.PI/2-.08841-t*.70353)
}

// Continuous curved edge, including the reveals and soffits of the three
// bays. Offsets follow the local radius rather than an averaged tangent.
function curvedFront(s:Section,detail:boolean,text?:Inscriptions){
  const pt=(t:number,y:number,d:number)=>{
    const [x,z]=ringArc(t),[c,b]=radius(t)
    return s.at(x+d*c,y,z+d*b)
  }
  const opening=floor+2.733
  const belt=(a:number,b:number,low:number,hi:number,d:number,z:number,finish:string,m:number,n:number)=>{
    for(let j=0;j<n;j++){
      const l=a+j*(b-a)/n,r=l+(b-a)/n
      const w=(r-l)*arcLength
      s.g.quad(pt(l,low,z),pt(l,hi,z),pt(r,hi,z),pt(r,low,z),finish,m,w,hi-low)
      s.g.quad(pt(r,low,d),pt(r,hi,d),pt(l,hi,d),pt(l,low,d),finish,m,w,hi-low)
      s.g.quad(pt(l,hi,z),pt(l,hi,d),pt(r,hi,d),pt(r,hi,z),finish,SANDED)
      s.g.quad(pt(l,low,d),pt(l,low,z),pt(r,low,z),pt(r,low,d),capstone,SANDED)
    }
    for(const [t,v,q] of [[a,z,d],[b,d,z]]){
      s.g.quad(pt(t,low,q),pt(t,hi,q),pt(t,hi,v),pt(t,low,v),finish,m,z-d,hi-low)
    }
  }
  belt(0,1,opening,4.34,-.894,0,straw,BUFF_BLOCK,detail?24:9)
  belt(0,1,4.34,ledge,-.375,.03,cream,SANDED,detail?24:9)
  const width=.0476
  for(let j=0;j<=3;j++){
    const l=Math.max(0,j/3-width),r=Math.min(1,j/3+width)
    belt(l,r,floor-.117,floor+.673,-.975,0,baseboard,BUFF_BLOCK,2)
    belt(l,r,floor+.673,opening,-.975,0,straw,BUFF_BLOCK,2)
    if(!detail||j===3)continue
    if(j)sconce(along(s,j/3),0,floor+2.877)
    const next=(j+1)/3-width
    for(let k=0;k<10;k++){
      const a=r+(next-r)*k/10,b=a+(next-r)/10
      const t=opening+.307
      s.g.quad(pt(a,opening,.013),pt(a,t,.013),pt(b,t,.013),pt(b,opening,.013),tile,CHECK_TILE,2,2)
    }
  }
  if(text){
    for(const [t,str,w] of [[.67,'STUDENT',1.803],[.483,'CENTER',1.628],[.302,'SOUTH',1.344]] as const){
      const f=along(s,t)
      text.put(f.at(0,3.183,.016),f.grid.angle,str,w,.351,'#473833')
    }
  }
}

function landing(s:Section,detail:boolean){
  s.g.cap(outlineAt(s.grid,ringLanding),[],top,'#ae9a87',MEMBRANE)
  s.edges(ringLanding,(e,i,w)=>{
    if(i===0||i===ringLanding.length-1)return
    e.block(0,w,top-.288,top,-.651,0,capstone)
    if(i<10||i===11)return
    if(i===10){
      e.box(w/2,4.212,-.178,w,.298,.34,straw,BUFF_BLOCK)
      return
    }
    if(detail)steelRail(e,w,top,-.117)
  })
  const bridge:XY[]=[[right,19.262],[81.654,19.68],[84.747,22.976],[81.36,26.364],[right,26.364]]
  s.g.cap(outlineAt(s.grid,bridge),[],third,capstone)
  s.edges(bridge,(e,i,w)=>{
    e.block(0,w,third-.318,third,-.301,0,capstone)
    if(i>0&&i!==2)return
    e.block(0,w,third,third+.829,-.252,0,straw,BUFF_BLOCK)
    if(detail)steelRail(e,w,third+.829,-.111,true,.319)
  })
  s.block(right,81.36,third-.301,third,19.662,26.348,capstone)
  for(const [x,z] of [[79.258,20.11],[81.005,26.01]]){
    s.box(x,4.052,z,.706,9.184,.714,straw,BUFF_BLOCK)
    if(detail)for(const y of [.161,3.828,8.222])s.box(x,y,z,.733,.071,.735,graphite,ALUMINUM)
  }
}

export function ringArcade(s:Section,detail:boolean,text?:Inscriptions){
  const w=corner-lastBay
  const terrace=s.turn(corner,near,Math.PI)
  arcade(terrace,w,5,floor,4.124,detail,1.054,.983)
  terrace.box(w/2,4.157,-.49,w,.11,1.069,cream)
  terrace.box(w/2,2.981,-1.951,w,1.493,1.885,capstone,BUFF_BLOCK)
  const store=s.turn(right,10.16,Math.PI)
  shopfront(store,0,right-lastBay,floor,2.622,0,12,detail,6,ink)
  const side=s.turn(right,19.04,-Math.PI/2)
  shopfront(side,0,8.997,floor,2.714,0,8,detail,2,ink)
  side.block(0,8.991,2.714,3.965,-.298,0,straw,BUFF_BLOCK)
  s.block(lastBay,right,2.619,3.91,10.16,11.114,straw,BUFF_BLOCK)
  curvedFront(s,detail,text)
  landing(s,detail)
  mallTower(s,detail)
  const tower=s.turn(87.652,13.682,Math.PI/4)
  const sign=tower.turn(4.523,0,Math.PI)
  sign.box(2.261,3.333,.089,4.218,1.942,.207,ink,ALUMINUM)
  sign.box(2.261,3.333,.197,4.101,1.796,.026,'#292936')
  text?.put(sign.at(2.261,3.347,.225),sign.grid.angle,'UC IRVINE',2.716,.487,'#b2b6c2')
}
