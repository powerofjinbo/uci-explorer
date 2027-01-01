import type {Section} from './construction'
import {ALUMINUM,BRONZE,CLAD,COATED_GLASS,GLASS,LIGHT,SANDED,SOLDIERS,STACK_BRICK} from './mesh'
import {bands,cap,coping,depth,head,lintel,shadeY,sill,type Bay} from './airbPlan'

export const buff='#cab799',brown='#816a5b',aluminium='#a5a7a5',glassBlue='#295161'
const putty='#adaeae',gasket='#424c50',jamb='#aa9f8c',shadow='#746656'
const rail='#878b8a',stone='#b3a997'
const below=14.6

// Exposed end returns of each masonry panel. All openings have a
// measurable reveal, independent of the transparent glazing pass.
function reveal(t:Section,x:number,lo:number,hi:number,left:boolean){
  const s=t.turn(x,0,left?Math.PI/2:-Math.PI/2)
  const a=left?0:-depth,b=left?depth:0
  s.face(a,b,lo,hi,0,jamb,STACK_BRICK)
  for(const y of bands)if(y>=lo&&y+.203<=hi)s.face(a,b,y,y+.203,.004,'#795849',STACK_BRICK)
}
function courses(t:Section,l:number,r:number,lo:number,hi:number){
  if(hi<=lo)return
  if(lo<head)t.face(l,r,lo,Math.min(hi,head),depth,brown,STACK_BRICK)
  let bottom=Math.max(head,lo)
  for(const y of bands){
    if(y<bottom||y+.203>hi)continue
    t.face(l,r,bottom,y,depth,buff,STACK_BRICK)
    t.face(l,r,y,y+.203,depth,brown,STACK_BRICK)
    bottom=y+.203
  }
  if(bottom<hi)t.face(l,r,bottom,hi,depth,buff,STACK_BRICK)
}
export function brickPier(t:Section,a:number,b:number,left=true,right=true){
  courses(t,a,b,below,lintel[2])
  if(left)reveal(t,a,below,lintel[2],true)
  if(right)reveal(t,b,below,lintel[2],false)
}

// A continuous four-course band turns both end elevations. The brick
// head returns across the soffit of each third-floor opening.
export function header(t:Section,l:number,r:number,detail:boolean,returns=false){
  const y=lintel[2]
  if(detail)t.face(l,r,y,y+.303,depth,'#d3bfa0',SOLDIERS)
  courses(t,l,r,y+(detail?.303:0),cap-.046)
  t.block(l,r,cap-.046,cap,0,depth+.027,'#aa9f90',ALUMINUM)
  t.g.quad(t.at(l,y,0),t.at(r,y,0),t.at(r,y,depth),t.at(l,y,depth),stone,SOLDIERS)
  if(returns){
    reveal(t,l,y,cap-.046,true)
    reveal(t,r,y,cap-.046,false)
  }
}

export function painted(t:Section,a:number,b:number,y:number,top:number){
  // A shallow panel break under the fourth-storey windows and at
  // the heads of the fins. The back leg is hidden within the concrete.
  t.face(a,b,y,top,0,putty,SANDED)
}
export function attic(t:Section,l:number,r:number,detail:boolean){
  painted(t,l,r,lintel[3],coping-.048)
  if(!detail)return
  const n=Math.ceil((r-l)/4.72),dx=(r-l)/n
  for(let i=1;i<n;i++){
    const u=l+dx*i
    t.face(u-.008,u+.008,lintel[3],coping-.05,.004,'#847f77')
  }
  t.face(l,r,lintel[3]+.04,lintel[3]+.063,.006,'#797873')
}

