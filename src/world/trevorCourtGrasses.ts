import {random,TAU} from './campus'
import type {Section} from './construction'
import type {XYZ} from './mesh'
import {cohenTufts} from './trevorCourtPlants'

// Thin copper blades and pale seed heads along Cohen's red seat walls.
// The broader, shadowed leaf mass uses the ordinary instanced planting.
// A different bend for each blade gives the outside of each tuft a droop.
export function fountainGrass(s:Section){
  const rnd=random(713075)
  const palette=['#753534','#884636','#a05c42','#743b38','#b87953','#ad754d']
  const tip=['#af755a','#bb8462','#ce9266','#a5685a','#c4946b','#dba775']
  const skin=(a:XYZ,b:XYZ,c:XYZ,color:string)=>{
    s.g.tri(a,b,c,color)
    s.g.tri(c,b,a,color)
  }
  for(const {bronze,u,v,h,w,base} of cohenTufts()){
    if(!bronze)continue
    const start=rnd()*TAU
    for(let i=0;i<15;i++){
      const a=start+i*2.399963+.31*rnd()
      const dx=Math.cos(a),dz=Math.sin(a)
      const stalk=i<3
      const span=w*(stalk?.154+.162*rnd():.258+.189*rnd())
      const crest=h*(stalk?1.225+.254*rnd():.809+.339*rnd())
      const bend=h*(stalk?-.123-.098*rnd():.324*rnd())
      const width=stalk?.0067:.013+.011*rnd()
      const at=(d:number,y:number,side:number)=>s.at(
        u+span*d*dx-side*dz,base+y,v+span*d*dz+side*dx)
      const k=Math.floor(rnd()*palette.length)
      const a0=at(.129,h*.16,-width),a1=at(.129,h*.16,width)
      const b0=at(.629,crest,-width),b1=at(.629,crest,width)
      const end=at(1,crest-bend,0)
      skin(a0,a1,b0,palette[k])
      skin(b0,a1,b1,palette[k])
      skin(b0,b1,end,stalk?'#e1c6a1':tip[k])
    }
  }
}
