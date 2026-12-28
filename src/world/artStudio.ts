import type {Inscriptions} from './craft'
import {Section} from './construction'
import {ALUMINUM,CONCRETE,FORMED,LOUVER,SANDED,type Batch} from './mesh'
import {artStudioGrid} from './surveySites'
import {beam,capital,east,frame,joint,lowRoof,louvres,north,putty,steel,stone,west} from './artStudioConcrete'
import {leaf,lights,studioFront} from './artStudioOpenings'
import {centerPier,eastPier,floor,landing,middleRow,pitch,returnWall,slab,southPier,southRow,
  studioCorner,studioLine,westWall} from './artStudioPlan'
import {studioRoof} from './artStudioRoof'
import {studioStairs} from './artStudioStairs'

function rearWing(s:Section,text?:Inscriptions){
  const detail=!!text
  s.block(westWall,-12.539,-1.626,4.53,-20.384,1.84,stone,CONCRETE)
  lowRoof(s,-21.645,-13.294,-20.552,1.951,4.645,'#ac7468',.414)
  s.block(-19.652,-12.57,-1.56,2.675,1.84,5.338,putty,CONCRETE)
  lowRoof(s,-19.774,-13.316,1.951,5.37,2.763)
  const side=s.turn(westWall,0,west)
  lights(side,-20.298,1.766,3.233,4.266,13,detail,'#47555a')
  side.block(-20.449,1.869,3.086,3.236,-.054,.218,stone,CONCRETE)
  for(const [a,b] of [[-20.454,-19.779],[-18.519,-.846],[.438,1.861]])
    side.block(a,b,.266,.549,-.026,.216,putty,CONCRETE)
  for(const z of [-19.151,-.207])leaf(side,z,1.134,-.57,2.348,detail)
  if(detail){
    for(let i=0;i<6;i++){
      const x=-18.066+i*3.49
      side.face(x-.007,x+.007,.55,3.086,.004,joint)
    }
    for(const z of [-17.377,-2.775])louvres(side,z,1.036,1.91,.892,true)
  }
  // Two different-height returns at the north end. Low canopy at the
  // 722 corner, pale clerestory set above the coated lower studio roof.
  const end=s.turn(0,-20.384,north)
  lights(end,13.421,21.502,3.263,4.246,5,detail,'#4e626b')
  s.block(-19.285,-10.966,2.801,3.041,-21.535,-19.746,putty,CONCRETE)
  s.block(-19.016,-12.597,-1.649,2.808,-21.292,-20.372,stone,CONCRETE)
  const n=s.turn(0,-21.292,north)
  leaf(n,17.157,1.937,floor,2.36,detail,frame,true,true)
  louvres(n,14.216,1.851,.647,1.639,detail)
  if(text){
    const t=s.turn(0,-21.535,north)
    t.face(18.25,19.147,2.802,3.032,.004,'#d7d2bf')
    text.put(t.at(18.69,2.919,.014),t.grid.angle,'722',.793,.208,'#363637')
  }
  s.block(-8.049,-1.948,-1.521,5.241,-25.287,-20.377,putty,CONCRETE)
  lowRoof(s,-8.106,-1.868,-25.366,-21.486,5.347)
  s.box(-6.972,5.473,-23.438,1.13,.256,1.039,'#d4d3c8',ALUMINUM)
  s.block(-1.956,.858,2.312,2.513,-21.519,-20.444,stone,CONCRETE)
  louvres(s.turn(-8.049,0,west),-24.466,1.251,.531,2.415,detail)
  leaf(s.turn(-1.948,0,east),23.422,1.155,floor,2.142,detail)
  // The lower, open-topped utility enclosure holds two screened units.
  s.curb(-14.928,-2.205,-30.391,-25.344,-1.301,1.592,stone,steel,.129)
  s.lid(-14.819,-2.339,-30.243,-25.487,-.833,'#bcafa0',CONCRETE)
  for(const x of [-11.36,-4.855]){
    s.box(x,-.146,-27.951,2.402,1.425,1.017,'#768381',LOUVER,3,7)
    s.box(x,.58,-27.951,2.451,.101,1.109,'#9fa79f',ALUMINUM)
  }
  if(detail){
    s.box(-12.923,.388,-27.944,1.816,.548,.993,'#7d9f97',ALUMINUM)
    for(const x of [-10.172,-8.837,-6.275])s.pipe([x,-.729,-26.914],[x,.055,-26.914],.069,steel)
    const t=s.turn(0,-30.393,north)
    t.box(9.876,.401,.006,2.524,2.295,.045,'#918f80',LOUVER,2,10)
    t.box(9.876,.4,.062,.067,2.294,.048,steel)
  }
}

