import {bookstoreSurface} from './studentLaneGrade'
import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,BUFF_BLOCK,GLASS,LIGHT,PERFORATED_STEEL,SANDED,SAIL,type XYZ} from './mesh'
import {cafeBeams,cafeMullions,hillFloor as floor,hillX,hillThreshold,westFloor} from './studentMainPlan'
import {graphite,ink,baseboard,straw,capstone,pale,cream,sconce,reveal} from './studentDetails'
import {shopfront} from './studentStorefront'
import {girder} from './studentMarquees'

const steel='#263342',rim='#424656',green='#174233',silver='#b6b9ba'
const fascia=49.012,front=55.371,head=2.132
const posts=cafeMullions,lines=cafeBeams

function shell(t:Section,detail:boolean,text?:Inscriptions){
  const e=t.turn(0,fascia)
  const openings=[[55.872,59.141],[59.532,61.796],[62.18,64.991],[65.425,67.207]]
  let left=front
  e.block(front,hillX,westFloor-.6,floor,-.377,0,capstone,BUFF_BLOCK)
  e.block(front,hillX,head,4.322,-.398,0,straw,SANDED)
  e.block(front,hillX,4.322,4.397,-.343,.047,'#6b5d55',ALUMINUM)
  for(const [i,[a,b]] of openings.entries()){
    e.block(left,a,floor,head,-.489,0,straw,SANDED)
    left=b
    const isDoor=i===0
    const d=isDoor?.599:.257
    if(detail){
      reveal(e,a,b,floor,head,d)
      if(!isDoor)sconce(e,a-.194,2.296)
    }
    shopfront(e,a,b,floor,head,-d,isDoor?3:i===2?3:2,detail,isDoor?0:-1,graphite,2.169)
  }
  e.block(left,hillX,floor,head,-.378,0,straw,SANDED)
  const side=t.turn(front,fascia,Math.PI/2)
  const w=hillThreshold-fascia
  side.block(0,w,westFloor-.351,floor+.534,-.617,0,baseboard,BUFF_BLOCK)
  side.block(0,w,floor+.534,4.287,-.584,0,straw,SANDED)
  side.block(0,w,4.287,4.381,-.367,.023,'#735e54',ALUMINUM)
  if(detail){
    sconce(side,w*.5,2.417)
    side.box(w*.5,1.056,.042,1.046,1.435,.081,green)
    side.box(w*.5,1.047,.093,.947,1.335,.033,'#e3d7b8')
    for(let i=0;i<11;i++)side.box(w*.5,.553+i*.086,.118,.78-(i%4)*.072,.009,.019,'#735e52')
  }
  // Glazed lantern at the far end of the patio, in line with the one
  // beside the door of The Hill.
  const x=66.334
  e.box(x,3.849,.131,1.971,1.969,.521,'#456276',GLASS)
  for(const a of [x-1.009,x+1.009])e.box(a,3.841,.296,.138,2.081,.284,silver,ALUMINUM)
  for(let i=0;i<5;i++)e.box(x,2.873+i*.49,.445,1.976,.069,.128,pale,ALUMINUM)
  for(const y of [3.855,4.018])e.box(60.374,y,.016,9.857,.034,.038,'#946d49')
  e.box(59.776,3.198,.114,4.663,.661,.221,green,ALUMINUM)
  if(detail)text?.put(e.at(59.776,3.184,.243),e.grid.angle,'STARBUCKS',3.757,.436,cream)
}

function post(t:Section,x:number,z:number,detail:boolean){
  t.post(x,floor-.027,z,.123,2.907,steel,12,.125,ALUMINUM)
  t.box(x,floor+.022,z,.379,.067,.354,graphite,ALUMINUM)
  t.box(x,2.389,z,.324,.067,.305,rim,ALUMINUM)
  if(!detail)return
  for(const j of [-1,1])for(const k of [-1,1]){
    t.post(x+j*.139,floor+.044,z+k*.137,.019,.056,ink,6)
  }
  t.post(x,floor+.038,z,.154,.068,ink,12,.154,ALUMINUM)
  t.post(x,2.001,z,.132,.074,ink,12,.137,ALUMINUM)
}

