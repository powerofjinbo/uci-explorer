import { sansLetters, sansWidth } from './sansLetters'
import type { Batch } from './mesh'
import { ALUMINUM, FOYER, FORMED, GLASS, LIGHT, MEMBRANE, SANDED } from './mesh'
import type { Inscriptions } from './craft'
import type { Section } from './construction'
import { outlineAt, type XY } from './surveySites'
import {
  boxWest, canopyFace, canopyHigh, canopyLow, corner, eastFront, first, floor, flyFront,
  frontFascia, glassFront, glassSide, headline, hood, joinEast, joinWest, outerPost, pitch,
  sideFascia, toHouse, upperBack, upperEast, upperWest, westFront,
} from './barclayPlan'

const oxide='#333745',dark='#191b21',steel='#454757',aluminum='#c6c4be',gold='#e4cfac'
const concrete='#d8bdab',trim='#e2c8b1',ink='#302821'
const topSash=4.762
const width=3*pitch
const extrusion=canopyFace-glassFront
const archEdge=frontFascia-glassFront

function cladding(e:Section,a:number,b:number,near:boolean){
  e.block(a,b,headline,hood,-.231,0,oxide,ALUMINUM)
  if(!near)return
  e.face(a,b,6.032,6.094,.006,dark)
  e.face(a,b,6.008,6.032,.006,steel)
  e.block(a,b,hood-.047,hood+.007,-.363,.009,steel,ALUMINUM)
  const n=Math.max(1,Math.round((b-a)/2.551))
  for(let i=1;i<n;i++){
    const x=a+i*(b-a)/n
    e.face(x-.01,x+.01,headline,hood,.017,dark)
  }
}

function shoulder(s:Section,near:boolean){
  // The U-shaped strip behind the triangular front roof remains exposed
  // around both corners of the taller house and the east plant room.
  s.block(386.024,413.036,-4.07,5.323,flyFront,-50.16,concrete,FORMED)
  const left=toHouse(first,glassFront)[0]
  const right=toHouse(glassSide,joinEast(glassSide))[0]
  s.block(upperWest,left,-4.103,5.579,-50.16,westFront,concrete,FORMED)
  s.block(left,right,-4.113,5.552,-50.16,westFront,'#c0987b',FOYER)
  s.block(right,upperEast,-4.453,5.563,upperBack,eastFront,concrete,FORMED)
  s.block(413.036,right,-4.112,5.561,upperBack,-50.16,concrete,FORMED)
  const p=toHouse(joinWest(frontFascia),frontFascia),q=toHouse(sideFascia,joinEast(sideFascia))
  const tip=toHouse(sideFascia,frontFascia)
  const plan:XY[]=[
    [upperWest,-50.16],[386.024,-50.16],[386.024,upperBack],[upperEast,upperBack],
    [upperEast,eastFront],q,tip,p,[upperWest,westFront],
  ]
  s.g.shell(outlineAt(s.grid,plan),[],5.406,7.011,oxide,oxide)
  s.g.cap(outlineAt(s.grid,plan),[],7.032,'#876966',MEMBRANE)
  // Short returns and deep cheeks running back to the upper plant room.
  for(const [a,b,v] of [[upperWest,p[0],westFront],[q[0],upperEast,eastFront]])
    cladding(s.turn(0,v+.012),a,b,near)
  cladding(s.turn(upperWest-.011,0,Math.PI/2),upperBack,westFront,near)
  cladding(s.turn(upperEast+.012,0,-Math.PI/2),-eastFront,-upperBack,near)
  s.block(413.042,upperEast,6.752,hood,upperBack,upperBack+.205,oxide)
  s.block(upperWest,386.024,6.833,hood,-50.16,-49.956,oxide)
  if(near){
    for(const [x,z] of [[381.671,-48.169],[411.473,-43.591]]){
      s.post(x,7.021,z,.273,.316,'#b6ada1',9)
      s.post(x,7.329,z,.321,.088,'#d5cbc1',9)
    }
  }
}

