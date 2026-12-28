import type {Section} from './construction'
import {ALUMINUM,MEMBRANE} from './mesh'
import {channelLetters} from './studentLetters'
import {panels,band,rib,joint,limestone,type Light,type Course} from './engineeringGatewayPanels'
import {west,east,courtWest,courtEast,northWest,northEast,southEast,front,rear,
  towers,labCoping,labDeck,stairSize} from './engineeringGatewayPlan'

const pitch=3.3528,shadow='#938b80'
const lights=(xs:number[],w=1.627):Light[]=>xs.map(x=>({x,w}))
const line=(start:number,count:number)=>Array.from({length:count},(_,i)=>start+pitch*i)

function elevation(s:Section,w:number,near:boolean,center:number[],first:Course[]=[],
                   upper=lights(center),height=labCoping,horiba=false){
  const middle=horiba?[{x:center[0],w:3.218,kind:'door' as const}]:lights(center)
  // The lab face has pairs of narrow horizontal chases and a cross rail
  // aligned to the centre of the reveal, interrupted at each light.
  const rows:Course[]=[...first,{base:horiba?17.168:18.361,top:20.245,lights:middle},{base:22.811,top:24.611,lights:upper}]
  panels(s,w,10.413,height-.791,rows,near)
  for(const row of rows){
    const y=(row.base+row.top)/2
    let start=0
    for(const light of row.lights){
      band(s,start,light.x-light.w/2-.183,y,near)
      start=light.x+light.w/2+.183
    }
    band(s,start,w,y,near)
  }
  for(const y of [16.635,21.196,25.576]){
    for(const h of [y-.122,y+.122])s.face(0,w,h-.022,h+.022,.009,joint)
  }
  if(near){
    for(const x of center){
      if(!horiba)rib(s,x,16.866,18.171,near)
      if(upper.some(o=>Math.abs(o.x-x)<.1)){
        rib(s,x,20.442,22.622,near)
        rib(s,x,24.795,height-.822,near)
      }
      if(first.length&&first[0].lights.some(o=>Math.abs(o.x-x)<.1&&o.kind!=='door')){
        rib(s,x,first[0].top+.191,16.357,near)
        rib(s,x,12.704,first[0].base-.191,near)
      }
      for(const u of [x-1.194,x+1.194])if(u>.04&&u<w-.04)
        s.face(u-.012,u+.012,16.82,height-.809,.003,'#c5bbae')
    }
    for(const y of [17.103,21.724,25.956])s.face(0,w,y-.016,y+.016,.003,'#bfb6a7')
    for(const x of [.122,w-.122])s.face(x-.012,x+.012,10.49,height-.8,.019,shadow)
  }
  s.block(0,w,height-.791,height-.071,-.241,0,limestone)
  s.box(w/2,height-.035,-.106,w+.012,.07,.309,'#b0ada6',ALUMINUM)
}

function laboratory(s:Section,w:number,near:boolean,count:number,north:boolean,raised:boolean){
  const end=4.041,m=1.976
  const xs=[m,...line(6.182,count)]
  if(!north){
    xs.forEach((v,i)=>xs[i]=w-v)
    xs.reverse()
  }
  const first:Course[]=raised?[]:[{base:13.627,top:15.846,lights:lights(xs,1.585)}]
  elevation(s,w,near,xs,first)
  const u=north?end:w-end
  s.box(u,19.52,.046,.229,14.9,.115,'#d2cabc')
  if(near)for(const x of [u-.157,u+.157])s.face(x-.02,x+.02,12.6,26.916,.016,shadow)
}

function towerReturn(s:Section,len:number,near:boolean,first:boolean,base:number,doorsOnRight:boolean){
  const window=doorsOnRight?2.016:len-2.016,d=doorsOnRight?len-stairSize/2:stairSize/2
  const low:Course[]=first?[{base:13.622,top:15.865,lights:lights([window],1.546)}]:[]
  elevation(s,len,near,[window],low,lights([window]),labCoping,!doorsOnRight&&base>17)
  for(const y of [base,17.17,21.74])if(y>=base&&y<24){
    if(y===base&&base>15.8&&base<17.1)continue
    s.face(d-.641,d+.641,y,y+2.164,.018,'#888478')
    s.face(d-.565,d+.565,y+.027,y+2.081,.032,'#c6bfb1')
    if(near)s.face(d-.379,d+.376,y+1.051,y+1.959,.044,'#4c5f61')
  }
}

