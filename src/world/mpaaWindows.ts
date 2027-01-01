import type {Section} from './construction'
import {ALUMINUM,BOND,COATED_GLASS,FOYER,GLASS,LIGHT,LOUVER,WOOD} from './mesh'
import {floor,opening,transom} from './mpaaPlan'

export const clay='#c08061',base='#5e5453',mauve='#c2a69b',trim='#d5d0c4',frame='#8b9290'
const inset=.184,gasket='#454d4d'

// Each assembly is a recessed opening. The four ribbons across successive
// contours give both the side returns and the sloping aluminium stops.
function reveal(s:Section,a:number,b:number,lo:number,hi:number,detail:boolean){
  const ring=(k:number,z:number)=>[s.at(a+k,lo+k,z),s.at(b-k,lo+k,z),
    s.at(b-k,hi-k,z),s.at(a+k,hi-k,z)]
  let prev=ring(0,0)
  function lip(k:number,z:number,color:string,material:number){
    const next=ring(k,z)
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      s.g.quad(prev[i],prev[j],next[j],next[i],color,material)
    }
    prev=next
  }
  lip(0,-inset+.059,'#ab856f',BOND)
  lip(detail?.062:.078,detail?-inset+.059:-inset,frame,ALUMINUM)
  if(detail)lip(.078,-inset,gasket,ALUMINUM)
}

// Shallow rooms stop short of the adjoining windows at the stepped
// corners. The palette follows the classroom photographs on UCI Law's
// facilities page. The furniture positions are illustrative.
export function room(s:Section,a:number,b:number,k:number,depth:number,lobby=false){
  const p=s.at,m=(a+b)/2
  const [sill,head]=opening[k],lo=k?sill-.975:floor,hi=head+(lobby?.68:.27)
  const z=lobby?-.35:-inset,hue=(Math.floor(a*7)+31*k+381)%5
  const wall=hue===1?'#aaa795':'#d3cebd',cove=hue===0&&!lobby?0:FOYER
  s.face(a,b,lo,hi,-depth,wall,cove)
  s.g.quad(p(a,lo,-depth),p(a,hi,-depth),p(a,hi,z),p(a,lo,z),wall,cove)
  s.g.quad(p(b,lo,z),p(b,hi,z),p(b,hi,-depth),p(b,lo,-depth),wall,cove)
  s.lid(a,b,-depth,z,lo,lobby?'#918879':'#595652')
  s.lid(b,a,-depth,z,hi,'#dcd6c9',cove)
  if(cove){
    const n=Math.ceil((b-a)/3.5)
    for(let i=0;i<n;i++){
      const x=a+(i+.5)*(b-a)/n,r=Math.min(.56,(b-a)/n*.34)
      s.lid(x+r,x-r,-depth*.79,-depth*.51,hi-.013,'#fff1d0',LIGHT)
    }
  }
  if(lobby)return
  if(k){
    // Vary the drop of the roller shades within the recessed opening.
    if(hue<3){
      const hem=head-[.36,1.52,.86][hue]
      s.face(a+.038,b-.038,hem,head,-.352,'#a9aaa1',LOUVER,1,(head-hem)*22)
      s.face(a+.038,b-.038,hem-.034,hem,-.35,frame,ALUMINUM)
    }
    if(depth>1.7)s.box(m,lo+.745,-1.38,(b-a)*.6,.072,.633,'#b17749',WOOD)
    return
  }
  if(depth<2.17||b-a<2.8)return
  const w=(b-a)*.72
  s.box(m,lo+.748,-1.566,w,.064,.802,'#b68153',WOOD)
  s.face(m-w*.47,m+w*.47,lo+.355,lo+.718,-1.314,'#965334',WOOD)
  for(const x of [m-w*.41,m+w*.41])s.box(x,lo+.364,-1.547,.074,.728,.635,'#4b4743')
  for(let j=0;j<3;j++){
    const x=m+(j-1)*w*.324
    s.box(x,lo+.707,-.865,.428,.467,.071,'#424a50')
    s.box(x,lo+.479,-1.04,.437,.055,.386,'#464e53')
    s.face(x-.031,x+.031,lo,lo+.48,-1.042,'#555551')
  }
}

function post(s:Section,x:number,lo:number,hi:number,w:number){
  const p=s.at,l=x-w*.5,r=x+w*.5,front=-inset+.049
  s.face(l,r,lo,hi,front,frame,ALUMINUM)
  for(const [a,b] of [[-inset,front],[front,-inset]]){
    const u=a===front?l:r
    s.g.quad(p(u,lo,a),p(u,hi,a),p(u,hi,b),p(u,lo,b),gasket,ALUMINUM)
  }
}

export type Style='brick'|'panel'|'short'

// On the two long walls the paired upper lights are separated by a
// brick pier. The west end and the short faces have a lighter infill.
export function windowBay(s:Section,film:Section|undefined,a:number,b:number,k:number,
  style:Style,depth:number,detail:boolean){
  const [lo,hi]=opening[k],mid=(a+b)*.5
  const split=k>=2&&style!=='short'
  const gap=split?(style==='brick'?.246:.209):0
  if(split){
    const color=style==='brick'?clay:mauve
    s.face(mid-gap,mid+gap,lo,hi,0,color,BOND)
  }
  if(film)room(s,a,b,k,depth)
  const spans=split?[[a,mid-gap],[mid+gap,b]]:[[a,b]]
  for(const [l,r] of spans){
    reveal(s,l,r,lo,hi,detail)
    const n=Math.max(2,Math.round((r-l)/1.122)),x=l+.078,end=r-.078
    const low=lo+.078,high=hi-.078
    if(film)film.face(x,end,low,high,-inset,'#628d93',k?COATED_GLASS:GLASS,n,2)
    else s.face(x,end,low,high,-inset,'#48808b',GLASS,n)
    if(detail){
      for(let i=1;i<n;i++)post(s,x+i*(end-x)/n,low,high,i*2===n?.068:.043)
      const y=transom[k]
      s.face(x,end,y-.026,y+.026,-inset+.038,frame,ALUMINUM)
      s.lid(end,x,-inset,-inset+.038,y-.026,gasket)
      s.lid(x,end,-inset,-inset+.038,y+.026,trim,ALUMINUM)
    }
  }
  if(k===0)return
  if(detail){
    s.block(a-.063,b+.063,hi,hi+.112,-.011,.08,trim,ALUMINUM)
    s.block(a-.013,b+.013,lo-.028,lo+.009,-inset,.033,'#c1b4a9',ALUMINUM)
  }else s.face(a,b,hi,hi+.112,.012,trim)
}
