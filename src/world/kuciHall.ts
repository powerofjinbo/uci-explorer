// KUCI itself, building 521: three factory modules beside the drive.
// The east front and north end follow photographs from two years. The
// openings on the west side are inferred from its landing and the module.
import type {Inscriptions} from './craft'
import type {Section} from './construction'
import {ALUMINUM,CLAD,LOUVER,WOOD,type Batch} from './mesh'
import {hallDoor,hallDoors,hallPumps,hallTrim,hallWindow,hallWindows,kuciCrown,kuciFrames,kuciInferred} from './kuciPlan'
import {kuciDecks} from './kuciSite'
import {kuciHallDeck} from './kuciDecking'
import {kuciLetters} from './kuciLetters'
import {kuciGround,kuciPipe,kuciSection,kuciShell,kuciRoof,kuciSides,kuciStub,type KuciSkin} from './kuciShell'
import {kuciGray,kuciPump,kuciWallLight,type KuciOpening} from './kuciWall'

const f=kuciFrames.hall,room=kuciInferred.hallWest,pane=kuciInferred.window
const windowAt=(x:number,floor=f.floor,blind=1):KuciOpening=>({kind:'window',x,w:pane.w,low:floor+pane.sill,high:floor+pane.head,blind})
const east:KuciOpening[]=[
  ...hallWindows.map((u,i):KuciOpening=>({kind:'window',x:u-f.u,w:hallWindow.w,low:hallWindow.low,high:hallWindow.high,blind:i===1?.96:1})),
  ...hallDoors.map((u):KuciOpening=>({kind:'door',x:u-f.u,w:hallDoor.w,low:f.floor,high:hallDoor.high,hinge:-1})),
]
const skin:KuciSkin={
  paint:kuciGray,roof:'#a7a8a2',seam:'#8f918c',edge:'#8d9396',
  walls:{east,west:[
    {kind:'door',x:room.door,w:.914,low:f.floor,high:hallDoor.high,hinge:1},
    ...room.windows.map((x,i)=>windowAt(x,f.floor,[1,.55,1,.8][i])),
  ]},
}

// The east wall is addressed by its shared northing, u.
function street(s:Section,detail:boolean,text?:Inscriptions){
  const t=kuciSides(s,f.wall).east.t.turn(-f.u),{paint}=skin
  const [low,high]=hallTrim.batten
  t.box(f.u,(low+high)/2,.012,2*f.wall[0]-.12,high-low,.026,paint.wall)
  // Black directory plate below the edge of the roof.
  t.block(15.96,16.56,7.11,7.505,0,.022,'#22262a',ALUMINUM)
  kuciLetters(t.turn(11.47),'KUCI',.56,7.283,.17,0)
  kuciLetters(t.turn(17.36),'521',.34,7.21,.155,0)
  // The window unit sits in an unpainted timber frame.
  t.block(7.99,8.55,6.37,6.79,0,.2,'#b4b5ae',ALUMINUM)
  t.face(8.02,8.52,6.4,6.76,.205,'#4d585c',LOUVER)
  t.block(4.17,4.54,5.77,6.09,0,.15,'#a9aba5',ALUMINUM)
  kuciWallLight(t,13.815,6.545)
  if(!detail)return
  kuciLetters(t.turn(16.26),'KUCI',.42,7.408,.105,.022,'#e8e8e3','#bdbdb8',.005)
  if(text){
    const sign=(x:number,y:number,title:string,w:number,h:number,v:number)=>text.put(t.at(x,y,v),t.grid.angle,title,w,h,'#e9e9e4')
    sign(16.26,7.305,'88.9 fm',.42,.15,.0275)
    sign(16.26,7.165,'STUDIOS & OFFICES',.5,.062,.0275)
    sign(12.87,5.76,'Please use',.2,.056,-.034)
    sign(12.87,5.7,'other door',.18,.056,-.034)
  }
  t.box(12.87,5.705,-.044,.3,.19,.014,'#23272b',ALUMINUM)
  for(const [u,y,w,h] of [[8.27,6.82,.72,.06],[8.27,6.33,.72,.06],[7.94,6.575,.06,.43],[8.6,6.575,.06,.43]])
    t.box(u,y,.03,w,h,.06,'#8d765b',WOOD)
  t.face(8.36,8.5,6.43,6.74,.21,'#9ea29d',CLAD)
  // Electrical service, floodlight and four small cameras.
  t.box(4.355,5.93,.155,.3,.25,.012,'#b9bbb5',ALUMINUM)
  for(const u of [4.25,4.44])kuciPipe(t,[[u,5.78,.07],[u,f.floor,.07]],.017,'#a7a9a3')
  kuciPipe(t,[[4.355,6.08,.06],[4.355,6.53,.06]],.013,'#a7a9a3')
  t.box(4.36,6.56,.045,.12,.12,.09,'#2f3235',ALUMINUM)
  for(const e of [-1,1])kuciPipe(t,[[4.36+e*.04,6.6,.08],[4.36+e*.15,6.67,.21]],.052,'#2b2e31',9)
  kuciPipe(t,[[6.5,7.22,.075],[6.5,7.16,.075]],.045,'#dcdcd8',12)
  for(const [u,y,r] of [[7.83,7.36,.05],[13.79,7.21,.036]]){
    t.box(u,y,.025,.08,.08,.05,'#cfd0cb',ALUMINUM)
    kuciPipe(t,[[u,y,.05],[u-.05,y-.03,.22]],r,'#dededa',10)
  }
  kuciPipe(t,[[18.03,7.465,.07],[18.03,7.41,.07]],.053,'#2e3033',12)
  t.box(11.49,6.55,.03,.09,.13,.06,'#a13a33',ALUMINUM)
  kuciPipe(t,[[11.49,6.62,.025],[11.49,6.93,.025]],.012,'#9b7e78')
  // The grab rail follows the stair and returns below its lower end.
  const grip:[number,number][]=[[14.22,5.27],[14.34,5.2],[15.21,4.83],[15.51,4.75],[15.74,4.74],[15.86,4.62],[15.79,4.47],[15.21,4.39]]
  kuciPipe(t,grip.map(([u,y])=>[u,y,.085]),.019,'#8d9090',9)
  for(const [u,y] of [[14.34,5.2],[15.21,4.83],[15.24,4.395]])kuciPipe(t,[[u,y-.02,0],[u,y,.085]],.011,'#85898a')
}

