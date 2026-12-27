import {ShapeUtils,Vector2} from 'three'
import type {Inscriptions} from './craft'
import {Section} from './construction'
import {ALUMINUM,LIGHT,MEMBRANE,SANDED,type Batch} from './mesh'
import {ecologyOneGrid,metric,outlineAt} from './surveySites'
import {oneWalls,mid,high,west,front,back,head,westLip,notch,east,eastWing,entry,exit,
  upper,lowRoof,midRoof,highRoof,loParapet,westRear,rear,inside,south,elbow,
  floor,westCore,north,eastCore,umber,trim,soffit,sand,quarter} from './ecologyOnePlan'
import {rect} from './plazaPlan'
import {skin,seminarRoom} from './ecologyOneFacade'
import {oneRoof} from './ecologyOneRoof'

function parapets(s:Section,detail:boolean){
  // Narrow perimeter curbs stand almost a metre above the first set
  // of roofs. The top two tiers have just low metal flashings.
  function run(u:number,v:number,theta:number,d:number,y=loParapet){
    const t=s.turn(u,v,theta)
    t.block(0,d,lowRoof-.006,y-.031,-.238,0,umber,SANDED)
    t.box(d/2,y-.024,-.117,d+.031,.06,.318,'#b48e70',ALUMINUM)
    if(!detail)return
    t.face(0,d,y-.619,y-.573,.009,'#775442')
    t.face(0,d,y-.563,y-.533,.012,'#cd9d7c')
    for(let u=3.048;u<d;u+=3.048)t.face(u-.009,u+.009,lowRoof,y-.062,.009,'#8b6651')
  }
  run(west,front,quarter,back-front)
  run(westCore,front,Math.PI,westCore-west)
  run(west,back,0,westRear-west)
  run(westRear,back,quarter,rear-back)
  run(westRear,rear,0,eastCore-westRear)
  run(eastCore,rear,-quarter,rear-65.187)
  run(notch,head,Math.PI,notch-westLip)
  run(westLip,head,quarter,north-head)
  run(notch,37.101,-quarter,37.101-head)
  run(eastCore,south,0,notch-eastCore)
  run(eastCore,south,-quarter,south-60.113)
}

// An open passage around 101 runs under two different slabs. There is
// no vertical wall along the projected outline of the upper setback.
function passage(s:Section,text?:Inscriptions){
  // Short columns and upstand beams frame the sides of the open lower
  // corridor. Leave the two transverse entries clear.
  for(const [x,z] of [[-.127,37.947],[-.127,44.416],[12.105,50.291],[19.147,40.373],[-2.965,49.416]]){
    s.box(x,(floor+12.603)/2,z,.418,12.643-floor,.419,sand,SANDED)
    s.box(x,floor+.103,z,.464,.252,.462,trim,SANDED)
    if(text)s.box(x,12.324,z,.636,.22,.641,soffit,SANDED)
  }
  if(text){
    for(const x of [1.816,5.012,11.539,17.305]){
      s.box(x,12.507,44.376,.278,.422,17.741,soffit,SANDED)
      for(let v=36.511;v<54.381;v+=4.571){
        if(x>6.9&&v>37.341&&v<48.251)continue
        s.box(x+.583,12.562,v,.173,.091,1.337,trim,ALUMINUM)
        s.box(x+.583,12.513,v,.118,.031,1.274,'#fff2d9',LIGHT)
      }
    }
  }
}

function base(s:Section,text?:Inscriptions){
  oneWalls.forEach((p,j)=>{
    if(j===5)return
    if(j!==1)s.g.cap(outlineAt(s.grid,p),[],lowRoof,'#b6ae9e',MEMBRANE)
    s.edges(p,(t,i,d)=>{
      if(j===1){
        seminarRoom(t,d,i,!!text)
        if(text&&(i===0||i===4))text.put(t.at(d/2,11.413,.025),t.grid.angle,'101',.417,.17,'#33271d')
      }else{
        // Beyond the lower east court, the next level meets the soil.
        if(j===4&&(i===1||i===3)){
          const [a,b]=metric(s.grid,t.grid.x,t.grid.z)
          if(Math.abs(a-east)<.05&&Math.abs(b-37.088)<.02){
            t.face(0,d,6.064,lowRoof,0,umber,SANDED)
            return
          }
        }
        skin(s,t,d,'lower',text)
      }
    })
  })
  parapets(s,!!text)
  // Low plant space recessed between the wings under the roof cut-out.
  const a=elbow+.011,b=notch-.009
  s.block(a,b,lowRoof-.047,13.472,inside+.034,south-.153,'#a59986',SANDED)
  s.lid(a,b,inside+.034,south-.153,13.496,'#b9a88a',MEMBRANE)
  if(text){
    s.curb(a,b,inside+.034,south-.153,13.473,13.621,'#a89683',trim,.129)
    for(let i=0;i<4;i++){
      s.box(a+1.273+i*.394,13.565,58.57,.12,.147,7.948,'#988e80',ALUMINUM)
    }
  }
}
function overhang(s:Section){
  // A continuous soffit follows the actual perimeter of the second
  // storey. In particular it projects north of the corridor at 101.
  const faces=ShapeUtils.triangulateShape(mid.map(([x,z])=>new Vector2(x,z)),[])
  const points=mid.map(([x,z])=>s.at(x,12.621,z))
  for(const [a,b,c] of faces)s.g.tri(points[a],points[b],points[c],soffit,SANDED)
  s.edges(mid,(t,_i,d)=>{
    t.face(0,d,12.621,lowRoof,0,sand,SANDED)
    t.box(d/2,12.646,-.143,d,.065,.296,trim,ALUMINUM)
  })
  const span=westLip+3.392
  s.box(westLip-span*.5,12.484,north+.313,span,.335,.506,sand,SANDED)
  for(const x of [-2.93,5.627]){
    s.box(x,10.502,north+.931,.493,3.835,.719,sand,SANDED)
    s.box(x,12.315,north+.931,.719,.279,.964,soffit,SANDED)
    s.box(x,8.775,north+.931,.531,.361,.758,trim,SANDED)
  }
}
export function ecologyOne(g:Batch,text?:Inscriptions){
  const s=new Section(g,ecologyOneGrid)
  base(s,text)
  passage(s,text)
  overhang(s)
  for(const [p,y,k] of [[mid,midRoof,'middle'],[high,highRoof,'top']] as const){
    s.g.cap(outlineAt(s.grid,p),[],y,'#aca597',MEMBRANE)
    s.edges(p,(t,_i,d)=>skin(s,t,d,k,text))
  }
  const gate=rect(east,entry,eastWing,exit)
  s.g.cap(outlineAt(s.grid,gate),[],midRoof,'#aaa194',MEMBRANE)
  s.edges(gate,(t,i,d)=>{
    if(i===0)return
    skin(s,t,d,'gate',text)
    t.face(0,d,9.806,lowRoof,0,umber,SANDED)
    t.box(d/2,17.352,-.126,d,.889,.205,sand,SANDED)
  })
  const gap=upper-midRoof
  s.edges(high,(t,_i,d)=>t.face(0,d,midRoof-.041,midRoof+gap+.001,0,trim))
  oneRoof(s,!!text)
}
