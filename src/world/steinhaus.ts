// Steinhaus Hall (502), the renovated elevations facing Bio Sci Plaza.
// Reference photos: sva-architects.com/projects/uc-irvine-steinhaus-hall-exterior-renovation/
import { Section } from './construction'
import type { Inscriptions } from './craft'
import { ALUMINUM, BRONZE, EXPOSED, GLASS, SANDED, type Batch } from './mesh'
import { channelLetters } from './studentLetters'
import { steinhausGrid } from './surveySites'
import { bay, deck, flat, shades, sills, terrace, upper } from './steinhausPlan'
import { doorway, undercroft } from './steinhausShell'
import { steinhausRoof } from './steinhausRoof'

const sandstone='#eac393',seal='#8e725a',steel='#24443b',shadeMetal='#8a8179'
const stairStone='#968e89',shadow='#534e48',screen='#a38a78'
const gate=20.568,gateHalf=2.557,opening=2.067
const levels=[deck,13.263,16.945,flat]

function windows(s:Section,a:number,b:number,count:number,detail:boolean){
  const width=b-a,pitch=width/count
  for(let k=0;k<3;k++){
    const y=sills[k],h=shades[k]
    const lo=k?shades[k-1]:deck
    s.block(a,b,lo,y-.024,-.289,-.026,seal)
    for(let j=0;j<count;j++){
      s.block(a+pitch*j+.005,a+pitch*(j+1)-.005,lo+.006,y-.074,-.075,0,sandstone,SANDED)
    }
    s.block(a,b,y-.079,y+.004,-.135,.124,'#e7c293',SANDED)
    s.face(a,b,y,h,-.137,'#547364',GLASS,count)
    for(let i=0;i<=count;i++){
      const u=a+i*pitch
      s.box(u,(h+y)/2,-.084,.078,h-y,.15,steel,ALUMINUM)
      if(detail)s.box(u,h-.038,.471,.048,.076,1.089,shadeMetal,ALUMINUM)
    }
    for(const yy of [y+.042,h-.643,h-.046])s.box((a+b)/2,yy,-.068,width,.081,.151,steel,ALUMINUM)
    // Thin blades run horizontally, carried off the mullion heads.
    if(detail){
      for(let i=0;i<8;i++)s.box((a+b)/2,h+.008,.071+i*.128,width,.038,.071,shadeMetal,ALUMINUM)
    }else s.box((a+b)/2,h,.482,width,.065,1.014,shadeMetal,ALUMINUM)
  }
  s.block(a,b,shades[2],flat-.245,-.24,0,sandstone,SANDED)
}

function endWall(s:Section,detail:boolean){
  const w=upper.z
  for(let i=-2;i<=2;i++){
    const u=i*2*bay,half=Math.abs(i)===2?.382:.216
    const a=i===-2?-w:u-half,b=i===2?w:u+half
    s.block(a,b,deck,flat-.246,-.638,.002,sandstone,SANDED)
    if(detail){
      for(const h of [...sills,...shades])s.face(a,b,h-.006,h+.006,.006,'#b19577')
    }
    if(i<2)windows(s,b,u+bay*2-(i===1?.382:.216),6,detail)
  }
}

function landing(s:Section,y:number,detail:boolean){
  const a=opening
  s.block(-a,a,y-.633,y,16.646,19.213,stairStone,SANDED)
  const edge=18.962
  for(let i=0;i<4;i++)s.box((i-1.5)*1.32,y+.468,edge,.039,.936,.043,steel,ALUMINUM)
  for(let i=0;i<6;i++){
    s.box(0,y+.13+i*.156,edge,4.052,i===5?.055:.036,.054,'#35715c',ALUMINUM)
  }
  if(detail){
    for(let j=-2;j<=2;j++)s.box(.81*j,y-.691,17.746,.119,.121,2.204,shadow)
    for(const u of [-1.944,1.944])s.box(u,y+.928,17.89,.056,.04,2.132,steel,ALUMINUM)
  }
}

