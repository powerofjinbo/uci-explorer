import {lockSeams} from './plazaSeams'
import type {Section} from './construction'
import {ALUMINUM, BOND, LOUVER, MEMBRANE, STANDING_SEAM, type Tint} from './mesh'
import {archY, type Cross, halfSide as side, halfWidth as radius, signs, turn,
  brick, buff, clay, flashing, graphite, metal, putty, sill, whiteSteel} from './plazaPlan'

const metalEdge=11.91, backing=6.32, rim=6.666

// Every arch has its own circle fitted in the local grid. The raised
// masonry at either end returns across the flat service roofs.
function barrel(s:Section,w:Cross,detail:boolean) {
  const {at,g}=s
  const count=detail?56:16
  const angle=Math.asin(metalEdge/w.radius)
  const flat=w.flat
  for(let i=0;i<count;i++){
    const a=angle*(2*i/count-1),b=a+2*angle/count
    const x=w.radius*Math.sin(a),u=w.radius*Math.sin(b)
    const y=archY(x,w),top=archY(u,w)
    g.quad(at(x,y,-backing),at(x,y,backing),at(u,top,backing),at(u,top,-backing),clay,STANDING_SEAM)
    // The standing seams run down the curved sheet to the rain gutters.
    g.mapUV(-backing,a*w.radius,backing,a*w.radius,backing,b*w.radius,-backing,b*w.radius)
    if(detail)lockSeams(s,x,u,y,top,-backing,backing)
    for(const sign of signs){
      const z=sign*rim
      const f=sign===1
      const p=f?u:x,q=f?x:u,h=f?top:y,k=f?y:top
      const belt=(v:number,low:number,high:number,tint:Tint,mat:number)=>{
        g.quad(at(p,h+low,v),at(p,h+high,v),at(q,k+high,v),at(q,k+low,v),tint,mat)
      }
      // Ends of the vault have a rendered vertical face, a deeper rib
      // rising above the panel and a thin folded coping over both faces.
      g.quad(at(p,flat-.25,z),at(p,h+.203,z),at(q,k+.203,z),at(q,flat-.25,z),buff,BOND)
      const start=f?backing:-rim,end=f?rim:-backing
      g.quad(at(x,y+.27,start),at(x,y+.27,end),
        at(u,top+.27,end),at(u,top+.27,start),sill,ALUMINUM)
      belt(z,.2,.275,sill,ALUMINUM)
      if(!detail)continue
      belt(z+sign*.024,.119,.177,flashing,ALUMINUM)
      g.quad(at(q,k-.082,sign*backing),at(q,k+.273,sign*backing),
        at(p,h+.273,sign*backing),at(p,h-.082,sign*backing),putty,ALUMINUM)
    }
  }
  for(const sign of signs){
    const end=s.turn(0,0,-sign*turn)
    const y=archY(metalEdge,w)
    end.block(-side,side,flat-.46,y+.01,metalEdge-.047,radius-.236,graphite,MEMBRANE)
    end.block(-side,side,flat-.311,w.high,radius-.376,radius,brick,BOND)
    end.box(0,w.high+.012,radius-.179,side*2+.036,.059,.426,putty,ALUMINUM)
    if(detail){
      end.box(0,w.high-.098,radius-.368,2*side,.176,.064,graphite)
      end.box(0,y+.046,metalEdge+.063,2*side-.501,.103,.133,flashing,ALUMINUM)
      for(const u of [-5.218,0,5.218])end.box(u,w.high-.317,radius+.007,.263,.113,.052,metal)
    }
  }
}

// A membrane roof is confined to each projection. Its low kerb and the
// brick parapet leave an open setback behind the uppermost bank of windows.
export function deckRoof(s:Section,w:Cross,v:number,detail:boolean) {
  const a=w.flat,h=w.high
  s.lid(-side,side,rim-.034,v,a,'#9a9891',MEMBRANE)
  s.block(-side,side,a-.174,h,v-.334,v,brick,BOND)
  s.box(0,h+.006,v-.148,side*2+.063,.077,.398,putty,ALUMINUM)
  for(const sign of signs){
    const t=s.turn(sign*side,rim,-sign*turn),length=v-rim
    t.box(-sign*length*.5,.5*(h+a),-.187,length,h-a,.374,brick,BOND)
    t.box(-sign*length*.5,h+.011,-.186,length+.036,.058,.419,putty,ALUMINUM)
    if(detail){
      t.box(-sign*length*.5,a+.173,-.389,length,.406,.064,graphite)
      s.box(sign*(side-.768),a+.045,v-1.069,.258,.093,.268,metal)
    }
  }
  if(!detail)return
  s.box(0,a+.14,v-.341,side*2-.72,.34,.087,graphite)
  for(const sign of signs){
    const x=sign*5.53
    s.post(x,a+.017,rim+1.284,.091,.454,metal,8,.083,ALUMINUM)
    s.post(x,a+.428,rim+1.284,.174,.074,whiteSteel,9,.154,ALUMINUM)
  }
  s.box(4.62,a+.469,rim+.159,1.336,.886,.126,metal,LOUVER)
}

export function curvedRoof(s:Section,w:Cross,detail:boolean){
  barrel(s,w,detail)
  // Roof joints on both sides are continued by the masonry arms.
  for(const sign of signs){
    const wall=s.turn(0,0,sign<0?Math.PI:0)
    for(const x of [-1,1]){
      const a=x>0?metalEdge:-radius,b=x>0?radius:-metalEdge
      wall.block(a,b,w.flat-.35,w.high,backing-.011,rim,brick,BOND)
      wall.box(.5*(a+b),w.high+.018,side-.124,b-a+.011,.064,.403,putty,ALUMINUM)
    }
  }
}
