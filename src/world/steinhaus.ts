// Steinhaus Hall (502), the renovated elevations facing Bio Sci Plaza.
// Reference photos: sva-architects.com/projects/uc-irvine-steinhaus-hall-exterior-renovation/
import { Section } from './construction'
import type { Inscriptions } from './craft'
import { ALUMINUM, BRONZE, EXPOSED, GLASS, SANDED, SMOKED_GLASS, type Batch } from './mesh'
import { channelLetters } from './studentLetters'
import { steinhausGrid } from './surveySites'
import { bay, deck, flat, shades, sills, terrace, upper } from './steinhausPlan'
import { undercroft } from './steinhausShell'
import { steinhausRoof } from './steinhausRoof'

const sandstone='#eac393',seal='#8e725a',steel='#24443b',shadeMetal='#8a8179'
const stairStone='#968e89',shadow='#534e48',screen='#a38a78'
const gate=20.568,gateHalf=2.557,opening=2.067
const levels=[deck,13.263,16.945,flat]

// The plaza-facing windows have pale vertical blinds just inside the
// reflective outer sheet. Tilt and draw differ by pane, as in the photos.
function blinds(s:Section,film:Section,a:number,b:number,y:number,h:number,count:number,k:number){
  const width=(b-a)/count,n=15
  film.face(a,b,y,h,-.137,'#667d72',SMOKED_GLASS,count)
  s.face(a,b,y,h,-.314,'#24302a')
  for(let i=0;i<count;i++){
    const x=a+width*i,seed=(i+3*k+(a<0?1:2))%7
    const draw=count===3?[1,.97,.85,.98,.88,.73,1][seed]:[.66,.75,.58,.19,.33,.91,.57][seed]
    const gap=(width-.07)/n,slat=gap*1.038
    const delta=[.016,.027,.033,.026,.019,.032,.014][seed]
    for(let j=0;j<n;j++){
      const u=x+.035+gap*j*draw,p=s.at
      s.g.quad(p(u+slat,y+.053,-.206),p(u+slat,h-.045,-.206),
        p(u,h-.045,-.206-delta),p(u,y+.053,-.206-delta),
        j%3===1?'#bbc8af':'#c9d3ba')
    }
    s.box(x+width/2,h-.04,-.223,width,.079,.093,'#85917f',ALUMINUM)
  }
}

function windows(s:Section,a:number,b:number,count:number,detail:boolean,film?:Section){
  const width=b-a,pitch=width/count
  for(let k=0;k<3;k++){
    const y=sills[k],h=shades[k]
    const lo=k?shades[k-1]:deck
    s.block(a,b,lo,y-.024,-.289,-.026,seal)
    for(let j=0;j<count;j++){
      const u=a+pitch*j
      if(detail)s.block(u+.005,u+pitch-.005,lo+.006,y-.074,-.075,0,sandstone,SANDED)
      else s.face(u+.005,u+pitch-.005,lo+.006,y-.074,0,sandstone,SANDED)
    }
    s.block(a,b,y-.079,y+.004,-.135,.124,'#e7c293',SANDED)
    if(film&&!(count===3&&a<0&&k===2))blinds(s,film,a,b,y,h,count,k)
    else s.face(a,b,y,h,-.137,'#547364',GLASS,count)
    for(let i=0;i<=count;i++){
      const u=a+i*pitch
      if(detail)s.box(u,(h+y)/2,-.084,.078,h-y,.15,steel,ALUMINUM)
      else s.face(u-.039,u+.039,y,h,-.009,steel,ALUMINUM)
      if(detail)s.box(u,h-.038,.471,.048,.076,1.089,shadeMetal,ALUMINUM)
    }
    for(const yy of [y+.042,h-.643,h-.046]){
      if(detail)s.box((a+b)/2,yy,-.068,width,.081,.151,steel,ALUMINUM)
      else s.face(a,b,yy-.04,yy+.04,.008,steel,ALUMINUM)
    }
    // Thin blades run horizontally, carried off the mullion heads.
    if(detail){
      for(let i=0;i<8;i++)s.box((a+b)/2,h+.008,.071+i*.128,width,.038,.071,shadeMetal,ALUMINUM)
    }else s.box((a+b)/2,h,.482,width,.065,1.014,shadeMetal,ALUMINUM)
  }
  s.block(a,b,shades[2],flat-.245,-.24,0,sandstone,SANDED)
}

function endWall(s:Section,detail:boolean,side:number,film?:Section){
  const w=upper.z
  for(let i=-2;i<=2;i++){
    const u=i*2*bay,half=Math.abs(i)===2?.382:.216
    const a=i===-2?-w:u-half,b=i===2?w:u+half
    s.block(a,b,deck,flat-.246,-.638,.002,sandstone,SANDED)
    if(detail){
      for(const h of [...sills,...shades])s.face(a,b,h-.006,h+.006,.006,'#b19577')
    }
    if(i<2)windows(s,b,u+bay*2-(i===1?.382:.216),6,detail,i===(side>0?-2:1)?film:undefined)
  }
}