function stairwell(s:Section,side:number,detail:boolean){
  // Deep open galleries between the aggregate wall and three-light return.
  const w=gateHalf,a=opening
  for(const dir of [-1,1]){
    const x=(w+a)*.5*dir
    s.box(x,15.232,16.554,w-a,11.386,5.676,stairStone,SANDED)
    if(detail)for(const y of [13.113,16.799,20.47]){
      s.face(x-.242,x+.242,y-.007,y+.007,19.4,shadow)
    }
  }
  s.block(-a,a,20.035,20.924,13.716,19.388,stairStone,SANDED)
  s.face(-a,a,deck,flat,13.731,shadow)
  doorway(s.turn(-side*.777,13.736),deck,detail)
  for(let k=1;k<=2;k++){
    const h=levels[k]
    landing(s,h,detail)
    if(!detail)continue
    doorway(s.turn(-side*.777,13.736),h,true)
    const rise=(h-levels[k-1])/20
    for(let i=0;i<10;i++){
      const z=13.794+i*.279
      s.box(side*1.368,h-(9.5-i)*rise-.092,z+.14,1.297,rise+.185,.28,'#95897c',EXPOSED)
    }
    s.pipe([side*.745,h-10*rise+.885,13.823],[side*.745,h+.885,16.651],.025,'#336351')
  }
}

function longWall(s:Section,detail:boolean){
  const half=gate-gateHalf,edge=gate+gateHalf
  s.block(-half,half,deck,flat-.31,13.716,18.637,'#775f4d')
  for(let row=0;row<3;row++){
    for(let i=0;i<24;i++){
      const a=half*(i/12-1),b=a+half/12
      const color=[screen,'#a68e7b','#a58c78','#a9907c'][(i*3+row*5)%4]
      s.block(a+.012,b-.012,levels[row]+.01,levels[row+1]-.012,18.625,upper.z,color,EXPOSED)
    }
  }
  for(const d of [-1,1]){
    stairwell(s.turn(d*gate),d,detail)
    const a=edge*d,b=(upper.x-.638)*d
    windows(s.turn(0,upper.z),Math.min(a,b),Math.max(a,b),3,detail)
  }
}
function signs(s:Section){
  const letters=(t:Section,name:string,width:number,y:number,height:number,v:number)=>
    channelLetters(t,name,width,y,height,v,'#f2cc8d','#926536','#4c392c',.03,.001,false,15)
  const east=s.turn(gate)
  letters(east,'STEINHAUS',1.362,12.947,.151,19.214)
  letters(east,'HALL',.635,12.755,.151,19.214)
  // The second line of sight is from the sunken west plaza, where the
  // hall name is mounted on the sloping parapet below the left stairs.
  const low=s.turn(-gate)
  channelLetters(low,'STEINHAUS HALL',2.084,deck+.144,.147,terrace.z-.051,
    '#8e683d','#543f2b','#3d3329',.049,.001,false,18)
  for(const u of [16.083,17.498]){
    s.box(u,10.956,18.746,.634,.642,.041,'#725139',BRONZE)
    s.face(u-.28,u+.28,10.676,11.234,18.772,'#5e4837',BRONZE)
  }
}

export function steinhaus(g:Batch,text?:Inscriptions){
  const s=new Section(g,steinhausGrid),detail=!!text
  undercroft(s,detail)
  s.block(-27.406,27.406,deck,flat-.339,-13.716,13.716,'#74695e')
  for(const d of [-1,1]){
    const center=(27.406+gate+gateHalf)/2*d
    s.box(center,(deck+flat-.34)/2,0,27.406-gate-gateHalf,flat-deck-.34,36.78,'#74695e')
    longWall(s.turn(0,0,d===1?0:Math.PI),detail)
    endWall(s.turn(upper.x*d,0,-d*Math.PI/2),detail)
  }
  if(detail)signs(s)
  steinhausRoof(s,detail)
}
