import type {Section} from './construction'
import {ALUMINUM,MEMBRANE,SANDED} from './mesh'
import {galleryZ,linkX,linkZ,redBack,redEnd,titleCorner,westBack,westGrade as y,westReturn} from './servicesPlan'
import {cream,frame,offwhite,openings,plaster,right,scores,stone,tint,trim,type Bay} from './servicesFabric'

const end=-32.071
export const screenZ=21.544

function gardenGallery(s:Section,detail:boolean){
  const x=titleCorner[0],u=westReturn
  const t=s.turn(0,westBack)
  const top:Bay[]=[],bottom:Bay[]=[]
  for(let k=0;k<4;k++){
    const a=-44.582+k*3.574
    top.push([a,a+1.799,5.198,6.838,2])
    if(k===0||k===3)bottom.push([a-.32,a+1.874,y,1.849,2])
    else bottom.push([a,a+1.799,.432,1.976,2])
  }
  openings(t,x,u,-1.512,3.833,bottom,detail,plaster)
  openings(t,x,u,3.833,8.224,top,detail,plaster)
  const b=s.turn(u,westBack,-right),w=westBack-galleryZ
  openings(b,0,w,-1.493,3.841,[[1.397,3.211,.543,2.054,2]],detail)
  openings(b,0,w,3.841,8.222,[[1.397,3.211,5.119,6.861,2]],detail)
  const f=s.turn(u,galleryZ)
  f.block(0,redEnd-u,-1.727,8.166,-.27,0,plaster,SANDED)
  if(detail){
    for(const [a,x0,x1] of [[t,x,u],[b,0,w],[f,0,redEnd-u]] as const)
      scores(a,x0,x1,[4.078,4.27,7.546,7.672])
  }
  // A thin wing projects 2.58 m towards Aldrich Park. The dense
  // horizontal returns at 3.09 are distinct from the outer 3.60 lip.
  s.block(x,end,2.893,3.073,westBack,screenZ,plaster,SANDED)
  s.lid(x,end,westBack,screenZ,3.09,'#b7ac9c',MEMBRANE)
  s.block(x,end,3.042,3.598,screenZ-.215,screenZ,stone,SANDED)
  s.box((x+end)/2,3.611,screenZ-.104,end-x+.041,.037,.258,cream,ALUMINUM)
  for(let i=0;i<5;i++){
    const a=x+.13+i*(end-x-.26)/4
    s.box(a,1.092,screenZ-.172,.218,4.921,.244,stone,SANDED)
    s.box(a,3.123,(screenZ+westBack)/2,.173,.267,screenZ-westBack,offwhite,SANDED)
    if(detail){
      s.box(a,2.597,screenZ-.321,.179,.135,.061,trim,ALUMINUM)
      for(const k of [-1,1])s.box(a+k*.082,1.161,screenZ-.046,.009,3.231,.011,'#928778')
    }
  }
  for(const a of [x+.099,end-.099])
    s.box(a,3.275,(westBack+screenZ)/2,.197,.628,screenZ-westBack,plaster,SANDED)
}

function connector(s:Section,detail:boolean){
  const cut=-22.599
  const t=s.turn(0,galleryZ)
  openings(t,redEnd,cut,-1.41,2.24,[[redEnd+.554,cut-.708,.201,1.834,3]],detail,stone)
  t.block(cut,linkX,-.917,4.247,-.282,0,plaster,SANDED)
  t.block(redEnd,linkX,2.119,2.262,linkZ-galleryZ,-.001,stone,SANDED)
  t.block(cut,cut+.177,2.154,4.486,linkZ-galleryZ,.03,plaster,SANDED)
  t.block(cut,linkX,4.086,4.28,linkZ-galleryZ,-.012,offwhite,SANDED)
  t.box((linkX+cut)/2,4.365,-.094,linkX-cut,.229,.216,plaster,SANDED)
  // An exposed landing above the lower link. Where the larger volume
  // returns, a glazed strip completes the gap below the raised office.
  t.ribbon(redEnd,cut,2.183,4.376,linkZ-galleryZ-.046,4,tint,trim,.084)
  s.block(redEnd,linkX,4.221,4.577,linkZ-.348,linkZ+.148,stone,SANDED)
  t.box((redEnd+cut)/2,2.377,-.097,cut-redEnd,.243,.207,stone,SANDED)
  if(!detail)return
  t.box((redEnd+cut)/2,3.244,-.078,cut-redEnd,.057,.067,frame,ALUMINUM)
  for(let i=0;i<=10;i++){
    const x=redEnd+.05+(cut-redEnd-.1)*i/10
    t.box(x,2.828,-.084,.04,.863,.051,frame,ALUMINUM)
  }
  for(const h of [3.271,3.565,3.859])
    t.box((linkX+cut)/2,h,.017,1.073,.107,.083,trim,ALUMINUM)
  s.box(redEnd+.009,2.201,(redBack+galleryZ)/2,.18,.649,galleryZ-redBack,offwhite)
}

export function servicesGallery(s:Section,detail:boolean){
  gardenGallery(s,detail)
  connector(s,detail)
}
