import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,PANTILES,STANDING_SEAM} from './mesh'
import {crown,east,eave,north,rear,south,stair,tower,west} from './quresheyPlan'

const bronze='#976b56',clay='#ba8668',seam='#705644',zinc='#ccbfaa'
export function quresheyRoof(s:Section,near:boolean){
  const p=s.at,tip=p(crown.u,crown.y,crown.v)
  // The two shallow pitches face the road. Opposite pitches are more
  // than three times as steep. Measure courses along each fall separately.
  const l=-12.176,r=15.372,n=-11.986,d=9.446
  for(const [x,z,u,v] of [[l,n,l,d],[l,d,r,d],[r,d,r,n],[r,n,l,n]]){
    const a=p(x,eave,z),b=p(u,eave,v)
    const w=Math.hypot(u-x,v-z)
    const offset=((crown.u-x)*(u-x)+(crown.v-z)*(v-z))/w
    const run=Math.abs((u-x)*(crown.v-z)-(v-z)*(crown.u-x))/w
    s.g.tri(a,b,tip,clay,PANTILES)
    s.g.mapUV(0,0,w,0,offset,Math.hypot(run,crown.y-eave))
    s.pipe([x,eave+.024,z],[crown.u,crown.y+.035,crown.v],.086,bronze,near?9:5)
  }
  s.post(crown.u,crown.y-.061,crown.v,.176,.191,bronze,near?10:6,.061,ALUMINUM)
  for(const v of [north,south])s.box(1.5,11.487,v,east-west+.122,.219,.337,bronze,ALUMINUM)
  for(const x of [west,east])s.box(x,11.487,-1.205,.349,.219,south-north+.124,bronze,ALUMINUM)
  s.lid(west,east,north,south,eave-.08,seam)
  // The little upstand on the low pitch has a horizontal head. It dies
  // into the tiles at the uphill end instead of sitting on the incline.
  s.block(3.916,6.81,12.972,13.526,-3.484,-2.517,'#a4735f',LOUVER)
  s.box(5.364,13.562,-3.001,2.997,.083,1.075,'#c69779',ALUMINUM)
  if(near){
    for(const [x,z,y] of [[-9.44,-7.69,12.57],[2.965,-9.59,12.1],[6.93,-6.3,12.82],[-1.49,5.1,14.35]]){
      s.post(x,y-.106,z,.086,.343,zinc,8)
      s.post(x,y+.19,z,.123,.056,'#ddd0ba',8)
    }
  }

  // A narrow ribbed shaft rises behind the stair window and intersects
  // the steep hip. Its outline is prominent above the southeast facade.
  const {a,b,back,front,top}=tower
  s.block(a,b,3.28,top-.089,back,front,'#a99381',STANDING_SEAM)
  for(const x of [a,b])s.box(x,top-.041,(back+front)/2,.103,.086,front-back+.09,zinc,ALUMINUM)
  for(const v of [back,front])s.box((a+b)/2,top-.041,v,b-a+.056,.086,.122,zinc,ALUMINUM)
  s.lid(a,b,back,front,top-.064,'#ae9784',MEMBRANE)
  if(near){
    for(let i=0;i<=4;i++)s.box(a+(b-a)*i/4,8.981,front+.019,.046,10.124,.086,bronze,ALUMINUM)
    for(let i=0;i<=10;i++){
      const v=back+(front-back)*i/10
      const base=v>south?3.912:11.358
      for(const x of [a,b])s.box(x,(base+top)/2,v,.075,top-base,.049,bronze,ALUMINUM)
    }
  }
  s.block(stair.a,stair.b,7.488,7.795,south-.44,stair.face,'#d4bca3',MEMBRANE)
  s.block(rear.edge,west+.218,7.496,7.892,rear.start,rear.end,'#c4ad99',MEMBRANE)
  if(!near)return
  for(const x of [stair.a,stair.a+1.366,stair.b-1.366,stair.b]){
    s.box(x,7.872,10.73,.043,.069,2.798,zinc,ALUMINUM)
    for(const v of [9.55,10.82,12.07])s.box(x,7.834,v,.051,.089,.055,seam)
  }
  for(const v of [9.32,12.094])s.box(4.58,7.883,v,6.81,.086,.055,zinc,ALUMINUM)
}
