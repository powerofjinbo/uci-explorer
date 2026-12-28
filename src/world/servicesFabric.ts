import type {Section} from './construction'
import {ALUMINUM,GLASS,LIGHT,SANDED} from './mesh'
import type {XY} from './surveySites'

export const plaster='#ded8cd',cream='#eee5d4',stone='#cdc2b4',bone='#e4ddcf'
export const coral='#a95d5e',redMetal='#a65552',burgundy='#703c3d',cmu='#918c8a'
export const silver='#a9a69d',trim='#39383d',frame='#272930',tint='#323d46',black='#27252a'
export const offwhite='#e1dbcf',roofMetal='#bcb8af'
export const right=Math.PI/2
export function side(s:Section,a:XY,b:XY){
  const x=b[0]-a[0],z=b[1]-a[1]
  return {t:s.turn(...a,Math.atan2(z,x)),w:Math.hypot(x,z)}
}

// Build the two continuous skins, then turn them only at the outline
// and at the actual openings. Back-to-back returns inside a long pier
// otherwise show up in oblique lighting as a joint at every window.
export function skin(t:Section,x:number,u:number,y:number,h:number,d:number,color:string,finish=SANDED){
  if(x>=u||y>=h)return
  t.g.quad(t.at(u,y,0),t.at(u,h,0),t.at(x,h,0),t.at(x,y,0),color,finish)
  t.g.quad(t.at(x,y,-d),t.at(x,h,-d),t.at(u,h,-d),t.at(u,y,-d),color,finish)
}

export function reveal(t:Section,x:number,u:number,y:number,h:number,d:number,color:string,finish=SANDED,hole=true){
  // Reverse the winding on an opening so the light catches the sill.
  const a=t.at(x,y,0),b=t.at(u,y,0),c=t.at(u,h,0),e=t.at(x,h,0)
  const l=t.at(x,y,-d),r=t.at(u,y,-d),q=t.at(u,h,-d),p=t.at(x,h,-d)
  for(const face of [[a,e,p,l],[r,q,c,b],[e,c,q,p],[l,r,b,a]]){
    const [a,b,c,d]=hole?face.reverse():face
    t.g.quad(a,b,c,d,color,finish)
  }
}

export type Bay=[start:number,end:number,sill:number,head:number,lights?:number]
// The wall returns perpendicular to both jambs. Isolate the sill flashings,
// including the folded drip across each outside reveal.
export function openings(t:Section,a:number,b:number,base:number,top:number,bays:Bay[],
                         detail:boolean,color=plaster,finish=SANDED,d=.262,glass=tint){
  let prev=a
  const fill=(x:number,u:number,y:number,h:number)=>{
    skin(t,x,u,y,h,d,color,finish)
  }
  reveal(t,a,b,base,top,d,color,finish,false)
  for(const [u,end,y,h,n=1] of bays){
    reveal(t,u,end,y,h,d,color,finish)
    fill(prev,u,base,top)
    fill(u,end,base,y)
    fill(u,end,h,top)
    const v=-Math.min(d-.054,.163)
    const m=(u+end)/2
    t.face(u,end,y,h,v,glass,GLASS,n)
    t.box(m,y,-.078,end-u+.049,.039,.222,silver,ALUMINUM)
    if(detail){
      t.box(m,y-.023,.028,end-u+.043,.034,.022,cream,ALUMINUM)
      for(const x of [u+.021,end-.021])
        t.box(x,(h+y)/2,v+.028,.04,h-y,.109,frame,ALUMINUM)
      for(let i=1;i<n;i++)t.box(u+i*(end-u)/n,(h+y)/2,v+.043,.046,h-y,.093,frame)
      for(const y0 of [y+.032,h-.033])
        t.box(m,y0,v+.041,end-u,.057,.093,trim,ALUMINUM)
    }
    prev=end
  }
  fill(prev,b,base,top)
}

export function scores(t:Section,start:number,end:number,heights:number[]){
  for(const h of heights){
    t.box((start+end)/2,h,.002,end-start,.014,.009,'#7d746c')
    t.box((start+end)/2,h-.011,.005,end-start,.009,.008,offwhite)
  }
}

// Ordinary boxed trim has an unlit underside. These diffusers emit from
// the lower face as well as the exposed edges of the fixture.
export function lens(t:Section,u:number,h:number,v:number,w:number,rise:number,d:number,color:string){
  t.g.box(...t.at(u,h,v),w,rise,d,color,t.grid.angle,LIGHT,1,1,false)
  const y=h-rise/2,x=u-w/2,b=u+w/2,z=v-d/2,q=v+d/2
  t.g.quad(t.at(x,y,z),t.at(b,y,z),t.at(b,y,q),t.at(x,y,q),color,LIGHT)
}