function landing(s:Section,y:number,detail:boolean){
  s.block(-opening,opening,y-.633,y,16.904,19.213,stairStone,SANDED)
  const edge=18.962
  for(let i=0;i<4;i++)s.box((i-1.5)*1.32,y+.468,edge,.039,.936,.043,steel,ALUMINUM)
  for(let i=0;i<6;i++){
    s.box(0,y+.13+i*.156,edge,4.052,i===5?.055:.036,.054,'#35715c',ALUMINUM)
  }
  if(detail){
    for(let j=-2;j<=2;j++)s.box(.81*j,y-.691,17.936,.119,.121,2.047,shadow)
    for(const u of [-1.944,1.944])s.box(u,y+.928,17.917,.056,.04,2.132,steel,ALUMINUM)
  }
}

function stairDoor(t:Section,y:number,detail:boolean){
  t.block(-.596,.596,y,y+2.382,0,.074,'#1d211e')
  t.face(-.536,.536,y+.036,y+2.278,.079,'#343734',ALUMINUM)
  if(detail){
    t.face(-.417,-.124,y+.939,y+1.867,.086,'#293d3d',GLASS)
    t.box(0,y+.953,.129,.854,.068,.097,'#a6a597',ALUMINUM)
    t.box(0,y+2.522,.087,.291,.119,.13,'#6f3128')
  }
}

function stairFlights(t:Section,side:number,lo:number,hi:number,detail:boolean){
  // The return flight follows the outer wall. An uninterrupted strip
  // on the opposite side serves the doors at both gallery landings.
  const rise=(hi-lo)/20,half=(lo+hi)/2,start=14.564,end=16.904
  t.block(side>0?-opening:.676,side>0?-.676:opening,hi-.239,hi,13.716,end,'#736b61',SANDED)
  t.block(side>0?-.676:-opening,side>0?opening:.676,half-.195,half,13.716,start,'#726b64',SANDED)
  for(const k of [0,1]){
    const x=k?1.376*side:0,y=k?half:lo,z=k?start:end,dir=k?1:-1
    const step=dir*(end-start)/10
    if(detail){
      for(let i=0;i<10;i++){
        t.box(x,y+(i+.5)*rise-.09,z+step*(i+.5),1.33,rise+.18,Math.abs(step)+.002,'#877f75',EXPOSED)
      }
      for(const u of [x-.595,x+.595]){
        t.pipe([u,y+.928,z],[u,y+rise*10+.928,z+step*10],.025,'#36584d')
        for(const i of [0,5,10])t.box(u,y+rise*i+.462,z+step*i,.043,.932,.043,steel,ALUMINUM)
      }
    }else{
      const p=t.at
      t.g.quad(p(x-.673*dir,y,z),p(x-.673*dir,y+10*rise,z+10*step),
        p(x+.673*dir,y+10*rise,z+10*step),p(x+.673*dir,y,z),'#71685e')
    }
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
  s.block(-a,a,20.035,20.924,18.674,19.388,stairStone,SANDED)
  s.face(-a,a,deck,flat,13.731,'#3e3935')
  for(let k=0;k<3;k++){
    const h=levels[k]
    stairDoor(s.turn(-side*1.375,13.734),h,detail)
    if(k===0)continue
    landing(s,h,detail)
    stairFlights(s,side,levels[k-1],h,detail)
  }
}
function longWall(s:Section,detail:boolean,film?:Section){
  const half=gate-gateHalf,edge=gate+gateHalf
  s.block(-half,half,deck,flat-.31,13.716,18.637,'#775f4d')
  for(let row=0;row<3;row++){
    for(let i=0;i<24;i++){
      const a=half*(i/12-1),b=a+half/12
      const color=[screen,'#a68e7b','#a58c78','#a9907c'][(i*3+row*5)%4]
      if(detail)s.block(a+.012,b-.012,levels[row]+.01,levels[row+1]-.012,18.625,upper.z,color,EXPOSED)
      else s.face(a+.012,b-.012,levels[row]+.01,levels[row+1]-.012,upper.z,color,EXPOSED)
    }
  }
  for(const d of [-1,1]){
    stairwell(s.turn(d*gate),d,detail)
    const a=edge*d,b=(upper.x-.638)*d
    windows(s.turn(0,upper.z),Math.min(a,b),Math.max(a,b),3,detail,film?.turn(0,upper.z))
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
  channelLetters(low,'STEINHAUS HALL',2.084,deck+.144,.147,terrace.z-.082,
    '#8e683d','#543f2b','#3d3329',.073,.001,false,18)
  for(const u of [16.083,17.498]){
    s.box(u,10.956,18.746,.634,.642,.041,'#725139',BRONZE)
    s.face(u-.28,u+.28,10.676,11.234,18.772,'#5e4837',BRONZE)
  }
}

export function steinhaus(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,steinhausGrid),detail=!!text
  const glass=detail&&film?new Section(film,steinhausGrid):undefined
  undercroft(s,detail)
  s.block(-27.406,27.406,deck,flat-.339,-13.716,13.716,'#74695e')
  for(const d of [-1,1]){
    const center=(27.406+gate+gateHalf)/2*d
    s.box(center,(deck+flat-.34)/2,0,27.406-gate-gateHalf,flat-deck-.34,36.78,'#74695e')
    longWall(s.turn(0,0,d===1?0:Math.PI),detail,d>0?glass:undefined)
    endWall(s.turn(upper.x*d,0,-d*Math.PI/2),detail,d,glass?.turn(upper.x*d,0,-d*Math.PI/2))
  }
  if(detail)signs(s)
  steinhausRoof(s,detail)
}