function deck(s:Section,x:number,a:number,z:number,b:number,h:number[],
              tint='#dbd8cf'){
  const p=s.at
  s.g.quad(p(x,h[0],z),p(x,h[1],b),p(a,h[2],b),p(a,h[3],z),tint,MEMBRANE,b-z,a-x)
}

export function laboratoryWings(s:Section,near:boolean){
  const [nw,ne,sw,se]=towers
  const westTurn=nw.z+stairSize,eastTurn=ne.z+stairSize
  const endX=ne.x+stairSize,westReturn=sw.x+stairSize
  const backWest=s.turn(west,northWest,Math.PI/2)
  const frontWest=s.turn(nw.x,northWest,Math.PI)
  const frontEast=s.turn(east,northEast,Math.PI)
  const backEast=s.turn(east,southEast,-Math.PI/2)
  const end=s.turn(endX,southEast)

  elevation(frontWest,nw.x-west,near,[2.112,6.323,9.676])
  const northLights=[3.539,6.892,11.13]
  elevation(frontEast,east-endX,near,northLights,
    [{base:13.627,top:15.846,lights:lights(northLights,1.547)}])
  elevation(backWest,sw.z-northWest,near,line(2.093,16))
  const serviceLights=line(2.222,28)
  elevation(backEast,southEast-northEast,near,serviceLights,[
    {base:12.542,top:15.573,lights:[
      {x:20.312,w:2.182,kind:'door'},{x:30.149,w:3.816,kind:'louvre'},
      {x:40.082,w:3.279,kind:'door'},{x:50.229,w:4.377,kind:'louvre'},
      {x:60.861,w:2.26,kind:'door'},{x:76.687,w:2.236,kind:'door'},
      {x:81.132,w:2.761,kind:'louvre'},
    ]},
  ])
  laboratory(s.turn(courtWest,front,-Math.PI/2),front-westTurn,near,11,false,true)
  laboratory(s.turn(courtEast,eastTurn,Math.PI/2),front-eastTurn,near,9,true,false)
  laboratory(s.turn(courtEast,rear,Math.PI/2),se.z-rear,near,6,false,true)
  towerReturn(s.turn(courtWest,westTurn,Math.PI),courtWest-nw.x,near,false,nw.base,true)
  towerReturn(s.turn(endX,eastTurn,Math.PI),endX-courtEast,near,true,ne.base,false)
  towerReturn(s.turn(nw.x,westTurn,-Math.PI/2),westTurn-northWest,near,false,nw.base,false)
  towerReturn(s.turn(endX,northEast,Math.PI/2),eastTurn-northEast,near,true,ne.base,true)
  towerReturn(s.turn(courtEast,se.z),endX-courtEast,near,false,se.base,true)
  towerReturn(s.turn(endX,se.z,Math.PI/2),southEast-se.z,near,false,se.base,false)
  towerReturn(s.turn(west,sw.z),westReturn-west,near,false,sw.base,true)
  elevation(s.turn(westReturn,sw.z,Math.PI/2),35.419-sw.z,near,[7.067])
  elevation(s.turn(westReturn,35.419),courtWest-westReturn,near,[2.15,5.503,8.856])
  // The south end over HIMaC² has a deep, double-width open loggia in
  // place of the usual pair of upper windows.
  elevation(end,east-endX,near,[2.106,6.592,9.945],
    [{base:14.786,top:16.289,lights:[{x:4.836,w:1.531,kind:'louvre'}]}],
    [{x:2.106,w:1.612},{x:8.317,w:5.103,kind:'loggia'}])
  if(near){
    for(const [t,x] of [[frontEast,9.563],[frontWest,3.481],[end,3.83]] as const){
      channelLetters(t.turn(x,0),'ENGINEERING GATEWAY',4.897,25.208,.219,.017,
        '#76614b','#5d5043','#775d49',.033,0,false,8)
    }
  }

  deck(s,west,nw.x,northWest,westTurn,[26.45,26.395,26.634,26.698])
  deck(s,endX,east,northEast,eastTurn,[26.69,26.613,26.361,26.416])
  deck(s,west,courtWest,westTurn,sw.z,[26.449,26.46,26.503,26.492])
  deck(s,westReturn,courtWest,sw.z,35.419,[labDeck,labDeck,labDeck,labDeck])
  deck(s,courtEast,east,eastTurn,se.z,[26.467,26.422,26.407,26.448])
  deck(s,endX,east,se.z,southEast,[26.388,26.403,26.445,26.43])
}
