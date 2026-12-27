import type {Section} from './construction'
import {STANDING_SEAM,ALUMINUM,MEMBRANE,SANDSTONE,LOUVER,BRICK} from './mesh'
import {cableRail} from './metalwork'
import {exhaust,roofUnit,duct} from './roofWorks'
import {calLabs,outlineAt,northTurn,northStart,northEnd,northFace,southFace} from './surveySites'
import {alloy,sand,edgingColour} from './calitFacade'

const sheet='#c3c6c4',steel='#878d8e',cream='#dadcd4',dark='#585d5c'
const plantY=33.779
// A parabolic fit to the narrow transverse sections of the standing seam
// roof. The recess at the service hatch and the cut in the south edge
// interrupt the otherwise continuous shell.
export const vault=(v:number)=>39.235+.31486*v-.019594*v*v
export function calitRoof(s:Section,detail:boolean){
  const {g}=s
  g.cap(outlineAt(s.grid,calLabs),[],plantY,'#b7b6aa',MEMBRANE)
  const theatre=s.turn(0,0,northTurn)
  theatre.block(northStart,northEnd,33.508,33.744,northFace,southFace,'#bcb9af',MEMBRANE)
  const roofEdge=(u:number,x:number,z:number,end:number)=>{
    const n=Math.max(1,Math.ceil((end-z)/(detail?.653:1.771)))
    const point=(x:number,v:number,h=0)=>s.at(x,vault(v)+h,v)
    const cap=(i:number)=>z+i*(end-z)/n
    for(let i=0;i<n;i++){
      const v=cap(i),b=cap(i+1)
      g.quad(point(u,v),point(u,b),point(x,b),point(x,v),sheet,STANDING_SEAM)
      g.mapUV(u,v,u,b,x,b,x,v)
      g.quad(point(u,v,-.143),point(x,v,-.143),point(x,b,-.143),point(u,b,-.143),steel,ALUMINUM)
      if(x>39||x===-13.866){
        g.quad(point(x,v,-.195),point(x,v),point(x,b),point(x,b,-.195),alloy,ALUMINUM)
      }
      if(u< -34||u===-7.133){
        g.quad(point(u,b,-.195),point(u,b),point(u,v),point(u,v,-.195),alloy,ALUMINUM)
      }
    }
    for(const v of [z,end]){
      if(v>0&&v<14&&z>0&&end<14)continue
      s.box((u+x)*.5,vault(v)-.078,v,x-u,.251,.121,alloy,ALUMINUM)
    }
  }
  const first=-34.353,last=39.901
  for(const [start,end] of [[first,-13.866],[-7.133,-5.363],[14.841,last]]){
    roofEdge(start,end,-.963,17.156)
  }
  roofEdge(-5.363,14.841,-.963,15.619)
  roofEdge(-13.866,-7.133,-.963,8.441)
  roofEdge(-13.866,-7.133,12.663,17.156)

  // Service cores at opposite ends rise above the flat parapets.
  for(const [u,x,v,z,y] of [[-35.29,-24.041,-5.899,1.469,38.037],[-35.29,-32.239,1.266,14.867,38.012],
    [34.947,41.023,1.024,15.074,37.984]]){
    s.block(u,x,33.603,y,v,z,sand,SANDSTONE)
    if(detail){
      s.box((u+x)/2,36.256,(v+z)/2,x-u+.025,.183,z-v+.023,edgingColour,BRICK)
      s.box((u+x)/2,y+.038,(v+z)/2,x-u+.117,.084,z-v+.118,alloy,ALUMINUM)
    }
  }
  if(!detail)return
  // Open steel frames support the long vault. Each roof bay continues
  // inside the dark mechanical gallery to a pair of base plates.
  const span=(last-first-1.6)/11
  for(let j=0;j<=11;j++){
    const u=first+.8+j*span
    for(const v of [.616,14.608]){
      const y=vault(v)-.182
      s.block(u-.091,u+.091,plantY,y,v-.146,v+.146,alloy,ALUMINUM)
      for(const f of [-1,1])s.box(u,(plantY+y)*.5,v+.148*f,.287,y-plantY,.035,sheet,ALUMINUM)
      s.box(u,plantY+.094,v,.548,.227,.63,steel)
      if(j===1||j===9||j===5){
        s.pipe([u,34.054,v],[u+span,38.945,v],.071,steel,4)
        s.pipe([u,38.945,v],[u+span,34.054,v],.071,steel,4)
      }
    }
    for(let i=0;i<9;i++){
      const v=i*1.9-.463
      if(u> -13.866&&u< -7.133&&v>7.09&&v<12.663)continue
      if(u> -5.363&&u<14.841&&i>=8)continue
      const x=v+1.9
      s.pipe([u,vault(v)-.329,v],[u,vault(x)-.329,x],.194,dark,4)
    }
  }
  for(const v of [1.004,14.457]){
    s.box(3.111,38.488,v,72.868,.111,.107,steel)
    s.box(3.111,38.335,v,72.868,.071,.162,steel)
  }
  // Mechanical mezzanine with walkable rail, air handlers, a raised
  // access hatch and three *pairs* of exhaust flues.
  for(const v of [-4.574,17.183])cableRail(s,-23.52,30.514,plantY,v)
  for(let j=0;j<5;j++){
    const u=-25.298+j*12.312
    roofUnit(s,u+2.236,5.352,plantY,8.91,6.217,3.841,0,j%2?sheet:alloy)
    s.box(u+2.236,35.644,8.474,7.838,2.838,.122,dark,LOUVER)
    duct(s,u+.768,11.154,u+.768,8.347,plantY+.441,1.416,1.257)
    duct(s,u+.715,11.148,u+5.772,11.148,plantY+.441,1.384,1.257)
  }
  for(let j=0;j<3;j++){
    const u=-4.37+6.522*j
    for(const spacing of [0,1.697]){
      const x=u+spacing
      s.post(x,34.468,15.987,.29,4.481,alloy,12,.248,ALUMINUM)
      s.post(x,38.782,15.987,.248,1.812,'#b4b9ba',14,.241,ALUMINUM)
      s.post(x,40.567,15.987,.211,.038,'#494c48',12)
      s.box(x,34.596,15.987,1.144,1.851,1.128,steel)
    }
  }
  s.block(-13.781,-7.228,35.277,39.427,8.5,12.622,'#958e7f',MEMBRANE)
  s.curb(-13.802,-7.198,8.424,12.656,39.41,40.13,steel)
  roofUnit(s,-11.547,10.297,39.413,3.124,2.15,.731,2)
  exhaust(s,-7.64,8.823,39.386,.354,2.884,alloy)
  for(const x of [-14.056,-11.022]){
    duct(s,x,-5.862,x,-1.701,35.447,1.714,1.513,alloy,false)
    const m=s.turn(x,-7.017)
    m.block(-1.007,1.007,plantY,37.161,-1.107,1.283,cream)
    m.box(.0,36.321,-1.141,1.738,1.494,.13,dark,LOUVER)
    m.block(-.734,.734,plantY,35.49,1.202,3.776,'#b6b5ac')
  }
}
