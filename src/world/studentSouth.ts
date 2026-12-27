import {type Batch,BUFF_BLOCK,SANDED,ALUMINUM} from './mesh'
import {type Inscriptions} from './craft'
import {Section} from './construction'
import {studentGrid} from './surveySites'
import {left,right,near,rear,westY,southLow,second,third,shadeY,officePlan,
  terraceIntervals,firstBay,lastBay,terraceY,offsetA,offsetB} from './studentSouthPlan'
import {studentPergolas} from './studentPergolas'
import {stageY} from './studentSite'
import {straw,baseboard,capstone,golden,cream,ink,bronze,graphite,
        windows,parapetBand,fins,check,steelRail} from './studentDetails'
import {ballroomTower} from './studentVault'
import {arcade,ballroomDoors,shopfront} from './studentStorefront'
import {ringArcade} from './studentRing'
import {southRoof} from './studentSouthRoof'

// Plumb window centres even at changes of wall plane. A chase to the
// side of the top storey and a shallow fascia shade the upper lights.
const pitch=3.048
function bays(s:Section,w:number,first:number,n:number,detail:boolean,lower=false,module=pitch){
  const lights=Array.from({length:n},(_,i)=>({x:first+module*i,w:1.106}))
  const half=lights.map(({x})=>({x,w:1.051}))
  if(lower)windows(s,w,southLow,second,lights,.754,3.048,detail)
  windows(s,w,second,third,lights,lower?5.169:4.751,lower?7.51:7.063,detail)
  windows(s,w,third,13.017,half,9.98,11.083,detail,true,golden,SANDED)
  const supports=Array.from({length:n+1},(_,i)=>Math.min(w-.298,Math.max(.298,first+module*(i-.5))))
  fins(s,w,shadeY,supports,detail)
  if(detail){
    parapetBand(s,w,4.411)
    parapetBand(s,w,9.484)
    s.box(w/2,9.399,.031,w,.116,.099,cream,BUFF_BLOCK)
  }
}

function west(s:Section,detail:boolean){
  const e=s.turn(0,rear)
  const w=right-left
  e.block(left,right,westY-.107,southLow,-.986,-.415,bronze)
  ballroomDoors(e,westY,detail)
  bays(e.turn(left,0),w,17.92-left,20,detail,true)
}

function north(s:Section,detail:boolean){
  const w=rear-near,e=s.turn(left,near,Math.PI/2)
  bays(e,w,2.286,11,detail,true)
  // The external gallery narrows alongside the Anteater Steps.
  const gallery=s.turn(13.414,22.321,Math.PI/2)
  const width=38.936-22.321
  for(const y of [terraceY,second,third]){
    gallery.block(0,width,y-.299,y,-2.469,0,capstone)
    gallery.block(0,width,y,y+.573,-.213,0,straw,BUFF_BLOCK)
    gallery.block(0,.219,y,y+.573,-2.454,-.212,straw,BUFF_BLOCK)
    if(detail){
      steelRail(gallery,width,y+.592,-.093,true,.547)
      steelRail(gallery.turn(0,-2.421,Math.PI/2),2.35,y+.592,-.078,true,.547)
    }
  }
  for(const x of [0,5.151,10.357,16.073]){
    gallery.block(x,x+.524,westY,third,-.68,0,straw,BUFF_BLOCK)
    if(detail)check(gallery,x,x+.524,.088,0,2)
  }
  gallery.block(0,width,-2.169,terraceY-.29,-1.884,0,straw,BUFF_BLOCK)
  for(const y of [terraceY,second,third]){
    s.block(13.47,left+.097,y-.304,y,38.901,42.191,capstone)
  }
  const e2=s.turn(13.547,23.31,Math.PI/2)
  arcade(e2,13.536,3,westY,-1.945,detail,1.077,.997)
  shopfront(e2,0,13.538,westY,-1.794,-1.596,12,detail,7)
  e.block(0,w,westY-.284,terraceY-.031,-.411,-.081,baseboard,BUFF_BLOCK)
  ballroomTower(s,detail)
}

function end(s:Section,detail:boolean){
  const w=rear-near,f=s.turn(right,rear,-Math.PI/2)
  // This return uses twelve and a half foot bays, unlike the west wall.
  bays(f,w,w-2.118-3.81*8,9,detail,false,3.81)
  f.block(0,rear-26.27,westY-.796,terraceY,-.405,0,baseboard,BUFF_BLOCK)
  f.block(0,w,terraceY,second,-.748,-.377,bronze)
  const span=rear-26.33
  f.block(0,span,terraceY+3.39,second,-.404,0,straw,BUFF_BLOCK)
  for(let i=0;i<4;i++){
    const x=i*span/4,a=x+.502,b=x+span/4-.441
    f.block(x,x+.501,terraceY,terraceY+3.39,-.44,0,straw,BUFF_BLOCK)
    f.block(b,x+span/4,terraceY,terraceY+3.39,-.44,0,straw,BUFF_BLOCK)
    shopfront(f,a,b,terraceY,terraceY+3.391,-.182,3,detail,i===2?1:-1,ink)
    if(detail)check(f,a,b,2.869)
  }
  f.block(span,23.485,terraceY,second,-.42,0,straw,BUFF_BLOCK)
  if(detail){
    const pub=f.turn(span,0)
    pub.box(1.149,1.822,.077,1.768,.389,.151,graphite,ALUMINUM)
  }
}

