import type {Section} from './construction'
import {BRONZE,type XYZ} from './mesh'
import {letterDepth,letterHeight,north,numerals,signLines,south,west} from './gillespiePlan'

const face='#876a45',side='#57442f'

// Capitals of the building name on a 100 unit body, as rectified from the
// photograph: 40 mm stems, light diagonals and flat serifs. Each letter is a
// set of strokes that overlap inside one flat cap.
type Bar=[number,number,number,number,number]
// Ring: centre, outer radii, inner centre, inner radii, first and last angle.
type Ring=[number,number,number,number,number,number,number,number,number]
type Glyph={w:number,bars?:Bar[],slabs?:[number,number,number,number][],rings?:Ring[]}
const foot=(a:number,b:number):[number,number,number,number]=>[a,b,0,6]
const head=(a:number,b:number):[number,number,number,number]=>[a,b,94,100]
const stem:Bar=[18,0,18,100,14]
const bowl:Ring=[53,50,52,52,53,37,43,0,360],open:Ring=[52,50,51,52,53,36,43,46,314]
const capitals:Record<string,Glyph>={
  I:{w:39,bars:[[19.5,0,19.5,100,14]],slabs:[foot(2,37),head(2,37)]},
  L:{w:75,bars:[stem,[70,0,72,27,6]],slabs:[[2,73,0,9],head(2,34)]},
  E:{w:78,bars:[stem,[69,100,71,75,6],[73,0,75,26,6],[56,38,56,63,5]],slabs:[[2,72,91,100],[18,56,46,54],[2,76,0,9]]},
  F:{w:76,bars:[stem,[71,100,73,75,6],[58,38,58,63,5]],slabs:[[2,74,91,100],[18,58,46,54],foot(2,36)]},
  P:{w:76,bars:[stem],slabs:[foot(2,37),[2,40,92,100],[18,40,43,51]],rings:[[40,71.5,36,28.5,40,21,20.5,-90,90]]},
  R:{w:87,bars:[stem,[42,49,73,0,16]],slabs:[foot(2,35),[2,38,92,100],[18,38,45,53],foot(63,87)],rings:[[38,72.5,34,27.5,38,19,19.5,-90,90]]},
  O:{w:106,rings:[bowl]},
  C:{w:96,bars:[[88,69,90,99,6]],rings:[open]},
  G:{w:97,bars:[[88,69,90,99,6],[83,5,83,46,14]],slabs:[[65,97,42,48]],rings:[open]},
  D:{w:97,bars:[stem],slabs:[[2,44,92,100],[2,44,0,8]],rings:[[44,50,52,50,44,37,42,-90,90]]},
  S:{w:72,bars:[[66,72,67,99,6],[4,1,5,29,6]],rings:[[36,73.5,33,28,37,18,19.5,18,270],[35,27,37,28.5,34,21,19.5,-162,90]]},
  T:{w:91,bars:[[45.5,0,45.5,100,14],[7,100,4,75,6],[84,100,87,75,6]],slabs:[[4,87,91,100],foot(29,62)]},
  U:{w:84,bars:[[16,34,16,100,14],[70,34,70,100,9]],slabs:[head(0,33),head(57,84)],rings:[[41.75,34,32.75,35,44.25,21.25,26,180,360]]},
  N:{w:92,bars:[[18,0,18,100,9],[75,0,75,100,9],[18,100,75,0,16]],slabs:[head(0,22),foot(3,33),head(60,91)]},
  M:{w:115,bars:[[18,0,24,100,9],[27,100,57,2,15],[57,2,88,100,9],[90,100,97,0,14]],slabs:[foot(3,33),foot(81,114),head(9,28),head(86,105)]},
  A:{w:98,bars:[[46,100,14,0,9],[49,100,82,0,15]],slabs:[[26,68,30,38],foot(0,29),foot(66,98)]},
  W:{w:122,bars:[[17,100,41,0,15],[41,0,62,100,9],[62,100,86,0,15],[86,0,107,100,9]],slabs:[head(0,33),head(50,72),head(93,122)]},
  J:{w:61,bars:[[44,22,44,100,14]],slabs:[head(28,60)],rings:[[29,22,22,23,28,9,14,-165,0]]},
  '.':{w:16,rings:[[8,8,8,8,8,0,0,0,360]]},
}

