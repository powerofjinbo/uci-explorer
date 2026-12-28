import {annex,cafe,gallery,link,red,shadeRow} from './beallPlan'
import {between,central,cuts,edgeV,fall,plaza,sections,tiles} from './beallGrade'
import {rampStart} from './beallEntry'
import type {Ground} from './studentGradeField'

const north=-12.51,alley=-37.04,theatre=-.764
export const gravel=[-56.92,-36.8,3.9,14.17]
const groveX=[-61.45,-57,-55,-49,-44,-39,alley,-35,-33,-31,-30.15,cafe.w]
const groveV=[theatre,2.108,3.9,7.9,11.2,14.17,edgeV]
const grove=sections(groveX,groveV,[
  [-112,-112,-112,-112,-112,-108,-89,-91,-96,-98,-87,-83],
  [-116,-114,-110,-116,-119,-108,-104,-100,-105,-107,-109,-109],
  [-115,-114,-113,-113,-115,-105,-103,-104,-109,-112,-115,-117],
  [-115,-112,-105,-112,-111,-118,-115,-116,-119,-120,-121,-116],
  [-122,-116,-108,-110,-112,-119,-123,-124,-125,-126,-125,-122],
  [-119,-116,-115,-117,-118,-121,-125,-129,-130,-130,-131,-129],
  groveX.map(x=>central(x,edgeV)*100),
])
const westX=groveX.slice(6)
const westV=[north,cafe.n,-8,-6,-4.87,-3,-.904,theatre]
const west=sections(westX,westV,[
  [-45,-52,-56,-59,-54,-44],[-48,-49,-61,-59,-50,-43],[-50,-53,-62,-63,-57,-48],
  [-61,-66,-68,-74,-70,-61],[-68,-73,-80,-85,-84,-82],[-80,-80,-86,-88,-84,-82],
  [-84,-91,-94,-94,-86,-82],westX.map(x=>grove(x,theatre)*100),
])

function northWalk(){
  tiles(westX,westV,west,(x,z)=>x>-30.15&&z<-6?'earth':x<-35&&z<-3?'earth':'walk')
  const us=[cafe.w,-26,-23,-20,cafe.e,-15,-12,-9,-6,-3,0,3,6,9,12,15,18,21,24,26,29,32,35,38,40,41.7]
  const vs=[north,-10.7,cafe.n,-8.1,-6.9,gallery.n]
  const rear=sections(us,vs,[
    [-44,-33,-19,-3,7,-3,-23,-35,-51,-67,-84,-100,-115,-119,-118,-113,-117,-111,-129,-127,-146,-165,-154,-168,-193,-208],
    [-42,-25,-6,10,13,-8,-23,-2,21,2,-32,-88,-116,-109,-114,-118,-125,-131,-139,-142,-150,-168,-156,-173,-198,-215],
    [-43,-26,-4,3,-18,-70,-22,24,28,22,6,-32,-109,-105,-107,-122,-133,-138,-145,-148,-154,-165,-155,-185,-197,-218],
    [-48,-30,-18,-29,-63,-83,-83,-25,19,21,20,-11,-88,-105,-105,-124,-133,-138,-138,-146,-165,-167,-184,-188,-208,-232],
    [-53,-34,-31,-56,-76,-74,-46,-53,26,25,24,8,-58,-100,-107,-113,-116,-122,-130,-131,-171,-173,-190,-205,-221,-237],
    [-62,-64,-71,-76,-81,-72,-46,-48,28,29,23,19,-50,-88,-97,-105,-104,-110,-122,-124,-168,-173,-190,-212,-231,-241],
  ])
  const finish=(x:number,z:number)=>{
    if(x<cafe.e&&z>cafe.n||x>red.w&&z>annex.n)return
    if(x>=40.1)return 'walk'
    if(x>26.25)return x>33.4?'earth':'stall'
    if(z>=-8.218||x>-16.89&&x<6.143&&z>=-11.65)return 'earth'
    return 'walk'
  }
  tiles(cuts(...us,red.w,6.143,annex.e,33.4,40.1),cuts(...vs,-11.65,-8.218,annex.n),rear,finish)
}

const westStep=-28.067,lower=-20.126,upper=-19.441,turn=-16.78
const patio=-27.707
const terraceEdge=(x:number)=>shadeRow(x)+.297
const porch:Ground=(x,z)=>fall(cafe.floor-.017,-.897,between(z,cafe.s,terraceEdge(x)))
const tablesX=[cafe.w,-27.707,-26,-24,-22.714,-22.114,lower]
const tables=sections(tablesX,[5.3,7.56,9.5,10.83,11.75,13.35,edgeV],[
  [-118,-119,-122,-123,-114,-92,-87],[-116,-118,-122,-121,-115,-92,-84],
  [-119,-118,-122,-122,-115,-98,-85],[-122,-118,-121,-122,-116,-107,-91],
  [-123,-119,-121,-122,-121,-117,-112],[-128,-127,-122,-125,-123,-121,-121],
  tablesX.map(x=>central(x,edgeV)*100),
])

