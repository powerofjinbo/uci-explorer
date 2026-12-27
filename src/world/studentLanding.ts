import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,BUFF_BLOCK,EXPOSED,SANDED} from './mesh'
import {terraceY as floor} from './studentSouthPlan'
import {portalFlights,stairIn,frontSet,landingY,stairEnd,westFloor,centralDoor,westFoodU,westFoodIn,westFoodOut} from './studentMainPlan'
import {ink,straw,bronze,graphite,cream,blue,tile,capstone,check,sconce,reveal} from './studentDetails'
import {shopfront} from './studentStorefront'

export function lobbySteps(s:Section,detail:boolean){
  const start=portalFlights[0].start
  const w=stairIn-frontSet,h=landingY
  s.block(stairEnd,centralDoor,westFloor-.41,h,-7.369,frontSet,straw,BUFF_BLOCK)
  s.block(stairEnd,centralDoor,westFloor-.41,h,stairIn,stairIn+.22,straw,BUFF_BLOCK)
  s.block(stairEnd-.217,stairEnd,westFloor-.41,h,frontSet,stairIn,capstone,BUFF_BLOCK)
  s.block(stairEnd,start,westFloor-.411,floor-.011,frontSet,stairIn,capstone)
  s.block(stairEnd-.716,stairEnd+.003,h-.021,h,frontSet,stairIn,cream,EXPOSED)
  const rail=[frontSet+.121,stairIn-.138]
  let low=floor
  for(const [j,f] of portalFlights.entries()){
    const dx=(f.start-f.end)/f.steps,dy=(f.top-low)/f.steps
    if(j){
      const q=portalFlights[0].end
      s.block(f.start,q,floor-.07,low,frontSet,stairIn,straw,BUFF_BLOCK)
      s.block(f.start,q,low-.013,low,frontSet,stairIn,capstone,EXPOSED)
      for(const v of rail)s.pipe([f.start,low+.94,v],[q,low+.94,v],.034,graphite,7)
    }
    for(let k=0;k<f.steps;k++){
      const x=f.start-dx*k,y=low+dy*(k+1)
      s.block(x-dx,x,floor-.063,y-.039,frontSet,stairIn,straw,BUFF_BLOCK)
      s.block(x-dx,x+.021,y-.039,y,frontSet,stairIn,capstone,EXPOSED)
      if(detail)s.box(x-.017,y+.001,frontSet+w*.5,.036,.006,w-.044,bronze)
    }
    for(const v of rail){
      const n=Math.ceil((f.start-f.end)/1.268)
      for(let k=0;k<=n;k++){
        const x=f.start-(f.start-f.end)*k/n
        const y=low+(f.top-low)*k/n
        s.post(x,y-.042,v,.028,1.004,ink,7)
      }
      s.pipe([f.start,low+.94,v],[f.end,f.top+.94,v],.034,graphite,8)
      if(detail)for(const a of [.271,.571])s.pipe([f.start,low+a,v],[f.end,f.top+a,v],.015,ink,6)
    }
    low=f.top
  }
  for(const [v,x,y,d] of rail.flatMap(v=>[[v,start,floor,.271],[v,stairEnd,h,-.297]])){
    s.pipe([x,y+.941,v],[x+d,y+.941,v],.034,graphite,8)
    s.pipe([x+d,y+.941,v],[x+d,y+.753,v],.034,graphite,8)
  }
}

// The West Food Court has its own bank of doors beside the lobby.
export function lobbyFront(s:Section,detail:boolean,text?:Inscriptions){
  const door=s.turn(centralDoor,0,-Math.PI/2)
  door.block(-westFoodIn,-stairIn,westFloor-.413,floor-.003,-.384,-.004,capstone,BUFF_BLOCK)
  door.block(2.509,-stairIn,floor-.01,3.646,-.343,0,straw,BUFF_BLOCK)
  door.block(-westFoodIn,-2.509,floor-.01,3.666,-.442,0,straw,BUFF_BLOCK)
  const f=s.turn(westFoodU,0,-Math.PI/2)
  const a=-westFoodOut,b=-westFoodIn
  const left=-9.914,right=-5.319,c=(left+right)/2
  f.block(a,b,westFloor-.413,floor,-.474,0,capstone,BUFF_BLOCK)
  for(const [u,v] of [[a,left],[right,b]])f.block(u,v,floor,2.027,-.726,0,straw,BUFF_BLOCK)
  f.block(a,b,2.026,3.469,-.762,0,straw,BUFF_BLOCK)
  f.block(a,b,3.469,4.142,-.455,0,straw,BUFF_BLOCK)
  f.block(a,b,4.142,4.235,-.48,.006,capstone)
  f.block(a-.033,b,4.235,4.308,-.543,.051,ink,ALUMINUM)
  shopfront(f,left,right,floor,2.027,-.659,4,detail,1,blue,2.184)
  if(detail){
    reveal(f,left,right,floor,2.027,.67,straw)
    check(f,left,right,2.088)
    f.box(c,2.578,.068,4.484,.212,.142,blue,SANDED)
    f.box(c,2.759,.057,3.197,.157,.121,tile,SANDED)
    text?.put(f.at(c,2.582,.146),f.grid.angle,'WEST FOOD COURT',2.814,.166,cream)
    for(const u of [(a+left)*.5,(b+right)*.5])sconce(f,u,2.283)
    for(const u of [left+.454,c,right-.454])
      f.box(u,2.02,-.326,.47,.031,.249,'#e9e2c3',ALUMINUM)
  }
  lobbySteps(s,detail)
}
