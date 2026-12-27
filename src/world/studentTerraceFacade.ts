import type {Section} from './construction'
import {BUFF_BLOCK,ALUMINUM,CHECK_TILE,GLAZED_TILE,SANDED,DISPLAY_GLASS} from './mesh'
import {baseboard,capstone,straw,ink,cream,blue,tile,quarters,reveal,sconce} from './studentDetails'
import {shopfront} from './studentStorefront'
import {westFloor} from './studentMainPlan'
import {terraceY as floor} from './studentSouthPlan'

// Full-height bays at the terrace. A negative door number denotes a
// stationary panel. The original big panes have a separate transom.
export type Opening=[start:number,end:number,panes:number,door?:number]
export const terraceHead=2.087
const frame='#333f61',cap='#846650'

function light(e:Section,a:number,b:number,panes:number,door:number,detail:boolean){
  const head=terraceHead
  const d=door<0?.298:.461
  if(door>=0){
    shopfront(e,a,b,floor,head,-d,panes,detail,door,frame,2.139)
  }else{
    const w=b-a
    e.face(a,b,floor,head,-d,'#253443',DISPLAY_GLASS)
    if(detail){
      for(let j=0;j<=panes;j++){
        const x=a+w*j/panes,thick=j&&j<panes?.056:.085
        e.box(x,(floor+head)/2,-d+.051,thick,head-floor,.103,frame,ALUMINUM)
      }
      for(const y of [floor+.031,1.619,head-.034])
        e.box((a+b)/2,y,-d+.059,w,.068,.108,frame,ALUMINUM)
      e.box((a+b)/2,floor+.061,-d+.033,w,.118,.064,frame,ALUMINUM)
    }
  }
  if(detail){
    reveal(e,a,b,floor,head,d+.012,straw)
    e.box((a+b)/2,head-.017,-d*.5,b-a,.04,d+.031,'#715849',ALUMINUM)
    const n=2*Math.max(1,Math.round((b-a)/.392))
    e.face(a-.012,b+.012,head,head+.39,.011,tile,CHECK_TILE,n,2)
  }
}

export function terraceFace(e:Section,a:number,b:number,bays:Opening[],detail:boolean,
  lamps:number[]=[],insets:number[]=[],top=4.488){
  const head=terraceHead
  const pier=(x:number,y:number)=>{
    if(y<=x+.001)return
    e.block(x,y,floor,.161,-.524,0,baseboard,BUFF_BLOCK)
    e.block(x,y,.161,head,-.524,0,straw,BUFF_BLOCK)
  }
  e.block(a,b,westFloor-.357,floor,-.521,0,capstone,BUFF_BLOCK)
  e.block(a,b,head,3.536,-.461,0,straw,BUFF_BLOCK)
  e.block(a,b,3.536,top-.106,-.365,0,straw,BUFF_BLOCK)
  e.block(a-.017,b+.017,top-.106,top,-.342,.054,capstone,SANDED)
  e.block(a-.024,b+.024,top-.015,top+.016,-.324,.041,cap,ALUMINUM)
  let x=a
  for(const [start,end,n,k] of bays){
    if(start<x||end>b)throw new RangeError('Overlapping openings on the Student Center Terrace')
    pier(x,start)
    light(e,start,end,n,k??-1,detail)
    x=end
  }
  pier(x,b)
  if(!detail)return
  for(const u of lamps)sconce(e,u,2.284)
  for(const u of insets)quarters(e,u,3.363)
}

export function notice(e:Section,u:number,y:number){
  e.box(u,y,.016,.299,.413,.031,blue,GLAZED_TILE)
  e.box(u,y+.073,.037,.274,.017,.011,cream)
  for(let j=0;j<4;j++)e.box(u,y-.124+j*.041,.035,.198-(j%2)*.072,.01,.009,cream)
  e.box(u+.237,y-.343,.022,.083,.161,.051,ink)
  e.box(u+.237,y-.318,.052,.053,.084,.016,'#569473',ALUMINUM)
}
