// 522, the lettered Arts Annex trailer. Its north end, east windows and
// steel ramp are photographed. The west and south faces are inferred.
import type {Inscriptions} from './craft'
import type {Section} from './construction'
import {ALUMINUM,CLAD,type Batch} from './mesh'
import {annexDoor,annexSide,annexWindow,kuciCrown,kuciFrames,kuciInferred} from './kuciPlan'
import {kuciDecks} from './kuciSite'
import {kuciAnnexRamp} from './kuciDecking'
import {kuciLetters} from './kuciLetters'
import {kuciGround,kuciPipe,kuciRoof,kuciSection,kuciShell,kuciSides,kuciStub,type KuciSkin} from './kuciShell'
import {annexWhite,kuciPump,kuciWallLight,type KuciOpening} from './kuciWall'

const f=kuciFrames.annex
const pane=(x:number,blind=1):KuciOpening=>({kind:'window',x,w:annexWindow.w,low:annexWindow.low,high:annexWindow.high,blind})
const skin:KuciSkin={
  paint:annexWhite,roof:'#cfd2d3',seam:'#b9bdbe',edge:'#a4aaae',
  walls:{
    north:[{kind:'door',x:annexDoor.x,w:annexDoor.w,low:f.floor,high:annexDoor.high,hinge:-1},pane(annexWindow.x)],
    east:annexSide.map((x,i)=>pane(x,[1,.9,1,.7,1][i])),
    west:kuciInferred.annexWest.windows.map((x,i)=>pane(x,[1,.6,1][i])),
  },
  vents:{east:[4.5]},
}
const navy='#27384e'

function entrance(s:Section,detail:boolean,text?:Inscriptions){
  const t=kuciSides(s,f.wall).north.t,front=f.roof[0]-f.wall[0]
  kuciLetters(t.turn(-2.42),'ARTS ANNEX',1.36,7.49,.16,0,navy,'#1d2a3b')
  kuciLetters(t.turn(-3.01),'522',.38,7.865,.14,front,navy,'#1d2a3b')
  t.box(3.315,6.48,.011,.43,.42,.022,'#25364d',ALUMINUM)
  kuciWallLight(t,.3,7.18)
  // Service cabinet at the corner, with two conduits down to the ground.
  t.block(-3.55,-3.2,7.1,7.43,0,.17,'#e0e0da',ALUMINUM)
  for(const x of [-3.46,-3.34])kuciPipe(t,[[x,7.12,.075],[x,f.grade-.05,.075]],.026,'#d6d6cf',8)
  kuciPipe(t,[[-2.66,7.76,front-.07],[3.76,7.75,front-.07]],.042,'#eceeed',9)
  if(!detail)return
  kuciPipe(t,[[3.76,7.75,front-.07],[3.58,7.5,.06],[3.58,7.38,.06]],.032,'#e3e5e4',8)
  for(const x of [-2.4,-.8,.8,2.4])t.box(x,7.795,front-.07,.03,.09,.05,'#b8bcbe',ALUMINUM)
  for(const y of [4.6,5.5,6.4])t.box(-3.4,y,.045,.26,.03,.11,'#c4c5c0',ALUMINUM)
  t.box(-3.375,7.27,.176,.28,.25,.012,'#e9e9e4',ALUMINUM)
  t.box(.14,6.5,.022,.075,.12,.044,'#2c3034',ALUMINUM)
  // Papers behind the door light and on the leaf.
  t.box(annexDoor.x+.03,6.44,-.042,.14,.12,.004,'#e9ebea',CLAD)
  if(text)kuciPlate(t,text,3.315,6.48,'TRAILER 1')
}
// The third line on both plates is illegible in every supplied photograph.
// It stays as three plain bars, without guessing its words.
export function kuciPlate(t:Section,text:Inscriptions,x:number,y:number,line:string){
  const sign=(h:number,title:string,w:number,size:number)=>text.put(t.at(x,h,.0275),t.grid.angle,title,w,size,'#e6e9ec')
  sign(y+.1,'ARTS ANNEX',.35,.075)
  sign(y+.012,line,.27,.075)
  for(const u of [-.12,0,.12])t.box(x+u,y-.125,.0235,.09,.022,.003,'#b4bcc6')
}

export function kuciArtsAnnex(g:Batch,text?:Inscriptions,film?:Batch){
  const s=kuciSection(g,f),detail=!!text
  kuciShell(s,f,skin,detail,film)
  kuciRoof(s,f,skin,detail)
  entrance(s,detail,text)
  // INFERRED: one heat pump at the south end, matching the module length.
  kuciPump(kuciSides(s,f.wall).south.t,-1.1,.98,.42,5.75,7.55,'#d3d5d3',detail,4.9)
  for(const [a,b] of [[-4.6,1.2],[5.7,-1.9]])kuciStub(s,a,kuciCrown(f,a),b,.3,.045)
  kuciAnnexRamp(kuciGround(g),s,kuciDecks.annex,detail)
}
