import type {Section} from './construction'
import {ALUMINUM,COATED_GLASS,FOYER,GLASS,LIGHT,LOUVER,SANDED} from './mesh'

export const cast='#cea770',shadow='#ae8d65',aluminium='#697072',frame='#3a4548'
export const soffit='#e0dbcb',steel='#555d60',white='#e9e8df'
export const side=Math.PI/2

type Pane={
  depth?:number; inset?:number; splits?:number[]; doors?:number[]; hue?:string; shades?:boolean
}
// Omit the back of the window where a real lobby, bridge or corridor
// occupies the space. Keep the same outer glass plane in both meshes.
export function curtain(s:Section,film:Section|undefined,a:number,b:number,lo:number,hi:number,n:number,
  {depth=0,inset=.085,splits=[],doors=[],hue='#64808a',shades=false}:Pane={}){
  const p=s.at,d=-inset,w=(b-a)/n
  const middle=(a+b)*.5
  if(inset>0){
    s.lid(a,b,d,0,lo,aluminium,ALUMINUM)
    s.lid(b,a,d,0,hi,shadow,SANDED)
    for(const [x,i,j] of [[a,d,0],[b,0,d]])s.g.quad(p(x,lo,i),p(x,hi,i),p(x,hi,j),p(x,lo,j),shadow,SANDED)
  }
  if(film){
    film.face(a,b,lo,hi,d,hue,COATED_GLASS,n,1)
    if(depth>inset){
      const lit=(Math.round(hi*4+a*7)+320)%5!==1
      const surface=lit?FOYER:0
      s.face(a,b,lo,hi,-depth,lit?'#a19a86':'#797b75',surface)
      s.lid(a,b,-depth,d,lo,'#665f58')
      s.lid(b,a,-depth,d,hi,soffit,surface)
      for(const [x,i,j] of [[a,-depth,d],[b,d,-depth]])
        s.g.quad(p(x,lo,i),p(x,hi,i),p(x,hi,j),p(x,lo,j),'#cbc3b1',surface)
      if(lit)for(const u of [middle-w,middle+w])
        s.lid(u+.48,u-.48,-depth*.86,-depth*.55,hi-.018,'#fff5df',LIGHT)
      if(shades){
        const k=(Math.round(a*21)+450)%n
        const h=hi-(hi-lo)*(.48+.18*(k%3))
        s.face(a+k*w,a+(k+1)*w,h,hi,d-.123,'#bcb9ab',LOUVER,1,(hi-h)*22)
      }
    }
  }else s.face(a,b,lo,hi,d,hue,GLASS,n,1)
  const cap=d+.043
  if(film)for(let i=0;i<=n;i++){
    const x=a+i*w
    s.face(x-.032,x+.032,lo,hi,cap,frame,ALUMINUM)
  }
  for(const h of [lo+.034,hi-.032,...splits])
    s.face(a,b,h-.032,h+.032,cap+.004,frame,ALUMINUM)
  for(const i of doors){
    const x=a+i*w,t=lo+2.344
    s.block(x,x+2*w,t,t+.106,cap,cap+.117,aluminium,ALUMINUM)
    s.face(x,x+2*w,lo,lo+.149,cap+.016,aluminium,ALUMINUM)
    for(const u of [x+.046,x+w-.041,x+w+.041,x+2*w-.046])
      s.box(u,(lo+t)/2,d+.07,.079,t-lo,.106,aluminium,ALUMINUM)
    if(film)for(const u of [x+w-.154,x+w+.154]){
      s.box(u,lo+1.133,d+.171,.026,.754,.04,white,ALUMINUM)
      for(const h of [.802,1.456])s.box(u,lo+h,d+.116,.027,.027,.117,white,ALUMINUM)
    }
  }
}

// The outside girders and the recessed light grey sill panels alternate
// in the north and south classroom bays. Only the south has sun blades.
export function bay(s:Section,film:Section|undefined,a:number,b:number,y:number,top:number,
  sun=false,panes=5,blind=false){
  const lo=y+.654,hi=top-.744
  s.face(a,b,y,lo,-.147,'#899596',ALUMINUM)
  const p=s.at
  for(const [x,u,v] of [[a,-.147,0],[b,0,-.147]])
    s.g.quad(p(x,y,u),p(x,lo,u),p(x,lo,v),p(x,y,v),cast,SANDED)
  curtain(s,film,a,b,lo,hi,panes,{inset:.262,depth:1.864,shades:blind})
  for(let j=1;j<panes;j++){
    const u=a+j*(b-a)/panes
    s.face(u-.015,u+.015,y,lo,-.128,frame)
    if(film&&j%2)s.face(u,u+(b-a)/panes,lo+.81,lo+.86,-.212,frame)
  }
  if(sun)for(const dy of [.294,.645,1.001]){
    const h=hi-dy
    s.block(a,b,h-.062,h,-.17,.36,frame,ALUMINUM)
  }
}

export function guard(s:Section,a:number,b:number,v:number,y:number,detail:boolean){
  const w=b-a
  s.box((a+b)/2,y+1.058,v,w,.054,.064,steel,ALUMINUM)
  s.box((a+b)/2,y+.085,v,w,.036,.055,steel)
  if(detail){
    const n=Math.ceil(w/.128)
    for(let j=0;j<=n;j++){
      const x=a+j*w/n,l=j%10===0?.024:.01
      for(const k of [1,-1])s.face(x-k*l,x+k*l,y+.082,y+1.043,v,aluminium,ALUMINUM)
    }
  }else for(let x=a;x<b;x+=1.35)s.box(x,y+.532,v,.052,1.061,.052,steel)
}
