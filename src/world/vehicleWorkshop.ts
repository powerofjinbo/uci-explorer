import {vehicleTools} from './vehicleTools'
import type {Section} from './construction'
import {ALUMINUM,FOYER,LIGHT,SANDED,GRANITE} from './mesh'
import {elbow,entry,furniture,inside,north,sill,tail,west} from './vehiclePlan'

const steel='#9f9e96',shadow='#2a2a2a',cabinet='#36373a',doors='#444549',cream='#e6dec8'
// Rows of modular tool storage, with a continuous steel bench between
// the tall cabinets. All coordinates are distances from the front face.
function bench(s:Section,width:number,count:number,detail:boolean){
  const w=width/count,left=-width/2
  s.block(left,-left,sill+.03,sill+.156,-.54,-.063,shadow)
  for(let i=0;i<count;i++){
    const l=left+w*i,a=l+.021,b=l+w-.021,c=l+w/2
    const tall=i===0||i===count-1
    s.block(l+.006,l+w-.006,sill+.127,sill+(tall?2.16:.874),-.631,0,cabinet)
    if(!tall){
      s.block(l,l+w,sill+.882,sill+.938,-.628,.02,'#9a9385',ALUMINUM)
      s.block(l+.006,l+w-.006,sill+1.551,sill+2.16,-.628,-.236,cabinet)
      s.face(l,l+w,sill+.93,sill+1.55,-.491,'#454444')
    }
    if(!detail)continue
    for(const [u,v] of [[a,c-.01],[c+.01,b]]){
      const z=tall?.012:-.226
      s.face(u,v,sill+(tall?.15:1.57),sill+2.126,z,doors)
      if(tall)s.box(c+(u===a?-.042:.042),sill+1.112,z+.017,.009,.188,.023,steel,ALUMINUM)
    }
    if(tall)continue
    for(let j=0;j<5;j++){
      const y=sill+.16+j*.14
      s.face(a,b,y,y+.12,.009,doors)
      s.face(a+.037,b-.037,y+.096,y+.118,.017,steel,ALUMINUM)
    }
    s.box(c,sill+1.581,-.215,w-.064,.017,.019,'#747575')
  }
}

// The university renovation gallery shows a speckled epoxy floor,
// suspended utility drops, a whiteboard and a table against the end wall.
export function workshop(s:Section,detail:boolean){
  const {l,r,n,s:b}=inside,top=5.296,w=entry.half
  s.lid(west,elbow,north,tail,sill,'#cdc7c8',GRANITE)
  s.lid(r,l,n,b,top,'#e1d9c4',FOYER)
  s.face(r,l,sill,top,b,cream,FOYER)
  s.face(l,entry.x-w,sill,top,n,cream,SANDED)
  s.face(entry.x+w,r,sill,top,n,cream,SANDED)
  s.face(entry.x-w,entry.x+w,entry.head,top,n,cream,SANDED)
  s.turn(l,0,-Math.PI/2).face(-b,-n,sill,top,0,cream,FOYER)
  s.turn(r,0,Math.PI/2).face(n,b,sill,top,0,cream,FOYER)
  const {back,right,table}=furniture
  bench(s.turn((l+r)/2,back,Math.PI),r-l-.59,8,detail)
  bench(s.turn(right,9.738,Math.PI/2),4.96,5,detail)
  for(const z of [6.36,9.24,11.84]){
    s.box(29.922,top-.14,z,3.681,.086,.163,'#bcb9ac')
    s.box(29.922,top-.191,z,3.598,.028,.135,'#fff2d4',LIGHT)
  }
  if(!detail)return
  vehicleTools(s)
  const board=s.turn(l,0,-Math.PI/2)
  board.block(-12.402,-10.526,sill+1.145,sill+2.248,0,.068,steel,ALUMINUM)
  board.face(-12.372,-10.556,sill+1.177,sill+2.219,.076,'#e9e6dd')
  board.box(-11.465,sill+1.171,.088,1.834,.018,.053,steel)
  for(const x of [-11.79,-11.152])board.face(x,x+.008,sill+1.196,sill+2.204,.08,'#8a8a82')
  for(const x of [-12.268,-11.665,-11.053])for(let i=0;i<8;i++){
    const y=sill+2.117-i*.069
    board.face(x,x+.159+.224*Math.abs(Math.sin(i*4+x)),y,y+.01,.084,'#90928e')
  }
  s.block(l+.086,26.373,sill+.108,sill+.142,table+.033,12.49,'#8f9191',ALUMINUM)
  s.block(l+.061,26.409,sill+.78,sill+.863,table,12.531,'#aeadac',ALUMINUM)
  for(const x of [l+.133,26.307])for(const z of [table+.076,12.451])
    s.box(x,sill+.396,z,.053,.796,.053,steel)
  for(const z of [6.09,10.756,12.202]){
    s.pipe([l,top-.024,z],[r,top-.024,z],.029,steel)
    for(const x of [27.31,30.886]){
      s.pipe([x,top-.027,z],[x,sill+2.526,z],.012,shadow,5)
      s.box(x,sill+2.48,z,.157,.068,.102,'#555357')
    }
  }
  for(const x of [l+.02,r-.02]){
    s.box(x,sill+.037,(n+b)*.5,.044,.077,b-n,shadow)
    s.pipe([x,sill+2.696,n],[x,sill+2.696,b],.026,steel)
  }
}
