import {fieldLights,behaviorLevel} from './behaviorSite'
import {type Section} from './construction'
import {ALUMINUM,EXPOSED,LIGHT,MULCH} from './mesh'
import {lowBeds,planters} from './plazaGrove'
import {lectureBase,signs,sill,metal,white,turn,whiteSteel} from './plazaPlan'
import {lowerLevel,upperLevel,lectureBeds,lectureBenches,lecturePost,bikeLamp,bikeRow,poolPots} from './plazaSite'
import {outlineAt,plan,ecologyGrid,behaviorGrid,plazaGrid,socialLectureGrid,type XY} from './surveySites'
import {ecologyGround,hangingLamp,lantern,lanternNeck} from './ecologySite'
import type {Luminaire} from './siteField'

const iron='#302e2d'
const aggregate='#b4a598'
const mulch='#5e4431'

export function bed(s:Section,u:number,v:number,w:number,d:number,y:number,h:number,soil:number){
  const t=s.turn(u,v),e=.191
  const outer:XY[]=[[-w,-d],[-w,d],[w,d],[w,-d]]
  const inner:XY[]=[[-w+e,-d+e],[-w+e,d-e],[w-e,d-e],[w-e,-d+e]]
  const p=outlineAt(t.grid,inner)
  t.g.cap(outlineAt(t.grid,outer),[p],y+h,'#d7cbb5',EXPOSED)
  t.g.cap(p,[],soil,mulch,MULCH)
  t.edges(outer,(f,_i,len)=>{
    f.face(0,len,y-.302,y+h-.021,0,aggregate,EXPOSED)
    f.face(0,len,y+.029,y+.061,.008,'#76695d')
    f.box(len/2,y+h-.025,-.087,len,.047,.209,'#dac9b2',EXPOSED)
    f.box(len/2,y+h-.071,.007,len,.023,.017,'#867a70')
    if(len>2.94)f.box(len/2,y+h/2,.002,.011,h-.028,.012,'#867a6b')
  })
  t.edges(inner,(f,_i,len)=>{
    f.turn(len,0,Math.PI).face(0,len,soil-.132,y+h,0,'#8e7967',EXPOSED)
  })
}

// Black single-ring stands, set into circular surface plates.
export function stands(s:Section,n:number,spacing:number,level:number|((x:number)=>number)){
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*spacing,t=s.turn(x,0,.233)
    const y=typeof level==='number'?level:level(x)
    t.post(0,y-.014,0,.098,.038,iron,9,.098,ALUMINUM)
    t.post(0,y+.023,0,.032,.909,iron,8,.032,ALUMINUM)
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9,b=(i+1)*Math.PI/9
      t.pipe([.246*Math.cos(a),y+.609+.246*Math.sin(a),0],
        [.246*Math.cos(b),y+.609+.246*Math.sin(b),0],.021,iron,5)
    }
  }
}

// The hanging bell and its two cast scrolls differ from the black
// cylindrical campus lights on either side of the lecture hall.
const bells=[
  [...bikeLamp,upperLevel,0],[22.05,28.844,lowerLevel,-.162],[10.586,38.844,upperLevel,turn],
  [46.447,33.799,lowerLevel,turn],
]
const lampOffset=.751
export function plazaLights():Luminaire[]{
  const result=bells.map(([u,v,y,a])=>{
    const [x,z]=plan(plazaGrid,u+lampOffset*Math.cos(a),v+lampOffset*Math.sin(a))
    return {x,z,y:y+3.464,reach:8.092,intensity:.695}
  })
  const [x,z]=plan(socialLectureGrid,...lecturePost)
  result.push({x,z,y:lectureBeds[0].soil+3.474,reach:7.854,intensity:.619})
  for(const [u,v,y,a] of [hangingLamp,lantern]){
    const [x,z]=plan(ecologyGrid,u+(a==null?0:lampOffset*Math.cos(a)),v+(a==null?0:lampOffset*Math.sin(a)))
    result.push({x,z,y:y+3.464+(a==null?lanternNeck:0),reach:8.092,intensity:.66})
  }
  for(const [i,[u,v]] of fieldLights.entries()){
    const [x,z]=plan(behaviorGrid,u+(i===1?-lampOffset:lampOffset),v)
    result.push({x,z,y:(behaviorLevel(u,v)??5.9)+3.464,reach:8.081,intensity:.685})
  }
  return result
}
export function bell(s:Section,y:number){
  const x=lampOffset
  s.post(0,y-.131,0,.218,.261,'#c8c1b6',12,.197)
  s.post(0,y+.13,0,.151,.148,whiteSteel,12,.104)
  s.post(0,y+.26,0,.073,4.173,white,12,.059,ALUMINUM)
  s.post(0,y+4.43,0,.081,.062,sill,12,.035)
  s.pipe([0,y+3.938,0],[x,y+3.938,0],.044,white,8)
  for(const d of signs){
    s.pipe([0,y+3.936+d*.063,0],[x,y+3.936+d*.063,0],.018,sill)
    let u=0,h=y+3.936+d*.451
    for(let i=1;i<=7;i++){
      const a=i*Math.PI/14
      const p=.341*(1-Math.cos(a)),q=y+3.936+d*(.45-.384*Math.sin(a))
      s.pipe([u,h,0],[p,q,0],.026,sill)
      u=p;h=q
    }
  }
  s.post(x,y+3.621,0,.04,.432,whiteSteel,8)
  s.post(x,y+3.632,0,.112,.131,sill,10,.069)
  s.post(x,y+3.393,0,.343,.241,white,18,.103,ALUMINUM)
  s.post(x,y+3.37,0,.363,.047,whiteSteel,18,.342,ALUMINUM)
  s.post(x,y+3.309,0,.216,.058,'#fceed4',14,.291,LIGHT)
}

