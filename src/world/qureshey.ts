import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {quresheyGrid} from './surveySites'
import {court,east,north,rear,south,stair,tower,upper,west} from './quresheyPlan'
import {quresheyRoof} from './quresheyRoof'
import {stairLobby} from './quresheyLobby'
import {blockwork,drain,lintel,punched,ribbon} from './quresheyWindows'
import {quresheyShade} from './quresheyShade'

const quarter=Math.PI/2
function outerWalls(s:Section,text?:Inscriptions,film?:Batch){
  const road=s.turn(east,north,Math.PI),name=s.turn(east,south,-quarter)
  const width=east-west,length=south-north,base=court-.318,mid=upper-.318
  const roof=11.46
  punched(road,film,width,-.41,base,.963,2.581,[
    [2.401,1.037],[5.846,1.037],[9.292,1.037],[12.738,1.108,'steel'],
    [16.186,1.037],[19.626,1.037],[23.08,1.037],[25.815,1.906,'double'],
  ])
  // On the name wall one bay starts at the middle landing, and a
  // second joins it on the upper storey.
  blockwork(name,0,length,-.41,base)
  blockwork(name,0,14.49,base,mid)
  punched(name,film,7.406,mid,roof,8.718,10.285,[[5.453,1.112]])
  lintel(name,0,7.406,10.858,!!text)
  lintel(name,0,7.406,7.165,!!text)
  lintel(name,0,14.49,3.171,!!text)
  for(const [floor,x,n,k] of [[court,14.49,4,6],[upper,7.406,8,2]]){
    ribbon(name,x,length,floor,n,k,film)
    ribbon(road,0,width,floor,16,k+n,film)
  }
  if(text){
    drain(name,14.49,11.43,1.387)
    for(const x of [6.906,17.248,24.147])drain(road,x,11.407,.513)
    for(const [title,y,w] of [['ANISA QURESHEY',10.327,2.701],['RESEARCH LABORATORY',10.018,3.757]] as const){
      text.put(name.at(.557+w/2,y,.042),name.grid.angle,title,w,.304,'#37302e')
    }
  }
}

function courtWalls(s:Section,film?:Batch){
  const front=s.turn(west,south),edge=s.turn(tower.b,south)
  const back=s.turn(west,north,quarter),w=stair.a-west
  const side=s.turn(rear.edge,rear.start,quarter),deep=rear.end-rear.start
  const low=3.367,top=11.461
  for(const [y,h] of [[low,upper],[upper,top]]){
    const b=y<upper?court:upper
    punched(front,film,w,y,h,b+.855,b+2.44,[[1.865,1.123],[5.312,1.123],[8.756,1.123],[11.985,1.123]])
    punched(edge,film,east-tower.b,y,h,b+.855,b+2.44,[[2.046,1.123],[4.838,1.123]])
  }
  punched(back,film,south-north,upper,top,8.651,10.253,[
    [1.685,1.103],[5.133,1.103],[8.578,1.103],[12.029,1.103],[15.475,1.103],[18.921,1.103],
  ])
  punched(back,film,rear.start-north,-.403,upper,4.87,6.484,[[1.685,1.105],[4.53,1.105]])
  punched(back.turn(rear.end-north),film,south-rear.end,2.86,upper,4.87,6.484,[[3.286,1.105],[6.723,1.105]])
  punched(side,film,deep,-.311,7.517,4.866,6.5,[[1.916,1.109],[rear.door-rear.start,1.876,'glass']])
  blockwork(s.turn(west,rear.start,Math.PI),0,west-rear.edge,-.37,7.51)
  blockwork(s.turn(rear.edge,rear.end),0,west-rear.edge,2.96,7.51)
  if(!film)return
  for(const t of [front,edge,back]){
    const span=t===front?w:t===edge?east-tower.b:south-north
    lintel(t,0,span,10.852,true)
  }
  drain(front,5.989,11.397,4.212)
  drain(back,14.757,11.429,4.235)
}

export function qureshey(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,quresheyGrid)
  outerWalls(s,text,film)
  courtWalls(s,film)
  stairLobby(s,film)
  quresheyRoof(s,!!text)
  quresheyShade(s,!!text)
}
