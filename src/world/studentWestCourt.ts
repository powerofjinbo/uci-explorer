import type {Section} from './construction'
import {ALUMINUM,BUFF_BLOCK,EXPOSED,GLAZED_TILE,LIGHT,SANDED} from './mesh'
import {terraceY as level,westY as floor} from './studentSouthPlan'
import {mesaLanding} from './mesaSite'
import {northBank,westEnd,westReturn} from './studentSite'
import {cross} from './studentMainPlan'
import {graphite,capstone,cream,straw,sconce,check,steelRail} from './studentDetails'
import {shopfront} from './studentStorefront'
import {channelLetters} from './studentLetters'

// The first opening admits the conference lobby. The remaining four
// sit on the 15 ft grid. The two rails terminate at the same mitre.
export const courtArcade={
  corner:cross(northBank-westReturn,westReturn),
  end:cross(northBank-23.196,23.196)[0],
  openings:[[-74.504,-68.743],[-67.378,-64.174],[-62.806,-59.602],
    [-58.234,-55.03],[-53.662,-50.458]],
  side:[-29.316,-24.284],
  soffit:-2.596,
}
const creamStone='#bdad99',red='#684437',threshold=floor-.034
const blue='#283659'
function pier(t:Section,a:number,b:number,depth:number,lamp:boolean){
  const split=floor+.727,h=courtArcade.soffit
  t.block(a,b,floor-.129,split,-depth,0,creamStone,BUFF_BLOCK)
  t.block(a,b,split,h+.012,-depth,0,straw,BUFF_BLOCK)
  for(const y of [split+.036,split+.962]){
    t.box((a+b)/2,y,.008,b-a,.073,.023,red,GLAZED_TILE)
    for(const u of [a,b])t.box(u,y,-depth/2,.019,.073,depth,red,GLAZED_TILE)
  }
  if(lamp)sconce(t,(a+b)*.5,h-.859)
}

function bay(t:Section,a:number,b:number,wide:boolean,door:boolean,detail:boolean,depth:number){
  const y=courtArcade.soffit,w=b-a
  const p=t.at
  // The openings are deep enough to see both returns from the lawn.
  t.g.quad(p(a,y,0),p(a,y,-depth),p(b,y,-depth),p(b,y,0),'#c6a480',SANDED)
  t.lid(a-.011,b+.011,-depth-.017,.168,threshold+.018,'#bead99',EXPOSED)
  t.block(a-.013,b+.013,floor-.133,threshold+.018,-depth-.026,.164,capstone)
  const n=wide?6:3
  shopfront(t,a,b,threshold+.021,y,-depth+.081,n,detail,door?(wide?2:0):-1,blue,2.375)
  if(!detail)return
  check(t,a,b,y+.012)
  for(const d of [-.067,-.521]){
    for(const u of [a+.037,b-.037])t.box(u,y-.05,d,.047,.097,.157,cream)
  }
  for(const x of (wide?[a+w*.29,a+w*.71]:[(a+b)/2])){
    t.box(x,y-.019,-depth*.5,.263,.04,.219,graphite)
    t.box(x,y-.042,-depth*.5,.216,.023,.173,'#f1ddc4',LIGHT)
  }
}

function balcony(t:Section,start:number,end:number,openings:number[][],detail:boolean){
  const h=courtArcade.soffit,d=2.416
  t.block(start,end,h,level-.006,-d,.001,straw,BUFF_BLOCK)
  let x=start
  const post=(a:number,b:number)=>{
    t.block(a,b,level-.015,level+1.174,-.437,.002,straw,BUFF_BLOCK)
    t.box(.5*(a+b),level+1.191,-.219,b-a+.038,.044,.474,cream,EXPOSED)
  }
  for(const [j,[a,b]] of openings.entries()){
    pier(t,x,a,d,detail&&a-x>.932)
    post(x,a)
    const wide=b-a>4.58
    bay(t,a,b,wide,wide||j===3,detail,d)
    const guard=(u:number,v:number)=>{
      t.block(u,v,level-.012,level+.241,-.314,0,straw,BUFF_BLOCK)
      t.box((u+v)/2,level+.249,-.161,v-u,.059,.366,cream,EXPOSED)
      steelRail(t.turn(u,0),v-u,level+.277,-.13,detail,.931)
    }
    // The bridge arrives above the full-width opening at the west
    // return. Keep the side walls but interrupt the railing here.
    if(openings.length===1){
      guard(a,mesaLanding.u-mesaLanding.r)
      guard(mesaLanding.u+mesaLanding.r,b)
    }else guard(a,b)
    x=b
  }
  pier(t,x,end,d,false)
  post(x,end)
}

export function westCourt(t:Section,s:Section,detail:boolean){
  const {corner,end,openings,side,soffit}=courtArcade
  const f=t.turn(0,corner[1])
  balcony(f,corner[0],end,openings,detail)
  const e=s.turn(0,westReturn)
  balcony(e,westEnd-.036,northBank-westReturn,[side],detail)
  // The outside base and the last rail wrap into the stair parapet.
  e.box(northBank-westReturn-.384,level+.472,-.203,.853,1.214,.527,straw,BUFF_BLOCK)
  if(detail){
    const centre=(openings[0][0]+openings[0][1])*.5
    channelLetters(f.turn(centre,0),'CONFERENCE CENTER',3.831,soffit+.53,.248,.017,
      '#ac7941','#7c522e','#795133',.036)
    for(const frame of [f,e]){
      const a=frame===f?-68.052:-29.766
      frame.box(a,-4.208,.016,.19,.259,.05,blue,ALUMINUM)
      frame.box(a,-4.176,.044,.112,.017,.018,cream)
      frame.box(a,-4.239,.044,.087,.013,.018,cream)
    }
  }
}
