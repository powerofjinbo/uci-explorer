import * as T from 'three'
import { random, TAU } from './campus'
import { type Geometry, along } from './branch'

// The Calit2 court trees are trained as standards. A single clear trunk
// divides into long, sinuous leaders, each bearing short, opposite shoots.
// The year's inflorescences sit above the leaf canopy on the new growth.
export function standardMyrtle(wood:Geometry,foliage:Geometry,lod:number,trunk:T.Color){
  const near=lod===0,mid=lod===1
  const r=random(31003),fine=random(314511)
  const bark=(p:T.Vector3[],rr:number[],n:number)=>wood.limb(
    p,rr,n,trunk.clone().multiplyScalar(.91+fine()*.23),fine())
  const stem=(h:number)=>new T.Vector3(h*.019*Math.sin(9.84*h),h,.022*h*Math.sin(11.3*h+.847))
  const green=()=>new T.Color(.813+fine()*.336,.793+fine()*.283,.707+fine()*.244)
  const collar=stem(.29)
  bark([stem(-.036),stem(.008),stem(.054),stem(.139),collar,stem(.42),stem(.563),stem(.711),stem(.831)],
    [.031,.028,.02,.018,.016,.014,.011,.006,.0023],near?12:mid?7:4)
  for(let j=0;j<13;j++){
    const f=j/13
    const angle=TAU*.381966*j+r()*.483
    const base=stem(.29+.415*f)
    const rise=.251+.056*r()-.083*f
    const reach=(.265+.078*r())*(1.-.372*f*f)
    const first=along(base,angle,reach*.225,rise*.469)
    const joint=along(first,angle+.548*r()-.274,reach*.39,rise*.297)
    const elbow=along(joint,angle+.792*r()-.396,reach*.271,rise*.093)
    const end=along(elbow,angle,reach*.143,rise*.141)
    const k=.0092-.0055*f
    if(near)bark([base,first,joint,elbow,end],[k,k*.753,k*.476,k*.232,k*.11],7)
    else if(mid)bark([base,first,joint,end],[k,k*.766,k*.465,k*.212],4)
    else bark([base,end],[k,k*.187],3)
    if(!near&&!mid){
      for(let i=0;i<3;i++){
        const pt=i===0?joint:end
        const dest=along(pt,angle+1.41*(i-1),.152,.152-.02*i)
        foliage.spray(joint,dest,.248,i*1.97,4,green(),1,0)
      }
      continue
    }
    for(let i=0;i<7;i++){
      const d=i%2===0?1:-1
      const a=angle+(i===0?0:d*(.531+fine()*1.065))
      const source=i===0?end:i<=2?elbow:i<=4?joint:first
      const bud=along(source,a,.074+fine()*.079,.036+fine()*.091)
      const node=source.clone().lerp(bud,.596)
      node.y-=.012
      if(near)bark([source,node,bud],[k*.336,k*.163,k*.072],4)
      if(mid){
        foliage.spray(source,along(bud,a,.059,.039),.17,a,17,green(),1,.014)
        foliage.spray(node,along(bud,a+d*.559,.064,.041),.14,1.496+angle,i<3?4:17,green(),1,0)
        continue
      }
      for(let n=0;n<5;n++){
        const from=n<2?bud:node.clone().lerp(bud,.284* (n-2))
        const tip=along(from,a+n*2.37,.046+.044*fine(),-.045+fine()*.122)
        foliage.spray(from,tip,.059+fine()*.062,TAU*fine(),n<2?25:17,green(),2,.014)
      }
      if(i<=2){
        const blossom=along(bud,a,.037,.056+fine()*.047)
        foliage.spray(bud,blossom,.079,TAU*fine(),4,new T.Color(1.024,.87,.75),2,.004)
      }
    }
  }
}
