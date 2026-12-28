import {ALUMINUM,BOND,CURVED_BLOCK,MEMBRANE,type XYZ} from './mesh'
import type {Section} from './construction'
import {channelLetters} from './studentLetters'
import {bendSlope,musicWest,musicEast,musicLights,musicFront} from './musicMediaPlan'
import {lights,roofGrid,cream,type Detail} from './musicMediaShared'

const brick='#bd754e',buff='#d9ad78',metal='#373d43',cap='#b2ada2'
const crown=6.332,base=-8.021
const bands=[-6.698,-2.512,-1.314,-.117,1.079,2.276,3.473,4.67,5.867]
const windowRows=[[-6.462,-4.773],[-2.356,-1.421],[2.431,3.368]]
const norm=(u:number)=>Math.hypot(1,bendSlope(u))

// Every ribbon of brick, drip ledge and projecting rail uses the same
// outward normal. At the west return the normal turns through nearly 50°.
function facade(s:Section,d:Detail){
  const n=(x:number):XYZ=>{
    const a=bendSlope(x),k=norm(x)
    return [(-s.grid.c*a-s.grid.s)/k,0,(s.grid.c-s.grid.s*a)/k]
  }
  const P=(x:number,y:number,h=0)=>s.at(x-h*bendSlope(x)/norm(x),y,musicFront(x)+h/norm(x))
  const bays=musicLights.map(u=>[u-.553/norm(u),u+.553/norm(u)])
  const sections=[musicWest,...bays.flat(),musicEast]
  const cuts=[musicWest]
  for(let j=1;j<sections.length;j++){
    const u=sections[j-1],v=sections[j]
    const steps=Math.ceil((v-u)/(d.near?.76:1.36))
    for(let k=1;k<=steps;k++)cuts.push(u+(v-u)*k/steps)
  }
  // Unroll the changing tangent into one continuous set of masonry
  // coordinates. The curved material uses 12-inch units. Scale only
  // the horizontal coordinate for the measured eight-inch face brick.
  let course=0
  for(let j=1;j<cuts.length;j++){
    const a=cuts[j-1],b=cuts[j],mid=(a+b)/2
    const width=1.5*Math.hypot(b-a,musicFront(b)-musicFront(a))
    course+=width
    const skin=(y:number,h:number,tint:string,depth=0,m=CURVED_BLOCK)=>{
      s.g.smoothPanel([P(b,y,depth),P(b,h,depth),P(a,h,depth),P(a,y,depth)],
        [n(b),n(b),n(a),n(a)],tint,m,-course,y-.003658,width,h-y)
    }
    const sill=(y:number,start:number,end:number,tint:string,m=0)=>
      s.g.quad(P(a,y,start),P(a,y,end),P(b,y,end),P(b,y,start),tint,m)
    if(bays.some(([l,r])=>mid>l&&mid<r)){
      let y=base
      for(const [lo,hi] of windowRows){
        skin(y,lo,brick)
        sill(lo,-.351,0,buff)
        sill(hi,0,-.365,brick)
        y=hi
      }
      skin(y,crown,brick)
    }else skin(base,crown,brick)
    // Roof falls towards the drains behind the bullnose coping.
    s.g.quad(s.at(a,6.093,59.954),P(a,6.173),P(b,6.173),s.at(b,6.093,59.954),'#80574f',MEMBRANE)
    skin(crown,crown+.063,cap,.064,ALUMINUM)
    sill(crown+.063,-.216,.064,cap,ALUMINUM)
    if(!d.near)continue
    s.g.quad(P(a,6.083,-.216),P(a,crown+.063,-.216),P(b,crown+.063,-.216),P(b,6.083,-.216),brick)
    for(const h of bands){
      skin(h-.026,h+.049,buff,.043)
      sill(h+.049,0,.043,'#e1b784')
      sill(h-.026,.043,0,'#925930')
    }
    // The gallery-top metal rail casts a second curved line below the coping.
    if(mid>-38.16&&mid< -2.073){
      skin(6.157,6.302,metal,.721,ALUMINUM)
      sill(6.302,.632,.721,'#767775',ALUMINUM)
      sill(6.157,.721,.632,metal)
    }
  }
  for(const [a,b] of bays){
    const u=(a+b)/2
    const turn=Math.atan2(musicFront(b)-musicFront(a),b-a)
    const width=Math.hypot(b-a,musicFront(b)-musicFront(a))
    const t=s.turn(u,(musicFront(a)+musicFront(b))/2,turn)
    for(const [low,h] of windowRows){
      lights(t,d,-width/2,width/2,low,h,1,.172,low< -4?h-.463:undefined,metal,'#475657')
      for(const dir of [-1,1]){
        const p=t.at,l=dir*width/2
        const z=dir===1?0:-.414
        t.g.quad(p(l,low,z),p(l,h,z),p(l,h,-.414-z),p(l,low,-.414-z),brick,BOND)
      }
      if(low< -4)t.face(-width/2,width/2,h-.425,h,-.159,'#d3cfc2')
    }
  }
  if(!d.near)return
  for(let j=0;j<=16;j++){
    const u=-37.814+j*2.208
    const t=s.turn(u,musicFront(u),Math.atan(bendSlope(u)))
    t.box(0,6.214,.342,.094,.155,.792,metal,ALUMINUM)
    t.pipe([0,5.903,-.028],[0,6.231,.59],.047,metal,5)
    t.box(0,6.071,.027,.146,.454,.078,metal,ALUMINUM)
  }
  const center=-37.267,theta=Math.atan(bendSlope(center)),radius=10.6
  const sign=s.turn(center,musicFront(center),theta).turn(0,-radius)
  channelLetters(sign,'MUSIC AND MEDIA BUILDING',3.281,4.035,.168,radius+.012,metal,'#312f2d','#4e382c',.033,.001,false,12,true)
}

