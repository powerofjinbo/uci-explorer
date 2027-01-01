import {Section} from './construction'
import {AGGREGATE,ALUMINUM,EXPOSED,PERFORATED_STEEL,SANDED,STACK_BRICK,type Batch,type XYZ} from './mesh'
import {airbGrid} from './surveySites'
import {courtPaving} from './highBayPaving'
import {parkedBike} from './fixtures'
import {umbrella} from './terraceFurniture'
import {apron,bins,edge,garageFace,join,outer,planters,returnLevel,seats,sign,stair,turn} from './airbSite'
import {brown} from './airbBays'

const rim='#cfc4ad',metal='#5e6462',bronze='#574740',rail='#333737'
const level=(u:number,v:number)=>apron.level(u,v)!
function brick(s:Section,l:number,r:number,v:number,d:number,h:number,base=16.03){
  s.block(l,r,base,h-.058,v,d,brown,STACK_BRICK)
  s.block(l-.016,r+.016,h-.058,h,v-.016,d+.016,rim,SANDED)
}
function retaining(s:Section){
  const {a,b,low,high,toe,nosing}=stair
  brick(s,turn-.136,turn+.121,garageFace,-1.871,18.402,14.84)
  brick(s,-50.232,-35.46,edge-.115,edge+.115,17.869)
  for(const [l,r,v,d,h] of planters){
    brick(s,l,l+.234,v,d,h)
    brick(s,r-.231,r,v,d,h)
    for(const z of [v,d-.225]){
      s.block(l+.234,r-.231,16.031,h-.058,z,z+.225,brown,STACK_BRICK)
      s.block(l+.249,r-.246,h-.058,h,z-.016,z+.241,rim,SANDED)
    }
  }
  // Thin nosings cast a shadow against the lighter concrete risers.
  const step=(nosing-toe)/2
  for(let j=0;j<3;j++){
    const x=toe+j*step,y=low+(high-low)*(j+1)/3
    s.block(x,x+(j===2?.164:step),low-.149,y-.033,a-.023,b+.023,'#a19a8d',SANDED)
    s.block(x-.024,x+(j===2?.007:step),y-.033,y,a-.023,b+.023,'#c8bca6',EXPOSED)
    s.block(x+.015,x+.048,y,y+.003,a+.02,b-.02,metal)
  }
  // The continuous rail turns the side of the upper bed and follows
  // the incline down to the little paved landing at the stair foot.
  const x=outer-.091,y=low+.814,z=b-.099
  s.pipe([x,y,z],[nosing+.334,y,z],.024,metal,8)
  for(const u of [x+.173,nosing+.212])s.pipe([u,y-.021,b+.02],[u,y-.021,z],.018,metal)
  const stations=[z,b,4.32,7.81,join]
  for(let i=1;i<stations.length;i++){
    const v=stations[i-1],w=stations[i]
    s.pipe([x,returnLevel(v)+.814,v],[x,returnLevel(w)+.814,w],.024,metal,8)
  }
  for(const v of [2.93,4.29,5.68,7.12,8.53,10.20,join]){
    const h=returnLevel(v)+.814
    s.pipe([x,h,v],[x,h-.088,v],.015,metal)
    s.pipe([x,h-.088,v],[outer+.003,h-.088,v],.016,metal)
    s.pipe([outer-.016,h-.088,v],[outer+.006,h-.088,v],.043,metal)
  }
}

