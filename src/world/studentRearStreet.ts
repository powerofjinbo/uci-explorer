import type {Section} from './construction'
import {ALUMINUM,BUFF_BLOCK,GLAZED_TILE,LOUVER,SANDED,STANDING_SEAM,STUDY_GLASS} from './mesh'
import {hillFloor,serviceStreet,hillX,hillOuter} from './studentMainPlan'
import {alongWall,bookCap} from './studentBookCorner'
import {shopfront} from './studentStorefront'
import {baseboard,bronze,capstone,graphite,ink,pale,reveal,sconce,straw} from './studentDetails'

const plaster='#d3a476',stone='#b39d80',seal='#755548',frame='#444755'
const riser='#674637',metal='#646568',glass='#3e535d'

type Opening=[a:number,b:number,y:number,h:number,n:number,door?:number]
function wing(e:Section,w:number,head:number,open:Opening[],detail:boolean,deep=false){
  const depth=deep?.873:.223
  const clad=(a:number,b:number,y:number,h:number)=>{
    if(b<=a||h<=y)return
    if(y<-.037)e.block(a,b,y,Math.min(h,-.037),-depth-.181,0,baseboard,BUFF_BLOCK)
    if(h>-.037)e.block(a,b,Math.max(y,-.037),h,-depth-.191,0,deep?straw:plaster,deep?BUFF_BLOCK:SANDED)
  }
  let last=0
  for(const [a,b,y,h,n,door] of open){
    clad(last,a,-3.287,head)
    clad(a,b,-3.287,y)
    clad(a,b,h,head)
    reveal(e,a,b,y,h,depth)
    if(door!==undefined)shopfront(e,a,b,y,h,-depth,n,detail,door,frame,2.137)
    else if(deep&&h-y>1.7){
      // Recess the study-room lights past the edge of the upper band.
      e.face(a,b,y,h,-depth,glass,STUDY_GLASS,n)
      for(let j=0;j<=n;j++){
        const x=a+(b-a)*j/n
        e.box(x,(y+h)*.5,.054-depth,.073,h-y,.121,graphite,ALUMINUM)
        if(detail)e.box(x,(y+h)*.5,.124-depth,.028,h-y+.054,.032,pale,ALUMINUM)
      }
      for(const y0 of [y,h-.582,h])e.box((a+b)/2,y0,.049-depth,b-a,.086,.128,graphite,ALUMINUM)
    }else e.ribbon(a,b,y,h,-depth,n,glass,frame,.061)
    if(detail&&door===undefined){
      e.box((a+b)*.5,y-.042,-depth/2+.047,b-a+.126,.086,depth+.164,stone)
      e.box((a+b)*.5,h+.046,-.048,b-a+.103,.092,.173,capstone)
    }
    last=b
  }
  clad(last,w,-3.287,head)
}

function libraryWing(e:Section,w:number,detail:boolean){
  wing(e,w,2.814,[
    [.986,4.34,-.184,2.427,3],[4.976,8.412,-.184,2.427,3],
    [9.049,12.481,-.184,2.427,3],[13.142,16.03,hillFloor,2.391,3,1],
  ],detail,true)
  e.block(0,w,2.814,4.167,-.419,0,straw,BUFF_BLOCK)
  e.box(w*.5,2.634,.021,w,.132,.073,capstone)
  for(const x of [.423,4.66,8.724,12.805,16.438,20.029]){
    e.box(x,1.12,.069,.347,3.321,.157,plaster,SANDED)
    e.box(x,2.729,.11,.487,.119,.217,stone)
    if(detail){
      e.box(x,.184,.159,.251,.196,.049,seal,GLAZED_TILE)
      e.box(x,2.468,.166,.157,.16,.044,ink,GLAZED_TILE)
    }
  }
  if(detail){
    e.box(18.272,1.503,.044,2.276,1.526,.104,bronze)
    e.box(18.272,1.5,.119,2.147,1.413,.072,metal,LOUVER)
    sconce(e,16.447,1.576,.134)
  }
}