function roofs(s:Section,d:Detail){
  const a=-34.868,b=-16.046,c=musicEast,tint='#82574e'
  roofGrid(s,[-29.888,-28.38,-24,-15,-4,-2.38],[42.39,45.921],(x,z)=>5.2+.000566*x+.018479*z,tint,5.772)
  roofGrid(s,[a,-30.56,-26,-21,b],[45.921,48.1,52.914,57.737,59.954],
    (x,z)=>6.385+.000829*x-.004827*z,tint,5.776)
  roofGrid(s,[b,-10,-6,c],[45.921,48.1],()=>6.048,tint,5.676)
  roofGrid(s,[b,-10,-6,c],[48.1,52.84,57.737],(x,z)=>4.553-.010129*x+.016446*z,'#956962',5.113)
  roofGrid(s,[b,-10,-6,c],[57.737,59.954],()=>6.092,tint,5.761)
  roofGrid(s,[c,1.84,5.272],[55.081,60.563],()=>5.365,'#c38c71',5.045)
  s.curb(b,-1.775,47.756,57.933,5.273,6.21,'#b0a796',cap,.164)
  s.block(-34.867,-34.621,5.593,6.324,45.921,59.954,brick,BOND)
  s.block(-29.888,-2.38,5.976,6.308,47.397,47.592,brick,BOND)
  s.block(-2.616,-2.38,5.731,6.242,42.667,47.592,cream)
  if(!d.near)return
  // Flashing over the movement joint and a small plant group at the west end.
  s.block(-30.427,-30.016,6.101,6.157,46.13,59.935,'#ac7870',MEMBRANE)
  s.box(-31.886,6.474,48.82,1.704,.734,1.673,'#807e75',ALUMINUM)
  for(const x of [-32.463,-31.58]){
    s.post(x,6.752,48.626,.124,.486,'#88867e',8,.169,ALUMINUM)
    s.post(x,7.238,48.626,.237,.075,'#c5bfb1')
  }
}

export function musicBrick(s:Section,d:Detail){
  facade(s,d)
  roofs(s,d)
  // End walls follow the change in level at the smaller service projection.
  s.turn(musicEast,0,-Math.PI/2).face(-musicFront(musicEast),-45.921,base,crown,0,brick,BOND)
  s.turn(-2.38,0,-Math.PI/2).face(-45.921,-42.39,base,5.731,0,cream)
  s.turn(0,45.921,Math.PI).face(-musicEast,2.38,base,6.048,0,brick,BOND)
  s.turn(musicWest,0,Math.PI/2).face(59.954,musicFront(musicWest),base,crown,0,brick,BOND)
  s.turn(-34.868,0,Math.PI/2).face(45.921,59.954,base,6.19,0,brick,BOND)
  s.turn(0,59.954,Math.PI).face(34.868,-musicWest,base,6.174,0,brick,BOND)
  s.turn(0,45.921,Math.PI).face(29.888,34.868,base,6.163,0,brick,BOND)
  s.turn(0,42.39,Math.PI).face(2.38,29.888,base,6.015,0,brick,BOND)
  s.turn(5.272,0,-Math.PI/2).face(-60.563,-55.081,base,5.045,0,cream)
  s.turn(0,55.081,Math.PI).face(-5.272,1.806,base,5.045,0,cream)
  s.face(musicEast,5.272,base,5.045,60.563,cream)
}