function doubleDoor(e:Section,x:number){
  e.box(x,.319,.076,2.117,.103,.173,dark)
  for(const d of [-1,1]){
    e.box(x+d*1.018,-.874,.085,.069,2.401,.128,dark)
    e.box(x+d*.521,floor+.089,.064,.97,.138,.1,dark)
    e.box(x+d*.024,-.839,.071,.038,2.319,.104,oxide)
    e.box(x+d*.126,-1.014,.189,.032,.567,.047,aluminum,ALUMINUM)
    e.box(x+d*.508,-1.013,.133,.733,.036,.044,aluminum,ALUMINUM)
    for(const y of [-1.284,-.757])e.box(x+d*.126,y,.12,.032,.032,.133,aluminum,ALUMINUM)
  }
}

function windows(e:Section,length:number,side:boolean,near:boolean,film?:Batch){
  const p=e.at,glass=film??e.g
  const a=side?0:-length,b=side?length:0
  for(const [lo,hi] of [[floor+.019,1.406],[1.923,topSash+.02]]){
    glass.quad(p(b,lo,0),p(b,hi,0),p(a,hi,0),p(a,lo,0),'#3f5357',GLASS,3,1)
  }
  e.block(a,b,1.372,1.972,-.144,.041,oxide)
  e.block(a,b,topSash,headline,-.346,.19,oxide,ALUMINUM)
  const span=length/3
  for(let i=0;i<=3;i++){
    const x=a+span*i
    if(!side||i!==0){
      e.post(x,floor-.117,-.03,.381,headline-floor+.118,oxide,near?16:7,.381,ALUMINUM)
      if(near)e.post(x,floor-.034,-.03,.411,.119,steel,12)
    }
    e.post(x,floor-.106,outerPost-glassFront,.159,canopyLow-floor+.181,aluminum,near?12:6,.159,ALUMINUM)
    if(!near)continue
    e.post(x,floor-.05,outerPost-glassFront,.171,.249,steel,10)
    e.post(x,canopyLow-.327,outerPost-glassFront,.17,.344,oxide,10)
    if(i===3)break
    for(const k of [1,2]){
      const u=x+k*span/3
      e.block(u-.012,u+.012,1.968,topSash,-.014,.011,dark)
      if(i===2||side)e.block(u-.016,u+.016,floor,1.393,-.017,.013,dark)
    }
    if(!side&&i<2)doubleDoor(e,x+span*.5)
  }
  if(near){
    e.block(a,b,floor+.003,floor+.134,-.171,.062,dark,ALUMINUM)
    e.block(a,b,.318,.389,-.083,.083,dark)
    e.block(a,b,topSash-.081,topSash,-.094,.093,dark)
    e.block(a,b,headline-.053,headline,.187,.211,dark)
  }
}