function bookstoreWing(e:Section,w:number,detail:boolean){
  // The two masonry ends stand proud of the intermediate face by
  // about 27 cm. The strip behind them reflects from a single plane.
  const a=1.414,b=w-1.477,y=4.179
  for(const [l,r] of [[0,a],[b,w]]){
    e.block(l,r,-1.723,-.099,-.658,0,stone,BUFF_BLOCK)
    e.block(l,r,-.099,y,-.56,0,straw,BUFF_BLOCK)
    for(const h of [.327,2.382,3.243])e.box(.5*(l+r),h,.029,r-l,.132,.078,riser,GLAZED_TILE)
  }
  const f=e.turn(a,-.261),d=b-a
  f.block(0,d,-1.706,-.081,-.38,0,baseboard,BUFF_BLOCK)
  f.block(0,d,-.081,y,-.332,0,plaster,SANDED)
  f.block(0,d,3.825,y,-.316,.281,straw,BUFF_BLOCK)
  for(const h of [.135,2.377,3.297])f.box(.5*d,h,.008,d,.063,.031,seal)
  for(let j=0;j<4;j++){
    const x=d*(j+.5)/4
    f.box(x,2.733,.016,2.927,.521,.092,seal)
    f.box(x,2.733,.094,2.799,.414,.094,metal,LOUVER)
    if(detail){
      f.box(x,2.476,.101,3.121,.083,.205,stone)
      f.box(x-d/8,1.744,.011,.021,3.591,.029,seal)
      f.box(x,2.715,.138,.047,.51,.08,bronze)
    }
  }
  if(detail)for(const x of [.49,w-.487]){
    e.post(x,-.524,.037,.062,4.264,bronze,8)
    for(const y of [.763,2.817])e.box(x,y,.041,.164,.114,.158,frame)
  }
}

export const canopyLine={a:6.417,b:14.132,edge:70.071,top:2.547}
function serviceCanopy(t:Section,detail:boolean){
  const {a,b,edge,top}=canopyLine
  const steel='#485662',surface='#879394'
  const width=edge-hillX
  for(let i=0;i<3;i++){
    const z=a+(b-a)*i/3,v=a+(b-a)*(i+1)/3
    const h=top-.016*Math.sin(i*2.7)
    t.block(hillX,edge,h-.142,h,z+.02,v-.02,surface,STANDING_SEAM)
    t.block(hillX+.071,edge-.17,h-.187,h-.147,z+.099,v-.097,'#c0bbaa')
    if(detail){
      for(let j=0;j<=5;j++){
        const f=z+.07+(v-z-.14)*j/5
        t.box((hillX+edge)/2,h+.008,f,width-.095,.026,.029,pale,ALUMINUM)
      }
      // Triangular bracing is visible from both the path and above.
      t.pipe([hillX-.033,3.489,z+.053],[edge-.174,h+.055,v-.166],.041,steel,7)
      t.pipe([edge-.467,h+.053,v-.213],[hillX-.062,3.406,v-.206],.023,steel,7)
    }
  }
  for(let j=0;j<=3;j++){
    const z=a+(b-a)*j/3
    t.box((edge+hillX)*.5,top-.133,z,width+.083,.237,.106,steel,ALUMINUM)
    t.box(hillX,2.996,z,.171,1.204,.151,frame)
    t.box(hillX+.103,3.438,z,.188,.222,.189,metal,ALUMINUM)
  }
  t.box(edge,2.422,(a+b)/2,.134,.296,b-a+.164,steel,ALUMINUM)
  t.box(edge+.067,2.528,(a+b)/2,.067,.059,b-a+.22,pale)
  for(const z of [a+.093,b-.091])t.post(edge-.141,hillFloor,z,.053,2.841,metal,8)
}

export function rearStreet(t:Section,detail:boolean){
  for(let i=0;i<serviceStreet.length-1;i++){
    const {s,w}=alongWall(t,serviceStreet[i],serviceStreet[i+1])
    switch(i){
      case 0:
        wing(s,w,4.197,[[.917,4.039,1.078,2.521,3],[5.214,8.504,1.078,2.521,3]],detail)
        s.box(w*.5,3.019,.016,w,.111,.049,capstone)
        break
      case 2:bookstoreWing(s,w,detail);break
      case 4:
        wing(s,w,4.218,[[3.176,6.587,hillFloor,2.102,3,1],[7.146,9.977,-.06,2.102,3]],detail)
        if(detail)sconce(s,2.918,1.684)
        break
      case 6:libraryWing(s,w,detail);break
      case 8:
        wing(s,w,4.148,[
          [.586,3.806,-.026,2.219,3],[4.553,7.678,-.026,2.219,3],[8.588,11.54,-.026,2.219,3],
        ],detail,true)
        if(detail)for(const x of [4.171,8.119])sconce(s,x,1.927)
        break
      default:
        s.block(0,w,-2.571,.376,-.381,0,capstone,BUFF_BLOCK)
        s.block(0,w,.376,4.201,-.374,0,plaster,SANDED)
        for(const y of [.311,2.435,3.289])s.box(w*.5,y,.022,w,.098,.061,seal,GLAZED_TILE)
    }
    bookCap(s,w,i===8?4.393:4.372)
  }
  for(const z of [-14.372,6.047,16.989,36.845]){
    t.box(hillOuter-.096,4.321,z,.37,.293,.29,capstone)
  }
  serviceCanopy(t,detail)
}
