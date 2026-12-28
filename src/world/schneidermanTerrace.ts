import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {BRONZE,EXPOSED,LIGHT,SANDED,TILES,shade} from './mesh'
import {channelLetters} from './studentLetters'
import {balcony,grade,slabX,slabZ} from './schneidermanPlan'
import type {XY} from './surveySites'

const {start,east,north,south,depth,top}=balcony
const rim='#dcd8cc',slab='#c6c2b5',lip=10.224,kerf=9.534,soffit=9.222
const face='#3b3530',side='#4e4235',rear='#211f1c'

// The cast Roman capitals on this parapet match those used on the mall.
// M, with a low central vertex, is unique to this sign in that alphabet.
function capitalM(s:Section,y:number,w:number,h:number){
  const outline:XY[]=[
    [0,0],[.31,0],[.31,.042],[.213,.078],[.24,.784],[.49,0],[.537,0],
    [.807,.784],[.837,.078],[.742,.042],[.742,0],[1,0],[1,.042],[.956,.078],
    [.912,.925],[.995,.957],[.995,1],[.756,1],[.522,.307],[.268,1],[.042,1],
    [.042,.957],[.13,.925],[.093,.078],[0,.042],
  ]
  const ring=outline.map(([u,v])=>new Vector2((u-.5)*w,y+v*h))
  const outer=ring.map(p=>s.at(p.x,p.y,.033)),inner=ring.map(p=>s.at(p.x,p.y,.004))
  for(const [a,b,c] of ShapeUtils.triangulateShape(ring,[])){
    s.g.tri(outer[a],outer[b],outer[c],face,BRONZE)
    s.g.tri(inner[a],inner[c],inner[b],rear)
  }
  for(let i=0;i<ring.length;i++){
    const j=(i+1)%ring.length
    s.g.quad(inner[i],inner[j],outer[j],outer[i],side,BRONZE)
  }
}

function parkLetters(s:Section){
  // Distances run north from the southeast corner. Spacing varies with
  // the widths of the individual letters, especially at the I and L.
  const title='SCHNEIDERMAN HALL'
  const centers=[2.99,3.43,3.895,4.36,4.82,5.18,5.56,5.98,6.43,6.951,7.481,7.962,
    8.4,8.868,9.353,9.831,10.177]
  const widths=[.216,.269,.298,.309,.226,.117,.292,.228,.289,.365,.31,.298,
    0,.305,.304,.227,.227]
  const height=.319,y=9.635
  for(const [i,letter] of Array.from(title).entries()){
    if(letter===' ')continue
    const t=s.turn(centers[i],0)
    if(letter==='M')capitalM(t,y,widths[i],height)
    else channelLetters(t,letter,widths[i],y,height,.004,face,side,rear,.029)
  }
}

function rail(s:Section,w:number,count:number,detail:boolean){
  const {at,g}=s
  const step=w/count
  s.block(0,w,kerf+.014,lip,-depth,0,rim,EXPOSED)
  s.block(0,w,kerf-.016,kerf+.014,-depth,-.037,'#746f65')
  s.block(0,w,soffit,kerf-.016,-depth,-.006,slab,EXPOSED)
  s.block(0,w,top-.113,top,-depth+.012,.021,rim,SANDED)
  for(let i=0;i<count;i++){
    const x=step*(i+.5)
    // The head of each short baluster splays into the continuous rail.
    const lower=lip-.181,upper=top-.106
    const p=(d:number,z:number,a:boolean)=>at(x+d*(a?.172:.082),a?upper:lower,z)
    g.quad(p(-1,.038,false),p(1,.038,false),p(1,.038,true),p(-1,.038,true),rim,SANDED)
    g.quad(p(1,-depth-.019,false),p(-1,-depth-.019,false),p(-1,-depth-.019,true),
      p(1,-depth-.019,true),rim,SANDED)
    for(const d of [-1,1]){
      const a=d>0?.038:-depth-.019,b=d>0?-depth-.019:.038
      g.quad(p(d,a,false),p(d,b,false),p(d,b,true),p(d,a,true),slab,SANDED)
    }
    if(!detail)continue
    if(i>0&&i%2===0){
      s.face(x-step/2-.006,x-step/2+.006,kerf+.016,lip,.003,'#a39f94')
    }
    // A small chamfer softens the inside of each opening.
    for(const d of [-1,1]){
      const l=x+d*.163,r=x+d*.208
      const a=d>0?.018:-depth,b=d>0?-depth:.018
      g.quad(at(l,upper-.049,a),at(l,upper-.049,b),at(r,upper,b),at(r,upper,a),rim,SANDED)
    }
  }
}

export function schneidermanTerrace(s:Section,detail:boolean){
  // One continuous red tile grid under the colonnade and along the
  // perimeter. Leave the underside of the east balcony open to the park.
  const floor=(a:number,b:number,v:number,d:number)=>{
    s.block(a,b,soffit,grade-.016,v,d,slab,EXPOSED)
    s.lid(a,b,v,d,grade,'#a38170',TILES)
    s.g.mapUV(a,v,a,d,b,d,b,v)
  }
  floor(-slabX,slabX,-slabZ,slabZ)
  floor(slabX,east-depth,-slabZ,slabZ)
  floor(start,east-depth,north+depth,-slabZ)
  floor(start,east-depth,slabZ,south-depth)
  s.block(-slabX,slabX,6.21,soffit,-slabZ,slabZ,shade(slab,.75),SANDED)
  const park=s.turn(east,south,-Math.PI/2)
  const along=east-start-depth
  rail(park,south-north,28,detail)
  rail(s.turn(start,south),along,5,detail)
  rail(s.turn(east-depth,north,Math.PI),along,5,detail)
  if(!detail)return
  parkLetters(park)
  for(const v of [north+.412,south-.412]){
    const lamp=s.turn(start+.633,v,v>0?Math.PI:0)
    lamp.box(0,9.936,0,.421,.232,.084,'#68665d')
    lamp.box(0,9.936,.046,.349,.165,.025,'#f4ead5',LIGHT)
  }
}
