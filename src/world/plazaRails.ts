import type {Section} from './construction'
import {ALUMINUM} from './mesh'
import {white,whiteSteel} from './plazaPlan'

// Sloped members have level cut ends and a continuous rectangular
// section. Use the exact height at the centre of each picket.
export function slope(s:Section,a:number,b:number,y:number,h:number,z:number,width:number,
  thickness:number,colour=whiteSteel){
  const {g,at}=s
  const u=z-width/2,v=z+width/2,d=y-thickness,e=h-thickness
  const p=at(a,y,u),q=at(a,y,v),r=at(b,h,v),t=at(b,h,u)
  const i=at(a,d,u),j=at(a,d,v),k=at(b,e,v),l=at(b,e,u)
  g.quad(p,q,r,t,colour,ALUMINUM)
  g.quad(l,k,j,i,colour)
  g.quad(i,p,t,l,colour,ALUMINUM)
  g.quad(k,r,q,j,colour,ALUMINUM)
  g.quad(j,q,p,i,colour,ALUMINUM)
  g.quad(l,t,r,k,colour,ALUMINUM)
}

export function railing(s:Section,a:number,b:number,y:number,h:number,z:number,detail:boolean,
  height=1.067){
  const length=b-a
  if(!detail){
    slope(s,a,b,y+height,h+height,z,.093,.129,white)
    return
  }
  slope(s,a,b,y+height,h+height,z,.091,.076,white)
  slope(s,a,b,y+.167,h+.167,z,.058,.061,whiteSteel)
  const sections=Math.ceil(length/1.762)
  const n=sections*Math.ceil(length/sections/.132)
  for(let k=0;k<n;k++){
    const x=a+k/n*length,base=y+(h-y)*k/n
    const anchor=k%(n/sections)===0
    const d=anchor?.053:.023
    const low=anchor?-.026:.152
    s.box(x,base+(height+low-.045)/2,z,d,height-low-.045,d,whiteSteel,ALUMINUM)
  }
}
