import {type Section} from './construction'
import {ALUMINUM,BOND,LOUVER,MEMBRANE,STANDING_SEAM} from './mesh'
import {signs,turn,clay,buff,putty,flashing,whiteSteel,coal,metal,sill,halfSide} from './plazaPlan'
import {vaults,vents,stackU,type Vault} from './ecologyPlan'
import {lockSeams} from './plazaSeams'

// The rolled metal runs across the short span. Use the measured
// radius of each arc, with a slightly raised sand-coloured end wall.
export function vaultY(v:number,w:Vault) {
  return w.ridge-w.radius+Math.sqrt(w.radius*w.radius-v*v)
}
function barrel(section:Section,w:Vault,detail:boolean) {
  const s=section.turn(0,0,turn),{g,at}=s
  const lip=6.309,spring=vaultY(lip,w)
  const n=detail?30:12
  const lo=-w.b+.271,hi=-w.a-.271
  for(let i=0;i<n;i++){
    const x=lip*(2*i/n-1),u=x+2*lip/n
    const y=vaultY(x,w),h=vaultY(u,w)
    g.quad(at(x,y,lo),at(x,y,hi),at(u,h,hi),at(u,h,lo),clay,STANDING_SEAM)
    g.mapUV(lo,x,hi,x,hi,u,lo,u)
    if(detail)lockSeams(s,x,u,y,h,lo,hi)
    for(const sign of signs){
      const f=sign===1
      const p=f?u:x,q=f?x:u,t=f?h:y,r=f?y:h,v=f?-w.a-.003:-w.b+.003,z=f?hi:lo
      g.quad(at(p,w.flat-.083,v),at(p,t+.208,v),at(q,r+.208,v),at(q,w.flat-.083,v),buff,BOND)
      g.quad(at(p,t-.038,z),at(q,r-.038,z),at(q,r+.208,z),at(p,t+.208,z),putty)
      g.quad(at(x,y+.208,f?z:v),at(x,y+.208,f?v:z),at(u,h+.208,f?v:z),
        at(u,h+.208,f?z:v),sill,ALUMINUM)
      const edge=v+sign*.142
      const a0=sign===1?v:edge,b0=sign===1?edge:v
      g.quad(at(x,y+.223,a0),at(x,y+.223,b0),at(u,h+.223,b0),at(u,h+.223,a0),putty,ALUMINUM)
      g.quad(at(p,t+.146,edge),at(p,t+.224,edge),
        at(q,r+.224,edge),at(q,r+.146,edge),flashing,ALUMINUM)
      g.quad(at(x,y+.146,b0),at(x,y+.146,a0),at(u,h+.146,a0),at(u,h+.146,b0),putty,ALUMINUM)
    }
  }
  for(const sign of signs){
    const t=section.turn(0,0,sign===1?0:Math.PI)
    const a=sign===1?w.a:-w.b,b=sign===1?w.b:-w.a
    t.face(a,b,w.flat-.143,spring,lip-.012,buff,BOND)
    const rim=halfSide+.231
    t.block(a,b,spring-.178,spring-.039,lip-.026,rim,flashing,ALUMINUM)
    t.box((a+b)/2,spring+.051,rim-.055,b-a,.199,.119,whiteSteel,ALUMINUM)
    t.lid(a,b,lip-.016,rim-.078,spring-.028,'#635853',MEMBRANE)
    t.face(a,b,w.flat-.023,spring-.156,halfSide-.193,buff,BOND)
    if(detail)for(let u=a+.776;u<b-.351;u+=3.048){
      t.box(u,spring-.192,halfSide+.016,.084,.249,.433,metal,ALUMINUM)
    }
  }
}

export function ecologyRoof(s:Section,detail:boolean){
  for(const w of vaults)barrel(s,w,detail)
  // Four circular shafts above the larger vault cast a distinctive set
  // of separate shadows across its pans. Tops share the same level.
  for(const v of vents){
    const h=vaultY(v,vaults[0])
    const t=s.turn(stackU,v)
    t.post(0,h-.281,0,.779,.581,flashing,18,.74,ALUMINUM)
    t.post(0,h-.104,0,.694,26.426-h+.104,'#ac5841',detail?20:10,.691)
    if(!detail)continue
    t.post(0,26.394,0,.735,.089,'#c48368',24,.735,ALUMINUM)
    t.post(0,26.482,0,.73,.018,coal,24,.708,LOUVER)
    for(let k=0;k<10;k++){
      const q=t.turn(0,0,k*Math.PI/5)
      q.box(0,(26.412+h)/2,.692,.016,26.413-h,.026,'#85483b',ALUMINUM)
    }
    t.post(0,26.516,0,.714,.026,metal,20,.681,LOUVER)
    t.post(0,26.541,0,.35,.069,sill,12,.233,ALUMINUM)
  }
}
