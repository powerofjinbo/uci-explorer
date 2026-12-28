import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,DISPLAY_GLASS,MEMBRANE,SANDED} from './mesh'
import {gallery as g,cafe,base,galleryDoor} from './beallPlan'
import {canopy,flag,metal,pull,quarter,reveal} from './beallTrim'
import {channelLetters} from './studentLetters'

const stucco='#a59c91',shade='#938b82',sill='#b4a89a',eave='#c5b8a5'
const start=3.291
// The roof over the gallery rises gently at the centre. The much
// steeper upturn around it is a separate cast surround.
export function galleryDeck(u:number,v:number){
  const x=(u+5.789)/7.704,z=(v-1.713)/4.674
  return 5.229+.654*Math.exp(-(Math.abs(x)**3.168+Math.abs(z)**1.675))
}

function surround(s:Section,detail:boolean){
  // Cross sections are measured from the four walls. A mitred strip
  // joins each adjacent pair of rings, continuing around the corners.
  const profile=[
    [0,start],[.028,3.682],[.099,4.003],[.204,4.287],[.343,4.548],
    [.503,4.763],[.584,4.852],[.584,5.215],[.623,5.224],[.623,5.303],
    [.403,5.342],[.126,5.404],[-.198,5.572],[-.409,5.752],[-.605,6.003],
    [-.746,6.198],[-.865,6.243],[-.956,6.218],[-.967,5.133],
  ]
  const points=(d:number,h:number)=>[
    s.at(g.w-d,h,g.s+d),s.at(g.e+d,h,g.s+d),s.at(g.e+d,h,g.n-d),s.at(g.w-d,h,g.n-d),
  ]
  let last=points(0,start)
  for(let i=1;i<profile.length;i++){
    if(!detail&&[1,3,6,7,8,10,12,14,16].includes(i))continue
    const row=points(profile[i][0],profile[i][1])
    for(let j=0;j<4;j++){
      const k=(j+1)%4
      const tone=i===9?'#857970':i>9?eave:i===7?sill:i>5?stucco:shade
      s.g.quad(last[j],last[k],row[k],row[j],tone,i===9?ALUMINUM:SANDED)
    }
    last=row
  }
  if(!detail)return
  for(const [v,angle] of [[g.s,0],[g.n,Math.PI]]){
    const t=s.turn(.5*(g.w+g.e),v,angle)
    for(let j=-4;j<=4;j++)t.face(j*2.442-.006,j*2.442+.006,4.852,5.214,.588,'#81776d')
  }
}

function crown(s:Section,detail:boolean){
  const nx=detail?18:10,nz=detail?14:8
  const p=(i:number,j:number)=>{
    const u=g.w+.955+(g.e-g.w-1.91)*i/nx,v=g.n+.955+(g.s-g.n-1.91)*j/nz
    return s.at(u,galleryDeck(u,v),v)
  }
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
    s.g.quad(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),'#a56a5d',MEMBRANE)
  s.block(-14.361,-12.112,5.118,5.403,5.763,8.144,'#878079',ALUMINUM)
  s.block(-14.407,-12.066,5.402,5.461,5.725,8.19,'#bbbcb5',ALUMINUM)
  s.block(-7.343,-6.619,5.26,5.879,-4.971,-3.893,'#d1cbbb',ALUMINUM)
  if(!detail)return
  for(const v of [5.805,6.941,8.11])s.box(-13.236,5.467,v,2.279,.015,.027,'#8b867c')
  for(let j=0;j<8;j++){
    const x=-14.693+2.519*j
    s.box(x,5.439,8.233,.116,.097,.179,'#443c36')
  }
  for(let j=0;j<6;j++)s.box(-7.337+j*.127,5.887,-4.436,.033,.022,.992,'#a8a59a')
}

function front(s:Section,text?:Inscriptions){
  const {a,b}=galleryDoor,h=2.441,d=.118
  const t=s.turn(g.w,0,quarter),m=(a+b)/2
  t.face(cafe.s,a,base,start,0,stucco,SANDED)
  t.face(b,g.s,base,start,0,stucco,SANDED)
  t.face(a,b,base,g.floor,0,sill,SANDED)
  t.face(a,b,h,start,0,stucco,SANDED)
  reveal(t,a,b,g.floor,h,d,shade)
  const edge=m+.896
  t.face(a,b,g.floor,h,-d,'#587982',DISPLAY_GLASS,4,2)
  t.face(edge,b,g.floor+.04,1.983,-d+.012,'#97b4b3',ALUMINUM)
  t.face(a,m-.896,g.floor+.04,1.983,-d+.012,'#91a7a8',ALUMINUM)
  for(const x of [a,m-.896,m,edge,b])t.box(x,(h+g.floor)/2,-.083,.057,h-g.floor,.116,metal,ALUMINUM)
  for(const y of [g.floor+.024,1.951,h-.018])t.box(m,y,-.085,b-a,.056,.121,metal,ALUMINUM)
  canopy(t,6.203,9.964,2.797,2.983,!!text)
  if(text){
    for(const k of [-1,1]){
      pull(t,m+k*.077,.18,-.078,.631)
      t.box(m+k*.447,g.floor+.081,-.051,.843,.136,.042,metal,ALUMINUM)
    }
    t.box(a-.302,.657,.052,.161,.154,.105,'#6a6159',ALUMINUM)
  }
  const e=s.turn(0,g.s)
  flag(e,-15.936,5.161,2.283,.538,'UNIVERSITY ART GALLERY',text)
  if(text)channelLetters(e.turn(-12.692),'UNIVERSITY ART GALLERY',5.983,2.052,.207,.013,
    '#403933','#37312d','#241f1b',.049,0,false,16)
}

export function beallGallery(s:Section,text?:Inscriptions){
  const t=s.turn(0,g.s)
  t.face(g.w,g.e,base,start,0,stucco,SANDED)
  s.turn(0,g.n,Math.PI).face(-g.e,-g.w,base,start,0,stucco,SANDED)
  s.turn(g.e,0,-quarter).face(-g.s,-g.n,base,start,0,stucco,SANDED)
  // A continuous closure below the shallow membrane and behind the
  // visible flares keeps the end walls solid in the distant mesh too.
  s.block(g.w+.204,g.e-.204,start-.199,5.168,g.n+.19,g.s-.19,shade,SANDED)
  front(s,text)
  surround(s,!!text)
  crown(s,!!text)
}