export const galleryRamp={start:-8.562,end:gallery.w,outer:10.842,tip:-.545,heel:-1.086}
export const galleryY=(u:number)=>fall(galleryRamp.tip,galleryRamp.heel,between(u,turn,galleryRamp.start))

function cafeTerrace(){
  // The two exposed edges of the café slab have a narrow middle tread.
  const us=[patio,-26,-24,-22.714,-22.114,lower]
  const bottom=(x:number)=>terraceEdge(x)+.331
  plaza.run([...us,turn],()=>cafe.s,terraceEdge,porch,'stone')
  plaza.run([westStep,patio],()=>cafe.s,terraceEdge,(_,z)=>fall(-.963,-1.07,between(z,cafe.s,6.33)),'step')
  plaza.run([cafe.w,westStep],()=>cafe.s,terraceEdge,(x,z)=>grove(x,z),'walk')
  plaza.run([cafe.w,westStep],terraceEdge,bottom,grove,'walk')
  plaza.run([westStep,...us],terraceEdge,bottom,(x)=>fall(-1.015,-.897,between(x,-22.712,-22.114)),'step')
  plaza.run([cafe.w,westStep,...us],bottom,()=>7.65,tables,'road')
  plaza.pad([cafe.w,westStep,...us],[7.65,9.5,10.83,11.75,13.35,edgeV],tables,'road',0)

  // Steps from the shaded seating rise to the gallery entrance. The
  // landing then turns onto the long wall ramp facing Arts Plaza.
  const mid=(x:number)=>fall(-.731,-.651,between(x,lower,turn))
  const floor:Ground=(x,z)=>fall(-.553,-.478,between(x,upper,turn))-.059*between(z,6.14,10.842)
  const xs=[lower,-19.782,upper,turn]
  plaza.run(xs,terraceEdge,()=>5.98,mid,'step')
  plaza.pad([lower,-19.782],[5.98,9.713,10.564],()=>-.844,'stone',0)
  plaza.pad([-19.782,upper],[5.98,9.713,10.564],()=>-.705,'step',0)
  plaza.pad([upper,turn],[5.98,6.61,9.46,10.564],floor,'stone',0)
  for(let i=0;i<3;i++){
    const at=10.564+i*.308
    plaza.pad(xs,[at,at+.308],x=>fall(-.931-.086*i,-.712-.162*i,between(x,lower,upper)),'step',0)
  }
  plaza.pad(xs,[11.488,edgeV],(x,z)=>z===edgeV?central(x,z):-1.164,'walk',0)
}

export function terraces(){
  const [a,b,c,d]=gravel
  tiles(cuts(...groveX,a,b),groveV,grove,(x,z)=>x>a&&x<b&&z>c&&z<d?'gutter':'walk')
  northWalk()
  cafeTerrace()
  const {outer,start}=galleryRamp
  plaza.pad([turn,start],[gallery.s,outer],galleryY,'stone',0)
  const us=[turn,-15,-13,-11,start,-7.36,-5,-2,1,4,gallery.e,red.w,10,12.2,15,16.63,18,rampStart]
  const vs=[link.s,gallery.s,red.s,outer,12.44,13.991,edgeV]
  const garden=sections(us,[gallery.s,outer,12.44,13.991,edgeV],[
    [-91,-92,-91,-107,-107,-84,-84,-87,-88,-92,-93,-98,-103,-115,-131,-137,-151,-154.6],
    [-89,-96,-106,-109,-108.6,-96,-84,-86,-88,-91,-92,-97,-101,-116,-129,-138,-151,-154.6],
    [-89,-92,-107,-112,-111,-107,-84,-86,-88,-91,-92,-95,-100,-108,-124,-137,-151,-154.6],
    [-92,-96,-106,-111,-113,-115,-97,-98,-99,-105,-103,-104,-104,-113,-127,-143,-151,-153],
    us.map(x=>central(x,edgeV)*100),
  ])
  tiles(us,vs,garden,(x,z)=>{
    if(x<start&&z<outer||x<gallery.e&&z<gallery.s||x>red.w&&z<red.s)return
    return x>=start&&x<-7.36||x>=16.63?'walk':'earth'
  })
}
