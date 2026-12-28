import type {Section} from './construction'
import {ALUMINUM,GLASS,GLAZED_TILE,LOUVER,SANDED} from './mesh'

export const limestone='#e6dfd2',joint='#b6ab99',silk='#b3b2ac',pine='#455e61',frame='#878888'
type Opening='pane'|'blank'|'louvre'|'ribbon'|'door'|'loggia'
export type Light={x:number,w:number,kind?:Opening}
export type Course={base:number,top:number,lights:Light[]}

function frameFace(s:Section,a:number,b:number,y:number,t:number,v:number,w:number,c:string){
  s.face(a-w,b+w,y-w,y,v,c,ALUMINUM)
  s.face(a-w,b+w,t,t+w,v,c,ALUMINUM)
  s.face(a-w,a,y,t,v,c,ALUMINUM)
  s.face(b,b+w,y,t,v,c,ALUMINUM)
}

export function doorway(s:Section,a:number,b:number,y:number,t:number,v:number,near:boolean){
  const w=b-a,x=(a+b)/2,head=y+2.187,leaf=Math.min(.957,w*.488),metal='#98978d'
  s.face(a,b,y,t,v,'#32454a',GLASS,4,1)
  if(!near)return
  for(const h of [y+.063,head,t-.045])s.box(x,h,v+.051,w,.096,.152,metal,ALUMINUM)
  for(const p of [a+.044,x-leaf,x,x+leaf,b-.044]){
    if(p===x&&head<t-.1)s.box(x,(head+t)/2,v+.051,.056,t-head,.115,metal,ALUMINUM)
    const high=p===x?head:t
    s.box(p,(y+high)/2,v+.071,.087,high-y,.155,metal,ALUMINUM)
  }
  for(const side of [-1,1]){
    const p=x+side*.163
    s.box(x+side*leaf/2,y+.178,v+.079,leaf,.236,.142,metal,ALUMINUM)
    s.pipe([p,y+.811,v+.222],[p,y+1.204,v+.222],.019,'#d7d3cb')
    for(const h of [.84,1.175])s.pipe([p,y+h,v+.118],[p,y+h,v+.22],.018,'#b3b0a8')
  }
}

function light(s:Section,o:Light,y:number,t:number,near:boolean,warm:boolean){
  const {x,w,kind}=o,a=x-w/2,b=x+w/2
  const wide=kind==='ribbon',vent=kind==='louvre',door=kind==='door',loggia=kind==='loggia'
  const depth=loggia?2.235:door?.458:wide?.174:vent?.115:warm?.146:.241
  const p=s.at,reveal=warm?'#b2a999':'#b6aea1'
  if(near||loggia||door){
    for(const [u,v,d] of [[a,-depth,0],[b,0,-depth]]){
      s.g.quad(p(u,y,v),p(u,t,v),p(u,t,d),p(u,y,d),reveal)
    }
    s.lid(a,b,-depth,0,y,'#d5cec1',SANDED)
    s.g.quad(p(a,t,-depth),p(b,t,-depth),p(b,t,0),p(a,t,0),'#aba49a')
  }
  const v=near||loggia||door?-depth:0
  if(door)doorway(s,a,b,y,t,v,near)
  else if(wide&&near)s.ribbon(a,b,y,t,v,Math.round(w/1.235),pine,'#666d6b',.043)
  else{
    const color=loggia?'#393d3b':vent?'#9c9c96':kind==='blank'?'#dedacc':warm?'#659094':pine
    s.face(a,b,y,t,v,color,vent?LOUVER:kind==='blank'?0:GLASS,1,1)
    if(near&&loggia){
      s.box(x,y+.915,-.176,w,.05,.073,'#86898a',ALUMINUM)
      for(let i=-1;i<=1;i++)s.box(x+i*w*.34,y+.455,-.178,.043,.91,.043,'#7d8180')
      for(let i=1;i<6;i++)s.box(x,y+.146*i,-.178,w,.017,.017,'#a3a49f')
    }
  }
  if(!near)return
  if(!door&&!wide){
    frameFace(s,a,b,y,t,.017,.216,warm?'#dedbd0':'#a39e96')
    frameFace(s,a,b,y,t,.024,.159,warm?'#9b9c99':'#9c9a94')
    frameFace(s,a,b,y,t,.031,.052,'#737872')
    if(!loggia){
      frameFace(s,a+.063,b-.063,y+.063,t-.063,v+.014,.063,'#535d5b')
      s.box(x,y-.03,.022,w+.14,.06,.117,silk,ALUMINUM)
    }
  }
}

// Span only the solid portions of each course. Corners, windows and
// storefronts keep their real recesses without an opaque mass behind them.
export function panels(s:Section,width:number,base:number,top:number,courses:Course[],
                       near:boolean,warm=false,origin=0){
  let cursor=base
  const fill=(a:number,b:number,y:number,t:number)=>{
    if(b-a<.0001||t-y<.0001)return
    if(!warm){s.face(a,b,y,t,0,limestone);return}
    const cell=.3048
    if(!near){
      s.face(a,b,y,t,0,'#d4ad87',GLAZED_TILE,(b-a)/cell,(t-y)/cell)
      return
    }
    // The checks are aligned to the eleven-foot office bays. Keep the
    // half cells either side of a reveal in phase across the whole wall.
    for(let j=Math.floor(y/cell);j*cell<t-.0001;j++){
      const bottom=Math.max(y,j*cell),high=Math.min(t,(j+1)*cell)
      if(high-bottom<.0001)continue
      for(let i=Math.floor((a-origin)/cell);origin+i*cell<b-.0001;i++){
        const l=Math.max(a,origin+i*cell),r=Math.min(b,origin+(i+1)*cell)
        if(r-l<.0001)continue
        s.face(l,r,bottom,high,0,(i+j)%2?'#d9b58d':'#cea783',GLAZED_TILE)
      }
    }
  }
  for(const row of courses){
    let x=0
    fill(0,width,cursor,row.base)
    for(const o of row.lights){
      fill(x,o.x-o.w/2,row.base,row.top)
      light(s,o,row.base,row.top,near,warm)
      x=o.x+o.w/2
    }
    fill(x,width,row.base,row.top)
    cursor=row.top
  }
  fill(0,width,cursor,top)
}

export function band(s:Section,a:number,b:number,y:number,near:boolean,warm=false){
  if(b-a<.01)return
  const h=warm?.108:.091
  s.face(a,b,y-h,y+h,.006,warm?'#ebe2d2':'#c3b9ac')
  if(near){
    s.face(a,b,y-h+.028,y+h-.028,.012,warm?'#babbb4':'#a49f98')
    s.face(a,b,y-h+.054,y+h-.054,.016,warm?'#d8d8d0':'#d8cfc3')
  }
}

export function rib(s:Section,x:number,y:number,t:number,near:boolean,warm=false){
  const d=warm?.108:.091
  s.face(x-d,x+d,y,t,.007,warm?'#eee4d3':'#c3b9ac')
  if(near){
    s.face(x-d+.028,x+d-.028,y,t,.013,warm?'#babbb4':'#a49f98')
    s.face(x-d+.054,x+d-.054,y,t,.017,warm?'#d8d8d0':'#d8cfc3')
  }
}