function services(s:Section,detail:boolean){
  const t=kuciSides(s,f.wall).north.t,P=hallPumps
  P.east.forEach((v,i)=>kuciPump(t,f.v-(v-P.w/2),P.w,P.d,P.low,P.high,['#b8b7ab','#b4b3a8','#bbbab0'][i],detail,4.8))
  // Two horizontal conduits run below all three disconnect switches.
  for(const y of [4.8,4.55])kuciPipe(t,[[f.v-17.7,y,.06],[f.v-7.7,y,.06]],.024,'#9fa097')
  const gutter='#d4d4cd'
  kuciPipe(t,[[f.v-18.62,7.5,.82],[f.v-18.62,7.4,.78],[f.v-18.44,7,.075],[f.v-18.44,6.1,.075]],.038,gutter,8)
  // The same leader at the south-east corner runs down to the ramp.
  const back=kuciSides(s,f.wall).south.t
  kuciPipe(back,[[18.62-f.v,7.46,.82],[18.62-f.v,7.36,.78],[18.44-f.v,6.96,.075],[18.44-f.v,4.3,.075]],.038,gutter,8)
  if(!detail)return
  for(const y of [4.7,5.7,6.7])back.box(18.44-f.v,y,.05,.12,.03,.1,gutter,ALUMINUM)
  for(const y of [6.25,6.85])t.box(f.v-18.44,y,.05,.12,.03,.1,gutter,ALUMINUM)
  for(const v of [17.4,14.9,12.2,9.6,7.9])t.box(f.v-v,4.675,.03,.03,.36,.06,'#8d8e87',ALUMINUM)
  kuciPipe(t,[[f.v-17.7,4.8,.06],[f.v-17.7,3.1,.06]],.024,'#9fa097')
}

// Roof plant above the shallow crown. The highest return gives the mast.
function plant(s:Section,detail:boolean){
  const o=s.turn(-f.u,-f.v),at=(u:number)=>kuciCrown(f,u-f.u)
  // One pipe is fixed by two photographs. The other two are visible from
  // the north-east only, so their distance behind the edge is INFERRED.
  kuciStub(o,11.92,at(11.92),17.8,.34,.05)
  kuciStub(o,9.52,at(9.52),16.5,.46,.045)
  kuciStub(o,8.26,at(8.26),16.5,.3,.045,true)
  const u=14.29,v=8.5,y=at(u),boom=9.72
  o.post(u,y,v,.024,10.69-y,'#777d80',8,.016)
  o.box(u,y+.04,v,.34,.08,.34,'#8f928f',ALUMINUM)
  o.box(u-.06,boom,v,1.58,.026,.026,'#83898b',ALUMINUM)
  if(!detail)return
  // The number of rods is INFERRED from the blurred outline of the array.
  for(let i=0;i<7;i++)o.box(u-.81+i*.25,boom+.02,v,.012,.012,.9-.055*i,'#83898b',ALUMINUM)
  o.pipe([u+.04,boom,v],[u+.04,y+.1,v],.008,'#33373a',5)
}

export function kuciRadio(g:Batch,text?:Inscriptions,film?:Batch){
  const s=kuciSection(g,f),detail=!!text
  kuciShell(s,f,skin,detail,film)
  kuciRoof(s,f,skin,detail)
  street(s,detail,text)
  services(s,detail)
  plant(s,detail)
  kuciHallDeck(kuciGround(g),kuciDecks.hall,detail)
}
