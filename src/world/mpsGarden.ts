import {Section} from './construction'
import {courtPaving} from './highBayPaving'
import {FORMED,PRECAST,type Batch} from './mesh'
import {cast,concrete,trim} from './mpsFrame'
import {
  gardenAt as at,gardenDatum as levels,gardenFalls,gardenGrid,gardenHigh,gardenLip,gardenLow,gardenRun,gardenSteps,
} from './mpsGardenSite'

const blue='#507e7b',trimColor='#a9ada7'
export function mpsGarden(g:Batch,near:boolean){
  const s=new Section(g,gardenGrid),p=s.at
  courtPaving(s,gardenSteps)
  const a=gardenLow,b=gardenHigh
  for(const {s:u,y,h} of gardenFalls){
    g.quad(p(...at(u,h,a)),p(...at(u,y,a)),p(...at(u,y,b)),p(...at(u,h,b)),concrete,PRECAST)
    if(near)g.quad(p(...at(u-.087,y+.009,a)),p(...at(u-.087,y+.009,b)),
      p(...at(u-.044,y+.009,b)),p(...at(u-.044,y+.009,a)),trimColor)
  }
  // Pale stepped cheeks and two thin handrails. The outside face of
  // the retaining wall bears directly on the garden floor at the right.
  const run=(x:number,z:number,y:number,h:number)=>{
    for(const sign of [-1,1]){
      const v=sign===1?b:a
      const l=v-.085,r=v+.085
      const bottom=sign===1?-7.277:Math.min(y,h)-.629
      const n=s.turn(-.129*v)
      const top=Math.max(y,h)+(sign===1?.983:.146)
      if(sign===1){
        n.block(x,z,bottom,top,l,r,cast,FORMED)
        n.block(x,z,top,top+.066,l-.033,r+.033,trim)
      }
      const d=v-sign*.137
      s.pipe(at(x,y+.935,d),at(z,h+.935,d),.043,blue,near?7:4)
      if(near)s.pipe(at(x,y+.668,d),at(z,h+.668,d),.025,blue,4)
      s.pipe(at(x,y-.09,d),at(x,y+.938,d),.047,blue,4)
      if(sign===-1){
        g.quad(n.at(x,y+.14,l),n.at(z,h+.14,l),n.at(z,h-.361,l),n.at(x,y-.361,l),concrete)
        g.quad(n.at(z,h+.14,r),n.at(x,y+.14,r),n.at(x,y-.361,r),n.at(z,h-.361,r),concrete)
        g.quad(n.at(x,y+.14,l),n.at(x,y+.14,r),n.at(z,h+.14,r),n.at(z,h+.14,l),trim)
      }
    }
  }
  let last=-5.638
  for(const [i,x] of gardenLip.entries()){
    const y=levels[i],h=levels[i+1]
    run(last,x,y,y)
    last=x+gardenRun
    run(x,last,y,h)
  }
  run(last,15.44,levels[5],levels[5])
  for(const v of [a+.137,b-.137])s.pipe(at(15.44,levels[5],v),at(15.44,levels[5]+.94,v),.047,blue,4)
}