function terrace(s:Section,detail:boolean,text?:Inscriptions){
  for(const [i,[a,b,z]] of terraceIntervals.entries()){
    const e=s.turn(b,z,Math.PI)
    const n=[4,3,5,3,4][i]
    bays(e,b-a,(b-a-(n-1)*pitch)*.5,n,detail)
    if(i===0||i===4)continue
    const stage=i===2
    if(stage){
      const width=b-a
      const start=2.176,end=width-start
      const pitch=(end-start)/5,pier=.646
      e.block(0,width,2.421,second,-1.956,0,straw,BUFF_BLOCK)
      for(let k=0;k<=5;k++){
        const u=start+k*pitch
        const l=k===0?0:u-pier*.5,r=k===5?width:u+pier*.5
        e.block(l,r,terraceY,stageY+.211,-1.89,0,baseboard,BUFF_BLOCK)
        e.block(l,r,stageY+.211,2.421,-1.89,0,straw,BUFF_BLOCK)
        if(k===5)break
        if(k===0||k===4)shopfront(e,r,u+pitch-pier/2,stageY,2.425,-1.788,2,detail,0)
        else e.block(r,u+pitch-pier/2,stageY,2.426,-1.995,-1.781,straw,BUFF_BLOCK)
        e.block(r,u+pitch-pier/2,stageY-.227,stageY,-1.881,.104,capstone)
      }
      if(detail){
        check(e,0,width,2.421)
        text?.put(e.at(width/2,3.217,.048),e.grid.angle,'STUDENT CENTER SOUTH',4.825,.41,'#432f29')
      }
      continue
    }
    e.block(0,b-a,2.554,second,-.32,0,straw,BUFF_BLOCK)
    const size=(b-a)/3
    for(let j=0;j<3;j++){
      const u=size*j
      const door=i===1?j===1:j===0
      const l=u+.628,r=u+size-.628,base=door?terraceY:.205
      e.block(u,l,terraceY,2.554,-.314,0,straw,BUFF_BLOCK)
      e.block(r,u+size,terraceY,2.554,-.314,0,straw,BUFF_BLOCK)
      if(!door)e.block(l,r,terraceY,base,-.317,0,baseboard,BUFF_BLOCK)
      shopfront(e,l,r,base,2.223,-.113,2,detail,door?0:-1,ink,door?2.301:1.717)
      e.block(l,r,2.223,2.554,-.314,0,straw,BUFF_BLOCK)
      if(detail)check(e,l,r,2.235)
    }
  }
  const e=s.turn(firstBay,near,Math.PI),w=firstBay-left
  arcade(e,w,4,terraceY,second,detail,1.111,1.16)
  e.block(0,w,terraceY+2.73,second-.06,-3.266,-1.11,straw,BUFF_BLOCK)
  shopfront(e,0,w,terraceY,2.356,-2.998,12,detail,6)
  const q=s.turn(firstBay,10.158,-Math.PI/2)
  arcade(q,3.022,1,terraceY,second,detail,.304,.869)
  const h=s.turn(lastBay,near,Math.PI/2)
  arcade(h,3.022,1,terraceY,second,detail,.304,.869)
  for(const side of [s.turn(offsetA,10.054,Math.PI/2),s.turn(offsetB,11.062,-Math.PI/2)])
    side.block(0,1.008,terraceY,second,-.131,0,straw,BUFF_BLOCK)
  ringArcade(s,detail,text)
}

export function studentSouth(g:Batch,text?:Inscriptions){
  const detail=!!text
  const s=new Section(g,studentGrid)
  s.edges(officePlan,(e,i,w)=>{
    const front=i<9,corner=front&&i%2===1
    if(corner){
      e.block(0,w,second,13.014,-.415,0,straw,BUFF_BLOCK)
      fins(e,w,shadeY,[.283,w-.283],detail)
      return
    }
    e.block(.232,w-.232,front||i===9?second:southLow,13.09,-.657,-.324,bronze)
  })
  s.block(left+.309,right-.31,westY-.976,13.066,13.052,rear-.774,baseboard)
  west(s,detail)
  north(s,detail)
  end(s,detail)
  terrace(s,detail,text)
  if(detail)studentPergolas(s,text)
  // The blades turn the four external corners with mitred returns.
  for(const [x,z,dx,dz] of [[left,near,-1,-1],[right,near,1,-1],
      [left,rear,-1,1],[right,rear,1,1]]){
    for(let j=detail?1:5;j<=5;j++){
      const r=j===5?.925:.925*(j-.189)/4.53
      const y=shadeY+(j===5?.015:.045)
      const h=j===5?.082:.044
      s.box(x+dx*(r*.5),y,z+dz*r,r+.042,h,.092,graphite,ALUMINUM)
      s.box(x+dx*r,y,z+dz*(r*.5-.024),.093,h,r-.044,graphite,ALUMINUM)
    }
    s.run(x,z,x+dx*.93,z+dz*.93,shadeY-.051,.087,.093,ink)
  }
  southRoof(s,detail)
}
