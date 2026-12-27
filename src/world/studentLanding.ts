import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,BUFF_BLOCK,EXPOSED,SANDED} from './mesh'
import {terraceY as floor} from './studentSouthPlan'
import {portalFlights,stairIn,frontSet,landingY,stairEnd,westFloor,centralDoor} from './studentMainPlan'
import {ink,straw,bronze,graphite,cream,blue,tile,capstone,check,sconce} from './studentDetails'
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
  door.block(-12.641,-stairIn,westFloor-.413,floor-.003,-.384,-.004,capstone,BUFF_BLOCK)
  door.block(2.509,-stairIn,floor-.01,3.646,-.343,0,straw,BUFF_BLOCK)
  door.block(-12.641,-11.469,floor-.01,3.666,-.422,0,straw,BUFF_BLOCK)
  door.block(-5.713,-2.509,floor-.01,3.666,-.442,0,straw,BUFF_BLOCK)
  door.block(-11.47,-5.711,2.026,3.669,-.714,0,straw,BUFF_BLOCK)
  door.block(-12.623,-5.717,3.661,3.994,-.274,.033,straw,BUFF_BLOCK)
  door.box(-9.169,4.021,-.105,6.962,.058,.342,bronze,ALUMINUM)
  for(const x of [-11.475,-5.709])door.box(x,.807,-.502,.177,2.678,.834,capstone)
  shopfront(door,-11.466,-5.708,floor,2.027,-.781,6,detail,2,blue,2.184)
  check(door,-11.473,-5.708,2.161)
  door.box(-8.594,2.275,.059,4.219,.24,.135,blue,SANDED)
  door.box(-8.594,2.549,.057,3.246,.267,.144,tile,SANDED)
  text?.put(door.at(-8.594,2.555,.154),door.grid.angle,'WEST FOOD COURT',2.798,.21,ink)
  if(detail){
    const q=door.turn(-11.712,.063)
    const f=s.turn(1.122,7.371)
    q.box(3.2,2.903,.551,6.44,.158,1.373,ink,ALUMINUM)
    for(const x of [.016,6.44])q.pipe([x,2.366,0],[x,2.831,1.224],.042,ink,6)
    f.box(-.366,4.289,1.943,2.353,.067,4.405,graphite,ALUMINUM)
    for(let j=0;j<4;j++){
      const v=.237+j*1.146
      f.box(-.369,4.222,v,2.403,.114,.087,ink,ALUMINUM)
      f.pipe([-1.184,3.547,v],[.621,4.156,v],.039,ink,6)
    }
    sconce(door,-12.026,2.341)
  }
  lobbySteps(s,detail)
}