function table(s:Section,u:number,v:number,blue:boolean){
  const y=level(u,v)
  const t=s.turn(u,v,blue?.214:.71)
  umbrella(t,0,y,0,1.29,.13,blue?'#0861b5':'#f9bd34',0,false,2.533)
  t.post(0,y-.046,0,.236,.081,bronze,10)
  t.post(0,y+.028,0,.076,.698,rail,8)
  t.post(0,y+.73,0,.593,.045,bronze,16,.592,PERFORATED_STEEL)
  for(let i=0;i<4;i++){
    const seat=t.turn(0,0,i*Math.PI/2)
    const p=seat.at
    for(const dx of [-.143,.143]){
      // Round tubes return underneath each seat to the central support.
      const line:XYZ[]=[[0,y+.154,0],[dx,y+.062,.279],[dx,y+.062,.776],
        [dx,y+.112,.846],[dx,y+.425,.846]]
      for(let j=1;j<line.length;j++)seat.pipe(line[j-1],line[j],.022,rail,4)
    }
    seat.box(0,y+.447,.851,.454,.043,.396,bronze,PERFORATED_STEEL)
    const a=p(-.211,y+.449,1.021),b=p(.211,y+.449,1.021)
    const c=p(.203,y+.86,1.089),d=p(-.203,y+.86,1.089)
    seat.g.quad(a,b,c,d,bronze,PERFORATED_STEEL)
    seat.g.quad(b,a,d,c,bronze,PERFORATED_STEEL)
    for(const k of [-1,1])seat.pipe([k*.212,y+.441,1.021],[k*.201,y+.865,1.09],.014,bronze,4)
    seat.box(0,y+.865,1.09,.42,.026,.023,bronze)
  }
}
function mailbox(s:Section){
  const t=s.turn(-37.36,-2.388,Math.PI/2),caseTint='#d1cdc2',y=17.34
  for(const x of [-1.083,1.083]){
    t.box(x,y+.834,.149,.069,1.835,.098,caseTint,ALUMINUM)
    t.box(x,y-.022,.149,.195,.091,.17,'#97938a')
  }
  t.block(-1.072,1.072,y+.396,y+1.742,-.119,.156,'#807f77',ALUMINUM)
  for(const h of [.37,1.763])t.box(0,y+h,.021,2.196,.053,.461,caseTint,ALUMINUM)
  for(let i=0;i<5;i++){
    const x=(i-2)*.407,n=i<3?6:2
    for(let j=0;j<n;j++){
      const h=y+.414+1.317*(j+.5)/n
      t.box(x,h,.179,.398,1.317/n-.009,.049,caseTint,ALUMINUM)
      t.box(x-.143,h,.21,.023,.017,.012,metal)
      if(!j)t.box(x+.043,h+.017,.205,.193,.022,.012,'#938e81')
    }
  }
}
function fittings(s:Section){
  const y=level(-45.464,6.12)
  const bench=s.turn(-45.46,6.293,-Math.PI/2)
  for(let i=0;i<8;i++){
    const z=i<5?.215-i*.093:-.232-(i-5)*.031
    bench.box(0,y+(i<5?.427:.52+(i-5)*.115),z,2.013,i<5?.044:.106,.078,bronze,ALUMINUM)
  }
  for(const x of [-.923,.923]){
    for(const k of [-1,1])bench.pipe([x,y-.039,k*.217],[x,y+.42,k*.136],.043,bronze)
    bench.pipe([x,y+.399,.153],[x,y+.602,.158],.023,bronze)
    bench.pipe([x,y+.592,.156],[x,y+.592,-.259],.024,bronze)
    bench.pipe([x,y+.427,-.16],[x,y+.789,-.306],.037,bronze)
  }
  // Bicycle stands on the garage side of the terrace.
  for(let i=0;i<5;i++){
    const t=s.turn(-43.34+i*.883,-7.552)
    if(i!==1&&i!==3)parkedBike(s.g,...t.at(.139,17.337,.086),t.grid.angle+(i===2?-1.42:1.507),
      ['#bdc6ce','','#355472','','#9b402b'][i])
    t.box(0,18.087,0,.043,.052,.783,metal)
    for(const z of [-.379,.379])t.post(0,17.302,z,.024,.797,metal,6)
  }
  for(const [i,[u,v]] of bins.entries()){
    const h=level(u,v),t=s.turn(u,v,Math.PI/2)
    const c=i?'#1355a4':'#635348'
    t.post(0,h-.022,0,.337,.801,'#a39c90',12,.337,AGGREGATE)
    t.post(0,h+.777,0,.353,.081,c,12,.346,ALUMINUM)
    const point=(j:number,z:number)=>t.at(.267*Math.cos(j*Math.PI/9),h+.849+.151*Math.sin(j*Math.PI/9),z)
    for(let j=0;j<9;j++){
      t.g.quad(point(j,-.219),point(j+1,-.219),point(j+1,.219),point(j,.219),c,ALUMINUM)
      t.g.tri(t.at(0,h+.844,.207),point(j,.207),point(j+1,.207),'#252625')
    }
    t.box(0,h+.55,.339,.181,.236,.011,'#eae6df')
    t.face(-.06,.06,h+.613,h+.648,.347,c)
  }
  const board=s.turn(...sign,Math.PI/2)
  board.box(0,16.764,0,.876,.564,.187,'#8a827e',SANDED)
  board.box(0,17.842,0,.879,1.669,.161,'#1e3c6b',ALUMINUM)
  board.box(0,17.764,0,.884,.059,.166,'#ecd187')
}
export function airbCourt(g:Batch){
  const s=new Section(g,airbGrid)
  courtPaving(s,apron)
  retaining(s)
  mailbox(s)
  fittings(s)
  for(const [u,v,blue] of seats)table(s,u,v,blue)
}