type At=(x:number,y:number,d:number)=>XYZ
// One prism over a counter-clockwise outline, open at the wall.
function prism(s:Section,at:At,p:[number,number][],depth:number,sides=[true,true,true,true]){
  const [a,b,c,d]=p.map(([x,y])=>at(x,y,depth))
  s.g.quad(a,b,c,d,face,BRONZE)
  for(let i=0;i<4;i++)if(sides[i]){
    const q=p[i],r=p[(i+1)%4]
    s.g.quad(at(...q,0),at(...r,0),at(...r,depth),at(...q,depth),side,BRONZE)
  }
}

function capital(s:Section,letter:string,a:number,b:number,y:number,depth:number){
  const glyph=capitals[letter],at:At=(x,h,d)=>s.at(a+(b-a)*x/glyph.w,y+h*.01*letterHeight,d)
  for(const [x0,y0,x1,y1,w] of glyph.bars??[]){
    const [l,lo,r,hi]=y0<y1?[x0,y0,x1,y1]:[x1,y1,x0,y0]
    prism(s,at,[[l+w/2,lo],[r+w/2,hi],[r-w/2,hi],[l-w/2,lo]],depth)
  }
  for(const [x0,x1,lo,hi] of glyph.slabs??[])prism(s,at,[[x1,lo],[x1,hi],[x0,hi],[x0,lo]],depth)
  for(const [cx,cy,rx,ry,ix,jx,jy,from,to] of glyph.rings??[]){
    const n=Math.ceil((to-from)/20),whole=to-from===360
    const point=(i:number,inner:boolean):[number,number]=>{
      const t=(from+(to-from)*i/n)*Math.PI/180
      return inner?[ix+jx*Math.cos(t),cy+jy*Math.sin(t)]:[cx+rx*Math.cos(t),cy+ry*Math.sin(t)]
    }
    for(let i=0;i<n;i++){
      const ends=[!whole&&i===0,true,!whole&&i===n-1,jx>0]
      prism(s,at,[point(i,true),point(i,false),point(i+1,false),point(i+1,true)],depth,ends)
    }
  }
}

// Heavy italic figures of the street number, straight sided at this size.
const lean=.2
const figures:Record<string,{w:number,bars?:Bar[],slabs?:[number,number,number,number][],rings?:Ring[]}>={
  '7':{w:70,bars:[[22,0,60,84,19]],slabs:[[2,70,82,100]]},
  '2':{w:70,bars:[[14,14,56,58,23]],slabs:[[1,69,0,17]],rings:[[35,70,34,31,34,14,15,-22,178]]},
  '8':{w:70,rings:[[35,75,31,26,35,12,11,0,360],[35,28,35,29.5,35,14,13,0,360]]},
}

function figure(s:Section,digit:string,a:number,b:number,y:number,height:number,depth:number){
  const q=figures[digit],wide=q.w+lean*100
  const at:At=(x,h,d)=>s.at(a+(b-a)*(x+lean*h)/wide,y+h*.01*height,d)
  for(const [x0,y0,x1,y1,w] of q.bars??[])prism(s,at,[[x0+w/2,y0],[x1+w/2,y1],[x1-w/2,y1],[x0-w/2,y0]],depth)
  for(const [x0,x1,lo,hi] of q.slabs??[])prism(s,at,[[x1,lo],[x1,hi],[x0,hi],[x0,lo]],depth)
  for(const [cx,cy,rx,ry,ix,jx,jy,from,to] of q.rings??[]){
    const n=Math.ceil((to-from)/24),p=(i:number,k:boolean):[number,number]=>{
      const t=(from+(to-from)*i/n)*Math.PI/180
      return k?[ix+jx*Math.cos(t),cy+jy*Math.sin(t)]:[cx+rx*Math.cos(t),cy+ry*Math.sin(t)]
    }
    for(let i=0;i<n;i++)prism(s,at,[p(i,true),p(i,false),p(i+1,false),p(i+1,true)],depth,[to-from<360&&i===0,true,to-from<360&&i===n-1,true])
  }
}

// The same two lines stand on both sides of the south-west corner. On the
// end wall they finish beside the corner, on the lane they start there.
export function gillespieLetters(s:Section){
  const lane=s.turn(west,south),end=s.turn(west,north,Math.PI/2),width=south-north
  for(const line of signLines)for(const [i,[l,r]] of line.at.entries()){
    const letter=line.text[i],start=width-line.start-line.length
    capital(lane,letter,line.start+l,line.start+r,line.y,letterDepth)
    capital(end,letter,start+l,start+r,line.y,letterDepth)
  }
  for(const [digit,l,r] of numerals.at)figure(end,digit,width-l,width-r,numerals.y,numerals.height,letterDepth)
}
