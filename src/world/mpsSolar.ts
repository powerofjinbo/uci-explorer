import type {Section} from './construction'
import {ALUMINUM,FORMED,SOLAR,type XYZ} from './mesh'
import {arrays,frames,pitch,row} from './mpsPvPlan'

const glass='#304460',rim='#b5babd',steel='#929ea4'
export function mpsSolar(s:Section,near:boolean){
  for(const [i,[angle,x,z,rise,fall,height,bands]] of arrays.entries()){
    const n=s.turn(0,0,angle),p=n.at,g=n.g
    const y=(u:number,v:number)=>height+rise*u+fall*v
    const at=(u:number,v:number,h=0):XYZ=>p(u,y(u,v)-h,v)
    const edge=(l:number,a:number,r:number,b:number)=>{
      g.quad(at(l,a),at(l,a,.07),at(r,b,.07),at(r,b),rim,ALUMINUM)
    }
    const bar=(l:number,r:number,v:number,h:number,w:number,d:number)=>{
      const a=v-w,b=v+w
      g.quad(at(l,b,h),at(l,b,h+d),at(r,b,h+d),at(r,b,h),steel)
      g.quad(at(r,a,h),at(r,a,h+d),at(l,a,h+d),at(l,a,h),steel)
      g.quad(at(l,a,h+d),at(r,a,h+d),at(r,b,h+d),at(l,b,h+d),steel)
    }
    let first=0
    for(const [end,left,right] of bands){
      const l=x+left*pitch,r=x+right*pitch,a=z+first*row,b=z+end*row
      g.quad(at(l,a),at(l,b),at(r,b),at(r,a),glass,SOLAR,right-left,end-first)
      g.quad(at(l,a,.07),at(r,a,.07),at(r,b,.07),at(l,b,.07),glass,near?SOLAR:0,end-first,right-left)
      edge(l,a,l,b)
      edge(r,b,r,a)
      edge(r,a,l,a)
      edge(l,b,r,b)
      if(near)for(let j=first;j<end;j++)bar(l,r,z+(j+.5)*row,.061,.046,.127)
      first=end
    }
    for(const {l,r,v,legs} of frames[i]){
      bar(l+.124,r-.124,v,.174,.12,.321)
      for(const {u,floor} of legs){
        const h=y(u,v)-.447
        n.block(u-.118,u+.118,floor-.036,h,v-.111,v+.111,steel,ALUMINUM)
        if(near){
          n.block(u-.232,u+.232,floor-.052,floor+.55,v-.238,v+.238,'#d7ccbb',FORMED)
          const side=(l+r)*.5>u?1:-1
          n.pipe([u,h-.89,v],[u+1.86*side,y(u+1.86*side,v)-.417,v],.073,steel,4)
        }
      }
    }
  }
}