// Use the same section looking out through either facade. Its origin is
// the shared dark cylindrical post at the glass corner, v points outwards.
function portico(e:Section,side:boolean,text?:Inscriptions,film?:Batch){
  const near=!!text,sign=side?1:-1
  const length=side?glassFront-joinEast(glassSide):width
  const depth=extrusion-.696
  const l=side?-depth:-length-extrusion
  const r=side?length+extrusion:extrusion
  windows(e,length,side,near,film)
  if(side)cladding(e.turn(0,archEdge+.013),-archEdge,length+archEdge,near)
  else cladding(e.turn(0,archEdge+.013),-length-archEdge,archEdge,near)
  e.block(l,r,canopyLow,1.159,depth,extrusion,aluminum,ALUMINUM)
  e.block(l,r,1.159,canopyHigh,depth,extrusion,oxide,ALUMINUM)
  const a=side?0:-length,b=side?length:depth
  const p=e.at,glass=film??e.g
  const x=p(a,2.249,0),y=p(a,1.964,depth),z=p(b,1.964,depth),w=p(b,2.249,0)
  glass.quad(x,y,z,w,'#39454a',GLASS,10)
  if(film)glass.quad(w,z,y,x,'#4c585b',GLASS,10)
  e.block(a,b,2.053,2.261,0,.182,steel,ALUMINUM)
  if(!near)return
  e.face(l,r,1.146,1.182,extrusion+.006,dark)
  e.block(l,r,canopyHigh-.047,canopyHigh+.021,depth-.012,extrusion+.014,steel,ALUMINUM)
  const pitch=length/3
  for(let i=0;i<=12;i++){
    const u=sign*i*pitch*.25,large=i%4===0
    const d=large?.112:.029
    if(large){
      e.box(u,1.541,depth*.5,d*2,1.15,depth,oxide,ALUMINUM)
      e.box(u,.957,depth*.5,.291,.118,depth,steel)
    }else{
      e.pipe([u,2.249,.06],[u,1.963,depth],.044,steel,4)
    }
    if(i===12)continue
    const j=u+sign*pitch*.125
    e.box(j,canopyLow-.016,extrusion-.319,.138,.048,.142,'#ffe1af',LIGHT)
  }
  for(let i=1;i<=11;i++){
    const u=sign*pitch/3*(i-1)
    if(u>l&&u<r)e.face(u-.009,u+.009,canopyLow,canopyHigh,extrusion+.013,dark)
  }
  const mid=sign*length*.5,title='IRVINE BARCLAY THEATRE'
  const h=780/sansWidth(title)
  sansLetters(e.turn(0,extrusion),title,mid-3.9,1.725-h*.5,h,'#fff1cb',.037,.016,14,LIGHT)
}

function ticketWindow(s:Section,text:Inscriptions){
  const e=s.turn(0,westFront)
  e.block(380.412,382.802,-1.193,.359,.002,.133,dark,ALUMINUM)
  e.face(380.48,382.741,-1.121,.281,.137,'#506163',GLASS,2)
  e.block(380.389,382.799,-1.174,-1.071,.118,.348,steel,ALUMINUM)
  e.block(381.578,381.626,-1.139,.326,.133,.173,oxide)
  // Graphic panels have their own original colour fields. No photography
  // is embedded in the large theatre banner or the smaller display.
  const a=boxWest+.364,w=5.239
  e.block(a,a+w,-1.657,2.124,.017,.141,ink)
  e.face(a+.059,a+w-.059,-1.61,2.073,.147,'#b08045',FOYER)
  for(let j=0;j<6;j++){
    const u=a+.072+j*.733
    e.g.quad(e.at(u,-1.51,.16),e.at(u+.607,-1.51,.16),
      e.at(u+1.412,1.96,.16),e.at(u+.815,1.96,.16),
      ['#436c71','#947a52','#c49b3f','#c68657','#596352','#874f44'][j],FOYER)
  }
  e.face(a+.22,a+w-.209,-.782,.413,.176,'#385760',FOYER)
  text.put(e.at(a+w*.5,-.198,.202),e.grid.angle,'Barclay',3.979,.899,'#ffeecc')
  e.block(376.986,379.497,-.168,.742,.014,.156,dark)
  e.face(377.038,379.428,-.121,.684,.173,'#734d3c',FOYER)
  e.face(377.21,379.264,-.023,.013,.18,gold,LIGHT)
  text.put(e.at(378.227,.356,.192),e.grid.angle,'BOX OFFICE',1.933,.264,'#fff2d8')
  for(const x of [371.82,376.8,379.699]){
    e.box(x,-.528,.056,.286,.156,.083,ink)
    e.face(x-.106,x+.106,-.562,-.501,.103,'#ffdda3',LIGHT)
  }
  e.face(boxWest,upperWest,1.223,1.268,.009,'#99775d',SANDED)
  e.face(upperWest,382.976,.468,.492,.009,trim)
}

export function barclayEntry(s:Section,f:Section,text?:Inscriptions,film?:Batch){
  shoulder(s,!!text)
  for(const side of [false,true]){
    const e=f.turn(corner,glassFront,side?-Math.PI/2:0)
    portico(e,side,text,film)
  }
  if(text)ticketWindow(s,text)
}
