import {ALUMINUM,GLASS,LOUVER,MEMBRANE,SMOKED_GLASS,type Batch} from './mesh'
import {Section} from './construction'
import type {XY} from './surveySites'
export const white='#f0e9d9',cream='#e6dbc4',stucco='#d7c192',bronze='#423c39',rail='#476561'
export const coping='#d6d3c6',pebble='#9d968a'
export type Detail={near:boolean;film?:Batch}
export const sheet=(s:Section,d:Detail)=>d.film?new Section(d.film,s.grid):undefined
export type Height=(u:number,v:number)=>number

// A depth-bearing glazed opening in a wall. Side plates close the reveal
// and project beyond the glass. The transparent layer is used only near.
export function lights(s:Section,d:Detail,a:number,b:number,y:number,h:number,
    n:number,depth=.166,transom?:number,colour=bronze,shade='#4c5653') {
  const film=sheet(s,d)
  const pitch=(b-a)/n
  if(film){
    s.face(a,b,y,h,-depth-.257,shade)
    for(let j=0;j<n;j++){
      const u=a+j*pitch
      const drop=(h-y)*(.38+.482*Math.abs(Math.cos(u*1.453)))
      s.face(u,u+pitch,h-drop,h,-depth-.178,'#9a9482',LOUVER,1,Math.ceil(drop*1.627))
      s.face(u,u+pitch,h-drop-.039,h-drop,-depth-.176,'#625946')
    }
    film.face(a,b,y,h,-depth,shade,SMOKED_GLASS,n)
  } else s.face(a,b,y,h,-depth,shade,GLASS,n)
  if(!d.near)return
  for(let j=0;j<=n;j++){
    const x=a+j*pitch
    s.block(x-.024,x+.024,y,h,-depth-.218,-depth+.025,colour,ALUMINUM)
  }
  for(const t of [y,h-.04])s.block(a,b,t,t+.04,-depth-.222,-depth+.036,colour,ALUMINUM)
  s.block(a-.026,b+.026,y-.041,y,-depth-.013,.038,'#bbad99',ALUMINUM)
  if(transom!==undefined)s.block(a,b,transom-.028,transom+.028,-depth-.116,-depth+.042,colour,ALUMINUM)
}

export function roofGrid(s:Section,U:number[],V:number[],height:Height,tint:string,soffit:number,material=MEMBRANE){
  const p=(u:number,v:number)=>s.at(u,height(u,v),v)
  for(let i=1;i<U.length;i++)for(let j=1;j<V.length;j++){
    const x=U[i-1],u=U[i],z=V[j-1],v=V[j]
    s.g.quad(p(x,z),p(x,v),p(u,v),p(u,z),tint,material,u-x,v-z)
  }
  const left=U[0],right=U[U.length-1],front=V[0],back=V[V.length-1]
  const w=s.at
  s.g.quad(w(left,soffit,front),w(right,soffit,front),w(right,soffit,back),w(left,soffit,back),cream)
  const wall=(a:number,b:number,c:number,e:number)=>
    s.g.quad(w(c,soffit,e),p(c,e),p(a,b),w(a,soffit,b),coping)
  for(let j=1;j<V.length;j++){
    wall(left,V[j-1],left,V[j])
    wall(right,V[j],right,V[j-1])
  }
  for(let i=1;i<U.length;i++){
    wall(U[i],front,U[i-1],front)
    wall(U[i-1],back,U[i],back)
  }
}

export function pipeRail(s:Section,a:number,b:number,y:number,v:number,near:boolean){
  const n=Math.ceil((b-a)/1.622)
  s.block(a,b,y+1.051,y+1.129,v-.043,v+.043,rail,ALUMINUM)
  if(!near)return
  for(let j=0;j<=n;j++)s.box(a+j*(b-a)/n,y+.529,v,.049,1.064,.052,rail,ALUMINUM)
  for(const h of [.132,.307,.485,.657,.84])s.box((a+b)/2,y+h,v,b-a,.023,.028,rail,ALUMINUM)
  for(let x=a+.162;x<b;x+=.162)s.box(x,y+.584,v,.016,.937,.019,rail,ALUMINUM)
}

export function roofUnit(s:Section,d:Detail,x:number,z:number,y:number,w:number,l:number,h:number) {
  const t=s.turn(x,z)
  t.box(0,y+.089,0,w+.135,.227,l+.13,'#5b5c56')
  t.block(-w*.5,w*.5,y+.196,y+h,-l*.5,l*.5,'#adaea6',ALUMINUM)
  t.box(0,y+h+.037,0,w+.072,.074,l+.078,'#cccbbd',ALUMINUM)
  if(!d.near)return
  for(const sign of [0,1]){
    const v=t.turn(0,0,sign*Math.PI)
    v.face(-.44*w,.44*w,y+.243,y+h-.062,l*.5+.004,'#5a6261',LOUVER,2,1)
  }
  t.post(0,y+h+.064,0,.314,.052,'#585c58',12)
  for(const x of [-.174,-.087,0,.087,.174])t.box(x,y+h+.119,0,.014,.012,.478,'#aaafa7')
}

export function skin(s:Section,p:XY[],low:number,high:number,paint=cream){
  s.edges(p,(t,_,l)=>t.face(0,l,low,high,0,paint))
}