export function bins(s:Section,base:number){
  for(const d of signs){
    const x=d*.393,c=d<0?'#987c5d':'#284f9e'
    const b=base+.67
    s.post(x,base-.027,0,.316,.702,aggregate,18,.316,EXPOSED)
    s.post(x,b,0,.322,.043,c,18,.321,ALUMINUM)
    s.post(x,b+.04,0,.184,.135,'#221e1b',16)
    s.post(x,b+.173,0,.281,.044,c,18,.204,ALUMINUM)
    s.post(x,b+.217,0,.205,.023,c,18,.042,ALUMINUM)
    for(const side of signs){
      // The two openings are cut back beneath a shallow domed hood.
      const g=s.turn(x,0,side===1?0:Math.PI)
      for(let i=-3;i<3;i++){
        const p=i*Math.PI/10,q=(i+1)*Math.PI/10
        const edge=(a:number,r:number,h:number)=>g.at(r*Math.cos(a),b+h,r*Math.sin(a))
        s.g.quad(edge(p,.32,.039),edge(p,.281,.175),edge(q,.281,.175),edge(q,.32,.039),c,ALUMINUM)
      }
      g.box(0,b+.112,.177,.371,.121,.017,'#221e1b')
      g.box(0,b-.05,.313,.269,.083,.014,'#ddd4c8')
      for(const a of [-.017,.009])g.face(-.068,.068,b-.049+a,b-.039+a,.322,c)
    }
  }
}

