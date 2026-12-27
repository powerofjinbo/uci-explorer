import type {Section} from './construction'
import {ALUMINUM,AGED_BRONZE,SANDED,STANDING_SEAM} from './mesh'
import {membrane} from './roofSurface'
import {arc,back,crest,edge,fullEnd,fullStart,highRoof,left,lip,rad,topRadius,underside} from './pslhPlan'
import {bone,cast,cornice,ring,sweep} from './pslhCast'

// Millimetre stations fitted to 3,240 deck returns. The intersecting
// falls shed water to the four corners of the higher membrane.
export const deckGrid={
  x:[left,-9.9,0,.48,1.6,9.94,10.574],
  z:[-9.321,-8.48,.8,1.8,2.83,11.27,back],
  mm:[
    [25314,25373,25539,25557,25567,25344,25330],
    [25367,25333,25531,25517,25435,25331,25347],
    [25542,25525,25577,25550,25555,25494,25540],
    [25537,25524,25570,25569,25566,25540,25535],
    [25550,25466,25578,25552,25532,25492,25515],
    [25329,25332,25501,25531,25502,25299,25342],
    [25307,25347,25595,25560,25547,25390,25331],
  ],
}
export const shed=(r:number)=>28.227-.50075*r

function equipment(s:Section){
  const hatch=s.turn(6.416,-5.491,-Math.PI/4)
  hatch.box(0,25.521,0,1.784,.386,1.126,'#675955')
  hatch.box(0,25.73,0,1.881,.07,1.212,'#a99f8e',ALUMINUM)
  for(const d of [-1,1]){
    hatch.box(d*.871,25.793,.011,.032,.076,1.218,'#87786b')
    hatch.pipe([d*.82,25.73,-.505],[d*.82,26.524,-.505],.022,'#8f8981')
    hatch.pipe([d*.82,26.524,-.505],[d*.82,26.524,.433],.022,'#938c81')
    hatch.pipe([d*.82,26.524,.433],[d*.82,25.731,.433],.022,'#8f8981')
  }
  hatch.pipe([-.82,26.524,-.505],[.82,26.524,-.505],.022,'#b1ab9e')
  const vent=s.turn(5.575,-7.671,.48)
  vent.box(0,25.442,0,1.26,.493,.727,'#776a62')
  vent.box(0,25.713,0,1.408,.074,.855,'#d5c5aa',ALUMINUM)
  for(let j=0;j<6;j++)vent.box(0,25.435+.038*j,.368,1.185,.023,.054,'#504740')
}

// Short metal upstands run down the gradient. Keep the seam count fixed
// around the quarter cone as the rolls narrow towards the inner radius.
function seams(s:Section){
  const s0=topRadius+.007,s1=11.962
  const seam=(a:number)=>{
    const [u,v]=arc(a,s0),[x,z]=arc(a,s1)
    s.pipe([u,shed(s0)+.004,v],[x,shed(s1)+.004,z],.018,'#78484c',5)
  }
  for(const [a,b,n] of [[fullStart,0,43],[0,90,54],[90,fullEnd,44]]){
    for(let i=0;i<n;i++)seam(a+(b-a)*i/n)
  }
  seam(fullEnd)
}

export function lectureRoof(s:Section,detail:boolean){
  const a=fullStart,b=fullEnd,r=topRadius,R=edge
  const lo=shed(R),hi=shed(r),mulberry='#73434a'
  // Upper drum, flashing, the deep sloping apron and its returned soffit.
  membrane(s,deckGrid,highRoof,'#af7965')
  ring(s,a,b,r-.23,r,21.071,crest-.042,cast)
  ring(s,a,b,r-.252,r+.022,crest-.042,crest,bone,ALUMINUM)
  sweep(s,a,b,R,lo,r,hi,mulberry,STANDING_SEAM,54,.333)
  ring(s,a,b,r,r+.036,hi-.093,hi+.07,'#684148',AGED_BRONZE)
  ring(s,a,b,R-.498,R,underside,lip-.041,cornice)
  ring(s,a,b,R-.514,R+.021,lip-.041,lip,bone,ALUMINUM)
  sweep(s,a,b,r-.064,underside,R-.498,underside,'#d5c6b0')
  // Close the two outer end faces under the metal, with the same falls as
  // the roof. These are visible from the 419 courtyard and the 413 link.
  for(const k of [0,1]){
    const end=k?b:a
    const p=(d:number,y:number)=>{
      const [x,z]=arc(end,d)
      return s.at(x,y,z)
    }
    const side=(u:number,U:number,h:number,H:number)=>{
      const A=p(u,underside),B=p(u,h),C=p(U,H),D=p(U,underside)
      if(k)s.g.quad(D,C,B,A,cornice,SANDED)
      else s.g.quad(A,B,C,D,cornice,SANDED)
    }
    side(r,R-.498,hi,shed(R-.498))
    side(R-.498,R,lip,lip)
  }
  // Rear edges of the upper terrace.
  const [x,z]=arc(0,r)
  s.block(left,left+.224,21.07,crest-.042,z,back,cast,SANDED)
  s.block(left,arc(90,r)[0],21.07,crest-.042,back-.224,back,cast,SANDED)
  s.block(left-.02,left+.24,crest-.042,crest,z-.019,back+.021,bone,ALUMINUM)
  s.block(left+.24,x+r+.021,crest-.042,crest,back-.239,back+.021,bone,ALUMINUM)
  if(!detail)return
  seams(s)
  equipment(s)
  for(let i=0;i<=9;i++){
    const t=i*10
    const [u,v]=arc(t,R-.04)
    s.turn(u,v,t*rad).box(0,(lip+underside)/2,-.038,.012,lip-underside-.05,.01,'#a59a8e')
  }
}
