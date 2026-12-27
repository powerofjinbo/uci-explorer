import type {Section} from './construction'
import {ALUMINUM,BRONZE,LIGHT,SANDED} from './mesh'
import {floor,longWall,mainPorch,shortWall,sidePorch,trellis} from './mstbPlan'
import {base,plaster} from './mstbWindows'

const steel='#925848',trim='#c58f62'
function pier(s:Section,u:number,v:number,detail:boolean){
  const box=(y:number,h:number,w:number,c:string)=>s.box(u,y+h/2,v,w,h,w,c,SANDED)
  const y=floor+.748
  box(floor-.37,1.118,.676,base)
  box(y,.097,.751,trim)
  box(y+.097,trellis.head-y-.097,.619,plaster)
  s.post(u,trellis.head,v,.057,trellis.soffit-trellis.head+.046,'#cfab8a',detail?7:5,.057,ALUMINUM)
  if(!detail)return
  box(y-.028,.027,.712,'#926844')
  s.lid(u-.121,u+.121,v-.121,v+.121,trellis.head+.005,'#b6805f',ALUMINUM)
}

// The opaque edge encloses a translucent grid over the entry. Keep
// its steel post centres and head distinct from those of the vine walk.
function porch(s:Section,main:boolean,detail:boolean){
  const {half:w,face,post,top}=main?mainPorch:sidePorch
  const front=Math.abs(face),rear=main?longWall:shortWall,d=front-rear
  const cols=main?[-3.029,0,3.029]:[-1.525,1.525]
  for(const u of cols)pier(s,u,Math.abs(post),detail)
  const beam=top-.264
  s.block(-w,w,beam,top,front-.112,front,'#c28a71',ALUMINUM)
  for(const x of [-w+.052,w-.052])s.box(x,top-.132,front-d/2-.056,.104,.264,d-.112,steel,ALUMINUM)
  s.block(-w+.104,w-.104,top-.089,top-.021,rear,front-.112,'#b8b0a1',SANDED)
  for(const x of cols)s.box(x,beam+.102,front-d/2-.044,.087,.202,d-.088,steel,ALUMINUM)
  if(!detail)return
  const n=main?12:6
  for(let i=1;i<n;i++){
    if(main&&i===n/2)continue
    const x=(2*i/n-1)*(w-.132)
    s.box(x,top-.094,front-d/2,.034,.105,d-.108,'#775248',ALUMINUM)
  }
  for(let i=1;i<8;i++){
    const z=rear+(d-.122)*i/8
    s.box(0,top-.108,z,2*w-.214,.102,.034,'#875645',ALUMINUM)
  }
  for(const x of cols){
    s.box(x,beam+.142,front-.122,.102,.239,.178,steel,ALUMINUM)
    s.box(x,top-.029,rear+.041,.241,.127,.124,'#8f5343',ALUMINUM)
  }
}

function wallLight(s:Section,u:number,v:number){
  s.post(u,19.027,v,.104,.222,'#845d3d',10,.115,BRONZE)
  s.post(u,19.069,v,.127,.135,'#fff0c6',10,.127,LIGHT)
  for(const y of [19.042,19.204])s.post(u,y,v,.137,.037,'#ac7640',10,.137,BRONZE)
}

function colonnade(s:Section,k:number,detail:boolean){
  const {cols,near,far,soffit,top}=trellis
  const xs=cols.map(x=>x*k),from=xs[0]-.044*k,to=xs[xs.length-1]+.044*k
  const width=Math.abs(to-from),d=near-far,y=(top+soffit)/2
  for(const v of [far,near]){
    for(const x of xs)pier(s,x,v,detail)
    s.box((from+to)/2,y,v,width,top-soffit,.12,'#be917e',ALUMINUM)
    if(detail)s.box((from+to)/2,soffit+.018,v,width,.036,.166,steel,ALUMINUM)
  }
  for(const [i,x] of xs.entries()){
    s.box(x,y,far+d/2,.119,top-soffit,d-.12,'#cf9f86',ALUMINUM)
    if(detail){
      for(const z of [near,far]){
        const inward=z===near?-1:1
        s.box(x,top-.192,z+inward*.132,.148,.235,.143,steel,ALUMINUM)
      }
      if(i===0||i===xs.length-1)wallLight(s,x,near-.347)
    }
  }
  if(!detail)return
  // Fine cablework is visible in winter through the bare branch network.
  for(let j=1;j<7;j++){
    const z=far+j*d/7
    s.box((from+to)/2,top-.083,z,width,.024,.023,'#75583d',BRONZE)
  }
  for(let i=0;i<xs.length-1;i++){
    const x=(xs[i]+xs[i+1])*.5
    s.box(x,top-.085,far+d/2,.027,.027,d-.115,'#8a6a4e',BRONZE)
  }
}

export function mstbArcade(s:Section,detail:boolean){
  porch(s.turn(0,0,Math.PI),true,detail)
  for(const k of [-1,1]){
    porch(s.turn(0,0,k*Math.PI/2),false,detail)
    colonnade(s,k,detail)
  }
}