// Two rows of 15 by 10 foot bays with the back corner cut out for
// the shop. The upper slats span parallel to the short grid direction.
function trellis(t:Section,detail:boolean){
  for(const [i,x] of posts.entries()){
    const front=lines[2],rear=lines[i===0?1:0]
    girder(t.turn(x,(rear+front)/2,Math.PI*.5),front-rear+1.143,2.434,.198,.226,detail)
    for(const v of [rear,front])post(t,x,v,detail)
    if(i===posts.length-1)continue
    const spacing=posts[i+1]-x
    if(detail){
      for(let j=0;j<8;j++){
        const u=x+j*spacing/8
        t.box(u,2.773,(rear+front)/2,.052,.081,front-rear+1.312,steel,ALUMINUM)
      }
      for(const v of [rear-.335,front+.355]){
        t.box(x+spacing/2,2.743,v,spacing,.062,.073,rim,ALUMINUM)
      }
      t.post(x+.461,2.17,front-.346,.086,.494,steel,9,.108,ALUMINUM)
      t.post(x+.461,2.146,front-.346,.081,.026,'#edd7af',9,.081,LIGHT)
    }
  }
  for(const [j,z] of lines.entries()){
    const a=posts[j===0?1:0]-.594,b=posts[3]+.718
    girder(t.turn((a+b)*.5,z),b-a,2.619,.185,.224,detail)
  }
}

export const cafeTables=[
  [53.178,55.251,1.79],[55.421,55.336,1.861],[58.32,54.132,1.792],
  [60.243,55.417,1.81],[61.573,53.517,1.85],[63.246,51.571,1.832],
  [63.184,54.836,1.715],[66.958,52.227,1.793],
  [69.412,39.26,1.66],[70.556,47.002,1.695],[70.69,49.925,1.791],
] as const

export const chairAngle=(x:number,z:number)=>x<hillX?(x>65.61?.552:x*.485):
  z<43?-.241:z<48?1.487:1.556
const foot=(x:number,z:number)=>x<hillX?floor:bookstoreSurface(x,z)??floor

function umbrella(t:Section,x:number,z:number,h:number){
  const e=t.turn(x,z,(x+z)*1.334)
  const r=1.072,n=8
  const peak=h+.254
  const y=foot(x,z)
  e.post(0,y+.72,0,.023,peak-y-.666,graphite,8)
  const pole=e.at(0,peak,0)
  const low=e.at(0,h-.204,0)
  const point=(j:number,k:number,y:number)=>e.at(k*Math.cos(j*Math.PI/4),y,k*Math.sin(j*Math.PI/4))
  for(let i=0;i<n;i++){
    const a=point(i,r,h-.141),b=point(i+1,r,h-.141)
    const mid=point(i+.5,.913*r,h-.153)
    for(const [u,v] of [[a,mid],[mid,b]] as [XYZ,XYZ][]){
      e.g.tri(pole,v,u,i%3?'#285348':'#285248',SAIL)
      e.g.tri(pole,u,v,'#1c372e',SAIL)
      e.g.rod(u,v,.008,green,5)
    }
    e.g.rod(pole,a,.012,green,5)
    e.g.rod(low,point(i,.33*r,h+.124),.013,steel,5)
  }
}

function table(t:Section,x:number,z:number){
  const dark='#28333a',floor=foot(x,z)
  t.post(x,floor+.701,z,.421,.048,dark,16,.428,PERFORATED_STEEL)
  t.post(x,floor+.027,z,.05,.692,ink,8)
  t.post(x,floor-.008,z,.278,.061,ink,12,.251)
  for(const sign of [-1,1]){
    const a=chairAngle(x,z)+(sign>0?0:Math.PI),e=t.turn(x,z,a)
    const pad=(u:number,v:number):XYZ=>[u,foot(x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a))-.006,v]
    e.box(.704,floor+.438,0,.434,.034,.482,steel,PERFORATED_STEEL)
    e.box(.911,floor+.693,0,.033,.339,.473,graphite,PERFORATED_STEEL)
    for(const v of [-.223,.223]){
      e.pipe(pad(.885,.265*Math.sign(v)),[.939,floor+.875,v],.021,dark)
      e.pipe(pad(.489,v),[.514,floor+.448,v],.018,dark)
      e.pipe([.505,floor+.44,v],[.925,floor+.44,v],.019,dark)
    }
  }
}

export function studentCafe(t:Section,detail:boolean,text?:Inscriptions){
  shell(t,detail,text)
  trellis(t,detail)
  for(const [x,z,h] of cafeTables){
    if(detail)table(t,x,z)
    umbrella(t,x,z,h)
  }
}
