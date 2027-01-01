import {Section} from './construction'
import {ALUMINUM,type Batch,type XYZ} from './mesh'
import {kuciGrid} from './surveySites'
import {apron} from './kuciApron'
import {courtPaving} from './highBayPaving'

export function kuciCourt(g:Batch){
  const s=new Section(g,kuciGrid),mark=courtPaving(s,apron)
  const at=(u:number,v:number)=>apron.level(u,v)!
  const paint='#d9ad57',cream='#e4dcc9',steel='#8e9497'
  // A yellow apron tapers past the low kerb below the radio studio.
  mark([15.82,19.01],[18.39,19.01],.077,paint)
  mark([12.08,21.62],[17.46,21.62],.09,paint)
  mark([17.46,21.62],[17.46,24.75],.08,paint)
  for(let i=0;i<4;i++){
    const u=12.12+1.49*i
    const l=Math.min(17.44-u,(22.28+(u-9.4)*.339-21.62)/1.26)
    mark([u,21.64],[u+l,21.64+l*1.59],.069,paint,.01)
  }
  for(const [u,v,h] of [[15.66,20.47,1.25],[20.78,20.67,1.06]]){
    const y=at(u,v)
    s.post(u,y-.07,v,.097,.145,'#7b766c',12)
    s.post(u,y+.063,v,.082,h-.075,'#dfa021',12)
    s.post(u,y+h-.012,v,.082,.034,'#ebb243',12,.06)
  }

  // Control joints and steel loops through the canopy slab.
  for(const u of [3.55,6.17,8.8,11.42,14.04])mark([u,25.16],[u,30.71])
  for(const v of [25.47,27.5,29.71])mark([2.21,v],[15.61,v])
  for(const u of [12.35,13.34,14.33,15.32]){
    const a=28.06,b=29.08,y=at(u,a)+.86,r=.16
    const path:XYZ[]=[[u,at(u,a)-.025,a]]
    for(const end of [0,1])for(let i=0;i<5;i++){
      const phi=(end+i/4)*Math.PI*.5
      path.push([u,y-r+r*Math.sin(phi),(end?b-r:a+r)-r*Math.cos(phi)])
    }
    path.push([u,at(u,b)-.025,b])
    for(let k=1;k<path.length;k++)s.pipe(path[k-1],path[k],.029,steel,7)
    for(const v of [a,b])s.post(u,at(u,v)-.009,v,.079,.033,steel,8,.079,ALUMINUM)
  }

  // White bay dividers, red fire-lane edge and short hatched aisle.
  for(const v of [33.53,36.32,39.11,41.9,44.69]){
    const u=16.23+(v-33.53)*.093
    mark([u,v],[u+5.08,v-.55],.09,cream,.009)
    const t=s.turn(u+.64,v-.06,-.106)
    const y=at(u+.64,v-.06)
    t.box(0,y+.043,0,.17,.134,1.65,'#afaaa0')
    for(const end of [-1,1])t.box(0,y+.115,.59*end,.112,.012,.078,cream)
  }
  mark([24.3,29.53],[26.2,45.36],.23,'#994f43',.008)
  for(let i=0;i<3;i++)mark([17.14+.79*i,46.04],[18.42+.79*i,44.68],.082,cream,.01)
}