function roadside(s:Section){
  // The west cheek wall sits beside the longer end of the steps.
  // Two seat-height concrete blocks return along the edge of the lane.
  for(const [i,p] of lectureBenches.entries()){
    const h=i?5.242:4.981
    s.g.cap(outlineAt(s.grid,p),[],h,'#c9bda9',EXPOSED)
    s.edges(p,(t,_j,d)=>{
      t.face(0,d,3.804,h-.032,0,'#84776a',EXPOSED)
      t.box(d/2,h-.022,-.061,d,.044,.14,'#c9bda9',EXPOSED)
    })
  }
  for(const {outer,soil,top,pad} of lectureBeds){
    const [x,z]=outer.reduce(([u,v],[a,b])=>[u+a/outer.length,v+b/outer.length],[0,0])
    const inner=outer.map(([a,b]):XY=>{
      const k=pad*1.373/Math.hypot(a-x,b-z)
      return [a+k*(x-a),b+k*(z-b)]
    })
    const hole=outlineAt(s.grid,inner)
    s.g.cap(outlineAt(s.grid,outer),[hole],top,'#d9cbb6',EXPOSED)
    s.g.cap(hole,[],soil,mulch,MULCH)
    s.edges(outer,(t,_i,d)=>{
      t.face(0,d,3.637,top-.025,0,'#807467',EXPOSED)
      t.box(d/2,top-.018,-pad*.461,d,.036,pad*.974,'#d0c1ac',EXPOSED)
      for(let u=1.323;u<d-.09;u+=1.381)t.face(u-.005,u+.006,4.112,top-.031,.004,'#5e5446')
    })
    s.edges(inner,(t,_i,d)=>t.turn(d,0,Math.PI).face(0,d,soil-.164,top,0,'#9d8d79',EXPOSED))
  }
  postLamp(s.turn(...lecturePost),lectureBeds[0].soil)
  lectureRail(s)
}
export function postLamp(t:Section,y:number,extension=0){
  t.post(0,y-.078,0,.249,.112,'#bcb39d',14,.238)
  t.post(0,y+.031,0,.151,.307,'#aea691',12,.127,EXPOSED)
  t.post(0,y+.337,0,.127,.153,'#aaa38f',12,.082,EXPOSED)
  t.post(0,y+.485,0,.083,2.515+extension,'#989281',12,.059,EXPOSED)
  y+=extension
  t.post(0,y+2.952,0,.103,.161,iron,10,.112,ALUMINUM)
  t.post(0,y+3.102,0,.174,.723,extension?'#aaa9a2':'#f4ebcc',8,.174,LIGHT)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    t.post(.174*Math.cos(a),y+3.1,.174*Math.sin(a),.014,.741,iron,6)
  }
  for(const h of [3.089,3.82])t.post(0,y+h,0,.191,.05,iron,8,.191,ALUMINUM)
  t.post(0,y+3.856,0,.189,.047,iron,8,.042,ALUMINUM)
  for(const a of [0,Math.PI]){
    const f=t.turn(0,0,a+.256)
    f.pipe([.068,y+2.834,0],[.281,y+3.067,0],.016,iron,6)
    f.pipe([.279,y+3.067,0],[.099,y+3.126,0],.016,iron,6)
  }
}
function lectureRail(s:Section){
  const a=s.turn(-11.082,1.591,Math.PI/2),c='#686862'
  a.pipe([0,6.132,0],[.251,6.132,0],.025,c,8)
  a.pipe([.251,6.132,0],[2.331,5.16,0],.025,c,8)
  a.pipe([2.331,5.16,0],[2.65,5.16,0],.025,c,8)
  for(const [u,h] of [[0,6.132],[1.287,5.649],[2.65,5.16]])a.post(u,h-1.136,0,.028,1.136,c,8)
}

// Low round pots sit against the stair piers. Each leaf has a visible
// crease and falls to a pointed tip above the aggregate rim.
function urn(t:Section,y:number){
  t.post(0,y-.019,0,.304,.765,aggregate,14,.337,EXPOSED)
  t.post(0,y+.746,0,.339,.035,'#c6b6a0',14,.341,EXPOSED)
  t.post(0,y+.781,0,.296,.004,mulch,14,.296,MULCH)
  for(let i=0;i<16;i++){
    const f=t.turn(0,0,i*2.4),h=i/16,c=i%2?'#345144':'#466344'
    const left=f.at(-.073,y+.769,.056),right=f.at(.073,y+.769,.056)
    const crease=f.at(0,y+.94+.138*h,.215-.093*h)
    const tip=f.at(0,y+1.041+.269*h,.412-.327*h)
    t.g.tri(left,crease,right,c)
    t.g.tri(left,tip,crease,c)
    t.g.tri(right,crease,tip,c)
    t.g.tri(right,tip,left,'#2f4636')
  }
}

export function planting(s:Section,lecture:Section){
  roadside(lecture)
  for(const p of planters)bed(s,...p)
  for(const [u,v,y] of poolPots)urn(s.turn(u,v),y)
  for(const [x,z] of lowBeds){
    for(let j=0;j<5;j++){
      const a=j*2.4,u=Math.sin(a),v=Math.cos(a)
      s.pipe([x+u*.138,6.762,z+v*.124],[x+u*.371,7.656,z+v*.369],.054,'#675141',7,.024)
    }
  }
  for(const [u,v,y,a] of bells)bell(s.turn(u,v,a),y)
  const rack=s.turn(bikeRow.x,bikeRow.z,turn)
  stands(rack,bikeRow.n,bikeRow.spacing,x=>ecologyGround(...plan(rack.grid,x,0))??upperLevel)
  stands(s.turn(40.732,24.815,turn),5,1.156,lowerLevel)
  bins(lecture.turn(-3.227,.497),lectureBase)
  bins(s.turn(38.587,19.716),lowerLevel)
  const p=lecture.turn(11.119,1.342)
  for(let k=0;k<3;k++){
    p.post(k*.888,lectureBase,0,.061,.938,'#d7a544',8)
    p.post(k*.888,lectureBase+.882,0,.066,.031,metal,8)
  }
}
