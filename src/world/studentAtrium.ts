import type {Section} from './construction'
import {ALUMINUM,GLASS,LOUVER,STUDY_GLASS,SANDED} from './mesh'
import {skylight,atrium} from './studentMainPlan'
import {atriumSails} from './studentAtriumSails'
import {shopfront} from './studentStorefront'
import {maCourt} from './studentAtriumCourt'
import {graphite} from './studentDetails'

const {left,right,back,end,y}=atrium
const [[west,north],,[east,south]]=skylight
const floorBeam=-.514,split=1.789,top=4.382
const stucco='#959ac1',trim='#545282',cobalt='#205697',silver='#b5afb3'
const skyGlass='#496579',plaster='#b2a99e',sun='#dcdbc7',width=right-left

function highWall(t:Section,a:number,b:number,base:number,detail:boolean){
  t.block(a,b,base,top-.047,-.263,0,stucco,SANDED)
  t.box((a+b)/2,top-.018,-.096,b-a+.047,.067,.273,silver,ALUMINUM)
  if(!detail)return
  t.box((a+b)*.5,base+.149,.011,b-a,.028,.035,trim,ALUMINUM)
  const n=Math.ceil((b-a)/3.047)
  for(let j=1;j<n;j++){
    const u=a+(b-a)*j/n
    t.box(u,(top+base)/2,.003,.012,top-base,.018,'#675f75')
  }
}

// White mullions run up the full height of the lobby, with two pairs
// of doors and clear lights above the horizontal transfer beam.
function lobby(t:Section,detail:boolean){
  const e=t.turn(right,end,Math.PI)
  const x=.226,z=5.385,h=y+2.294
  e.block(0,x,y-.209,floorBeam,-.24,0,plaster,SANDED)
  e.block(z,width,y-.209,floorBeam,-.26,0,plaster,SANDED)
  shopfront(e,x,z,y+.009,h+.784,-.16,6,detail,1,'#c6c3bc',2.294,STUDY_GLASS)
  if(detail){
    const leaf=(z-x)/6
    for(const u of [x+4.5*leaf,x+5.5*leaf]){
      e.box(u,y+.092,-.051,leaf-.04,.181,.082,'#bfbec1',ALUMINUM)
      e.box(u,y+2.222,-.057,leaf,.138,.106,silver,ALUMINUM)
      for(const d of [-1,1])e.box(u+d*(leaf*.5-.044),y+1.14,-.068,.092,2.29,.116,'#babac4',ALUMINUM)
      e.pipe([u,y+.974,.017],[u,y+1.243,.017],.019,graphite,7)
    }
    e.box(x+3.508*leaf,y+2.036,.011,.201,.217,.049,cobalt,ALUMINUM)
    e.post(5.687,y,.256,.295,floorBeam-y,cobalt,20,.295,ALUMINUM)
    e.post(5.687,y,.256,.308,.079,graphite,20)
  }
  e.ribbon(x,z,h+.793,floorBeam,-.117,6,skyGlass,silver,.069)
  // White return and the blue corner post frame a set-back window.
  const f=t.turn(east,south,Math.PI)
  f.block(0,east-west,floorBeam,.044,-.37,0,plaster,SANDED)
  f.ribbon(.032,east-west-.032,.044,3.712,-.042,6,skyGlass,silver,.083,split)
  f.block(0,east-west,3.712,top,-.212,0,stucco,SANDED)
  f.box((east-west)/2,top,-.064,east-west+.048,.067,.251,silver,ALUMINUM)
  if(detail){
    f.post(east-west-.326,floorBeam,.197,.242,top-floorBeam,cobalt,18,.242,ALUMINUM)
    for(const q of [.738,3.092])f.box((east-west)/2,q,.034,east-west,.059,.129,silver,ALUMINUM)
  }
}

function sideWindows(t:Section,detail:boolean){
  const a=28.641,b=37.489,head=-1.674
  const leftWall=t.turn(left,end,-Math.PI*.5)
  leftWall.block(0,end-b,y-.206,floorBeam,-.21,0,stucco,SANDED)
  leftWall.block(end-a,end-back,y-.206,floorBeam,-.21,0,stucco,SANDED)
  leftWall.block(end-b,end-a,head,floorBeam,-.216,0,stucco,SANDED)
  const q=leftWall.turn(end-b,0)
  shopfront(q,0,b-a,y+.012,head,-.145,9,detail,6,trim,2.274,STUDY_GLASS)
  highWall(t.turn(west,south,-Math.PI*.5),0,south-north,floorBeam,detail)

  // The study lounge opposite extends below the roof edge. Windows
  // along its recess have much broader piers than the central doors.
  const r=t.turn(right,back,Math.PI*.5)
  const bays=[[24.344,27.766],[28.64,32.029],[34.436,37.504],[38.254,40.884]]
  let p=back
  for(const [a,b] of bays){
    r.block(p-back,a-back,y-.186,floorBeam,-.31,0,stucco,SANDED)
    r.block(a-back,b-back,y-.136,y+.587,-.29,0,stucco,SANDED)
    r.block(a-back,b-back,head,floorBeam,-.296,0,stucco,SANDED)
    r.ribbon(a-back,b-back,y+.58,head,-.117,3,'#2c4153',trim,.065,y+2.237)
    if(detail)r.box((a+b)/2-back,y+.584,.006,b-a+.061,.062,.168,'#beb7aa',ALUMINUM)
    p=b
  }
  r.block(p-back,end-back,y-.189,floorBeam,-.31,0,stucco,SANDED)
  highWall(t.turn(east,north,Math.PI*.5),0,south-north,floorBeam,detail)
  if(detail){
    const f=t.turn(left,back)
    // A raised reveal runs above the long set of dark doors.
    const panel=t.turn(left,32.176,-Math.PI/2)
    panel.block(0,3.998,.372,2.718,0,.113,stucco,SANDED)
    panel.box(1.999,2.74,.146,4.036,.087,.342,'#979498',ALUMINUM)
    panel.box(1.999,.397,.097,4.018,.056,.224,trim,ALUMINUM)
    for(const u of [1.087,4.473]){
      f.box(u,2.806,.863,1.223,.434,.081,'#827c76',LOUVER)
    }
    for(const x of [1.032,5.526])
      f.box(x,-.544,.382,.427,.046,.241,sun,ALUMINUM)
    for(const z of [26.407,33.117,39.629])
      r.box(z-back,-.562,.354,.377,.077,.266,silver,ALUMINUM)
    q.box((b-a)/2,head-.046,.016,b-a+.059,.099,.094,trim,ALUMINUM)
  }
}

export function atriumEnvelope(t:Section,detail:boolean){
  maCourt(t,detail)
  lobby(t,detail)
  sideWindows(t,detail)
  // Three offsets on level one are covered by short soffits.
  for(const [x,u,z,v] of [[left,right,back,north],[left,right,south,end],[east,right,north,south]])
    t.block(x,u,floorBeam-.055,floorBeam+.076,z,v,plaster,SANDED)
  const r=t.turn(left,back)
  r.block(0,.942,y-.164,floorBeam,-.247,0,stucco,SANDED)
  r.block(width-.913,width,y-.164,floorBeam,-.247,0,stucco,SANDED)
  r.block(.942,width-.913,-1.451,floorBeam,-.246,0,stucco,SANDED)
  shopfront(r,.942,width-.913,y+.006,-1.451,-.171,4,detail,1,graphite,2.294,GLASS)
  highWall(t.turn(west,north),0,east-west,floorBeam,detail)
  atriumSails(t,detail)
}