function southCore(s:Section,detail:boolean){
  s.block(-19.124,-11.308,-1.327,5.648,10.535,returnWall,'#d5c8b0',SANDED)
  lowRoof(s,-19.124,-11.308,10.535,returnWall,5.781,'#a57062',.229)
  const t=s.turn(0,returnWall)
  for(const x of [-16.669,-14.778]){
    s.box(x,6.013,13.618,1.207,.462,1.494,'#aea9a1',LOUVER,2,4)
    s.box(x,6.289,13.618,1.304,.104,1.599,'#c8c9c2',ALUMINUM)
  }
  if(!detail)return
  for(const x of [-14.281,-13.649]){
    const r=.246,z=16.305
    for(const sign of [-1,1])s.post(x,5.771,z+r*sign,.026,.671,'#9e523e',8)
    for(let i=0;i<10;i++){
      const at=(a:number):[number,number,number]=>[x,6.44+Math.sin(a)*r,z+Math.cos(a)*r]
      s.pipe(at(i*Math.PI/10),at((i+1)*Math.PI/10),.026,'#a35138')
    }
  }
  t.box(-13.435,5.615,.025,.074,.084,.129,'#8f8576')
  for(const h of [1.826,4.937])for(const x of [-18.814,-12.561])t.face(x,x+.024,h,h+.024,.003,'#aca38f')
  const back=s.turn(0,10.535,north)
  leaf(back,16.79,1.921,floor,2.223,detail,frame,true)
  louvres(back,13.821,1.816,1.116,1.685,detail)
}

function studios(s:Section,detail:boolean){
  // The ground-floor wall is inset from the edge of the upper gallery.
  s.block(-12.581,studioLine-.012,-1.635,2.128,-20.384,9.437,beam,CONCRETE)
  s.block(-12.585,.773,1.992,landing,-20.545,5.286,stone,CONCRETE)
  s.block(-12.477,.565,landing,slab,-17.372,studioCorner,putty,CONCRETE)
  s.block(-12.482,-1.862,landing,slab,studioCorner,9.434,stone,CONCRETE)
  s.block(-12.477,-1.934,landing,slab,-19.479,-17.363,stone,CONCRETE)
  const side=s.turn(-12.477,0,west)
  side.block(-19.488,5.78,6.977,7.138,-.129,.852,putty,CONCRETE)
  lights(side,-19.42,5.25,7.163,8.021,14,detail,'#43535a')
  const end=s.turn(0,-19.479,north)
  lights(end,1.964,12.423,7.148,8.022,6,detail,'#495961')
  s.block(-1.951,.721,landing,3.58,-20.541,-20.351,stone,FORMED,2,1)
  s.block(.516,.721,landing,3.58,-20.351,-17.372,stone,FORMED,1,2)
  const balcony=s.turn(0,9.434)
  leaf(balcony,-4.659,1.876,landing,2.281,detail,frame,true,true)
  leaf(balcony,-9.195,1.022,landing,2.283,detail,frame,false,true)
  lights(balcony,-10.924,-2.435,4.856,5.623,8,detail,'#536874')
  lights(balcony,-10.924,-2.435,7.146,8.007,8,detail,'#4b5d64')
  const gallery=s.turn(-1.862,0,east)
  leaf(gallery,-7.004,1.033,landing,2.303,detail)
  lights(gallery,-9.221,-5.398,4.891,5.711,4,detail)
  studioFront(s,detail)
  for(const [x,z,y] of [[southPier,southRow,-.319],[centerPier,southRow,-.299],[eastPier,middleRow,-1.335],
    [southPier-10*pitch,10.107,-.871]])capital(s,x,z,y,detail)
  capital(s,centerPier,middleRow,floor,detail,stone)
  if(detail){
    for(const x of [-16.892,-14.758])s.box(x,2.789,-20.996,.48,.047,.127,'#d4c7b6',ALUMINUM)
  }
}

export function artStudio(g:Batch,text?:Inscriptions){
  const s=new Section(g,artStudioGrid),detail=!!text
  rearWing(s,text)
  southCore(s,detail)
  studios(s,detail)
  studioStairs(s,detail)
  studioRoof(s,detail)
}