// Window position and blinds use the same local plane on both sides of
// the glazed west corner. The upper sashes have no horizontal impost.
function panes(t:Section,f:Section|undefined,a:number,b:number,lo:number,hi:number,n:number,
               seed:number,detail:boolean,transom=false){
  const x=(a+b)/2,y=(lo+hi)/2,w=b-a,h=hi-lo
  if(!detail){
    t.face(a,b,lo,hi,-.019,glassBlue,GLASS,n)
    return
  }
  if(f){
    // The vision panes and their interior surfaces have separate depths.
    // Leave alternate blinds raised, with a dark reveal beyond their hem.
    t.face(a,b,lo-.07,hi+.07,-.568,'#20353d')
    t.block(a,b,lo-.053,lo,-.57,0,stone)
    t.block(a,b,hi,hi+.055,-.57,0,shadow)
    for(const edge of [a,b])t.box(edge,y,-.278,.038,h,.584,'#7d8079')
    for(let j=0;j<n;j++){
      const k=(seed*5+j*17)%13,l=a+w*j/n,r=l+w/n
      const drop=(k===3?.19:k===8?.61:k===10?.84:.954)*h
      if(k===3)t.box((l+r)/2,hi-.32,-.53,(r-l)*.81,.042,.051,'#d2c5b0',LIGHT)
      if(k===7)continue
      const tint=['#5b8b9a','#739ba5','#49798d','#71919b','#527a8c'][k%5]
      t.face(l,r,hi-drop,hi,-.207,tint,CLAD,Math.ceil((r-l)/.091),1)
      t.face(l,r,hi-drop,hi-drop+.026,-.192,'#758189',ALUMINUM)
    }
    f.face(a,b,lo,hi,-.032,glassBlue,COATED_GLASS,n)
  }else t.face(a,b,lo,hi,-.032,glassBlue,GLASS,n)
  for(let j=0;j<=n;j++){
    const u=a+j*w/n
    t.box(u,y,-.005,.061,h,.081,gasket,ALUMINUM)
    t.face(u-.019,u+.019,lo,hi,.038,aluminium,ALUMINUM)
  }
  for(const z of [lo,hi])t.box(x,z,.007,w+.052,.067,.125,rail,ALUMINUM)
  if(transom)t.box(x,hi-.37,.005,w,.055,.08,rail,ALUMINUM)
}

// Slender blade shades. At the corner, the returns stop at the adjacent
// rack rather than crossing the front rail. Clear slots cast real shadows.
export function rack(t:Section,a:number,b:number,y:number,detail:boolean,reach=.816){
  const front=reach-.027,back=.031,x=(a+b)/2,w=b-a
  if(!detail){
    t.box(x,y-.04,reach/2,w,.08,reach,aluminium,ALUMINUM)
    return
  }
  t.box(x,y-.052,front,w,.092,.04,aluminium,ALUMINUM)
  t.box(x,y-.067,.022,w,.138,.086,rail,ALUMINUM)
  const n=Math.ceil(w/1.63)
  for(let j=0;j<=n;j++){
    const u=a+.031+(w-.062)*j/n
    t.box(u,y-.074,front/2,.049,.114,front,rail,ALUMINUM)
    t.box(u,y-.146,.053,.082,.052,.101,gasket)
    t.pipe([u,y-.167,.064],[u,y-.113,.492],.015,rail,5)
  }
  for(let i=0;i<5;i++){
    const v=back+(front-back)*(i+.5)/5,d=(front-back)*.088
    const p=t.at
    t.g.quad(p(a,y-.006,v-d),p(a,y+.009,v+d),p(b,y+.009,v+d),p(b,y-.006,v-d),aluminium,ALUMINUM)
    t.g.quad(p(b,y-.018,v-d),p(b,y-.003,v+d),p(a,y-.003,v+d),p(a,y-.018,v-d),rail,ALUMINUM)
  }
}
export function bank(t:Section,f:Section|undefined,[a,b]:Bay,seed:number,detail:boolean,
                     options:{corner?:boolean,door?:boolean,core?:boolean}={}){
  const n=Math.max(1,Math.round((b-a)/1.466))
  // Windows on the ground storey have daylight transoms. The captured
  // west corner is glazed up to the soffit of its spandrel.
  const rise=options.corner||options.door?head:lintel[0]
  if(!options.door){
    t.face(a,b,below,sill[0],0,brown,STACK_BRICK)
    panes(t,f,a,b,sill[0],rise,n,seed,detail,true)
  }
  if(rise<sill[1])painted(t,a,b,rise,sill[1])
  for(const level of [1,2,3]){
    panes(t,f,a,b,sill[level],lintel[level],n,seed+3*level,detail)
    if(level===1||level===2&&options.core)painted(t,a,b,lintel[level],sill[level+1])
  }
  if(options.core){
    if(detail)for(const h of [head,lintel[1],lintel[2]]){
      for(let i=1;i<=3;i++){
        const u=a+(b-a)*i/4
        t.face(u-.009,u+.009,h,sill[h===head?1:h===lintel[1]?2:3],.004,'#817e7e')
      }
    }
    return
  }
  for(const y of shadeY)if(y!==shadeY[0]||!options.corner)rack(t,a,b,y,detail)
  if(detail)t.face(a,b,sill[1]-.053,sill[1]-.007,.013,'#625c55',BRONZE)
}
