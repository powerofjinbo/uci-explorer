import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,BOND,GLASS,MEMBRANE,type Batch} from './mesh'
import {plazaGrid} from './surveySites'
import {plazaBridge} from './plazaBridge'
import {plazaTower} from './plazaTower'
import {plazaTowers} from './plazaStairPlan'
import {arcade} from './plazaArcade'
import {plazaEntries} from './plazaEntries'
import {curvedRoof,deckRoof} from './plazaRoofs'
import {fourBay} from './plazaWindows'
import {type Cross,brick,buff,coal,endOpen,floors,glass,graphite,halfSide as side,
  halfWidth as end,head,joint,putty,signs,sill,soffit,soldier,southV,turn,
  whiteSteel,wingA,wingB,stairsA} from './plazaPlan'

function cheek(t:Section,sign:number,w:Cross,flatArm:boolean,limit:number,detail:boolean){
  const s=t.turn(sign*side,0,-sign*turn)
  const a=sign>0?-limit:side,b=sign>0?-side:limit
  const top=w.flat-(flatArm?.004:.201)
  s.face(a,b,head,top,0,buff,BOND)
  if(!detail)return
  const rows=w.lower?3:4
  for(let j=0;j<rows;j++){
    const y=floors[j]+(j===rows-1?.933:.987)
    const h=j===rows-1?1.731:1.127
    // On a return the brick bands continue where the openings stop.
    for(const r of [y-.187,y+h-.038])s.face(a,b,r,r+.19,.006,soldier,BOND)
  }
  const x=sign>0?a+.832:b-.832
  s.face(x-.089,x+.089,head+.833,head+1.023,.009,coal)
  if(flatArm)s.face(x-.089,x+.089,w.flat-.927,w.flat-.753,.009,coal)
}

function upper(s:Section,w:Cross,text?:Inscriptions){
  const detail=!!text
  const n=w.lower?3:4
  s.block(-side,side,head,w.flat-.319,-side,side,soffit)
  for(let i=0;i<4;i++){
    const t=s.turn(0,0,-i*turn)
    const roof=i%2===0
    const length=(i===2&&w===wingA[1])?southV-end:end
    t.block(-side+.028,side-.028,head,w.flat-.263,side-.001,length-.274,soffit)
    // The full soffit meets the piers. Its returns are drawn separately
    // so the window wall can stand in front of the structure.
    t.block(-side,side,head-.005,head+.086,length-.316,length-.007,soffit)
    if(roof)deckRoof(t,w,length,detail)
    const high=w.flat-(roof?.174:.312)
    if(endOpen(w,i)){
      const vents=(w===wingA[1]||w===wingB[0])&&i===0
      fourBay(t,length,high,head,0,n,detail,vents)
    }else if(w===wingA[0]){
      // One extra row above the low roof between the two wings.
      fourBay(t,length,high,wingA[1].flat-.202,3,1,detail)
    }
    for(const sign of signs)cheek(t,sign,w,roof,length,detail)
  }
  curvedRoof(s,w,detail)
}

// Narrow white corner stacks behind the masonry. A corner bay has two
// windows at 90 degrees to one another, over a single suspended soffit.
function corner(s:Section,w:Cross,dx:number,dz:number,detail:boolean){
  const width=joint-side
  const x=dx*(side+.5*width),z=dz*(side+.5*width)
  const n=w.lower?3:4
  const high=w.flat+.12
  const first=w===wingA[0]&&dz===1?3:0
  const base=first?wingA[1].flat-.154:head
  s.box(x,.5*(base+high),z,width-.165,high-base,width-.165,putty,ALUMINUM)
  for(const t of [s.turn(x,dz*joint,dz===1?0:Math.PI),s.turn(dx*joint,z,-dx*turn)]){
    const r=width*.5
    t.face(-r,r,base,high,0,sill,ALUMINUM)
    if(!detail)continue
    for(let j=first;j<n;j++){
      const y=floors[j]+.766
      t.ribbon(-r+.192,r-.192,y,y+1.632,.017,2,'#2d444a',sill,.066,y+.621)
      t.face(-r+.16,r-.16,y-.653,y-.396,.006,'#8a9397')
      t.face(-r,r,y-.937,y-.922,.012,'#a7a5a0')
    }
    t.box(0,high+.033,-.117,width+.036,.078,.284,sill,ALUMINUM)
  }
  s.box(x,high,z,width-.19,.085,width-.19,graphite,MEMBRANE)
}

function jointA(s:Section,detail:boolean){
  const lo=side,hi=southV-side
  const level=wingA[1].flat-.178
  plazaEntries(s,detail)
  for(const sign of signs){
    const t=s.turn(0,southV/2,-sign*turn)
    const r=southV*.5-side
    // Two ribbons per storey. The narrow lower band is separated from
    // the main lights by an opaque spandrel. Four panels line up at each
    // floor joint and each panel is divided into two lights.
    t.block(-r,r,head-.028,head+.25,side-.055,joint-.005,soffit)
    const z=joint-.094,x=r-.065
    let last=head
    for(let j=0;j<3;j++){
      const y=floors[j]+.837
      for(const [bottom,height] of [[y-1.076,.499],[y,1.673]]){
        t.face(-r,r,last,bottom,joint,sill,ALUMINUM)
        const h=bottom+height
        t.face(-x,x,bottom,h,z,height<1?'#2e454e':glass,GLASS,8)
        for(const d of signs){
          const a=d<0?-r:x,b=d<0?-x:r
          t.face(a,b,bottom,h,joint,sill,ALUMINUM)
        }
        if(detail){
          t.lid(-x,x,z,joint+.022,bottom,sill,ALUMINUM)
          t.lid(x,-x,z,joint,h,putty,ALUMINUM)
          for(let k=-4;k<=4;k++){
            const u=x*k/4
            t.box(u,bottom+height/2,z+.054,.061,height,.119,whiteSteel,ALUMINUM)
          }
          if(height>1)for(const off of [.558,1.113])
            t.box(0,bottom+off,z+.051,x*2,.061,.118,whiteSteel,ALUMINUM)
        }
        last=h
      }
      if(detail){
        t.face(-r,r,y+2.065,y+2.082,joint+.003,'#96938c')
        for(const u of [-x/2,0,x/2])for(const [a,b] of [[y-.577,y],[y+1.673,y+2.988]])
          t.face(u-.007,u+.007,a,b,joint+.005,'#96938c')
      }
    }
    t.face(-r,r,last,level,joint,sill,ALUMINUM)
    const a=sign>0?-r:lo-southV/2,b=sign>0?r:hi-southV/2
    t.box((a+b)/2,level+.111,joint-.11,b-a,.27,.22,sill,ALUMINUM)
    s.lid(sign===1?side:-joint,sign===1?joint:-side,lo,hi,level,'#908982',MEMBRANE)
  }
}

function jointB(s:Section,detail:boolean){
  // Between the offset crosses only a small square is exposed at
  // roof level. The high parapets enclose a common service well.
  s.block(42.277,49.147,4.52,28.37,11.144,18.292,brick,BOND)
  s.lid(43.083,48.51,12.641,17.823,28.385,putty,MEMBRANE)
  if(!detail)return
  s.box(45.771,28.577,15.967,1.899,.376,1.087,graphite,MEMBRANE)
  s.box(45.771,28.795,15.967,1.976,.089,1.17,sill,ALUMINUM)
}

function wings(g:Batch,wings:Cross[],text?:Inscriptions){
  const s=new Section(g,plazaGrid)
  for(const w of wings){
    const t=s.turn(w.u,w.v)
    upper(t,w,text)
    arcade(t,w,text)
    const outer=w===wings[0]?-1:1
    for(const sign of signs)corner(t,w,sign,outer,!!text)
    if(w===wingA[0]||w===wingB[0])for(const sign of signs){
      if(w===wingB[0]&&sign>0)continue
      corner(t,w,sign,1,!!text)
    }
  }
  for(const tower of plazaTowers)if(stairsA.includes(tower.cfg)===(wings===wingA))plazaTower(s,tower,!!text)
  if(wings===wingA){
    jointA(s,!!text)
    plazaBridge(s,!!text)
  }else jointB(s,!!text)
}
export const plazaA=(g:Batch,text?:Inscriptions)=>wings(g,wingA,text)
export const plazaB=(g:Batch,text?:Inscriptions)=>wings(g,wingB,text)
