import type {Section} from './construction'
import {ALUMINUM,EXPOSED,LIGHT,SANDED} from './mesh'
import {channelLetters} from './studentLetters'
import {
  backBays,courtBays,doorWidth,endBays,floor,groundDoors,parapet,porch,post,recU,recV,recess,second,third,
} from './rockwellPlan'
import {
  chalk,ink,joint,officeWindow,rebate,recDoor,recLetters,reveal,sconce,soffit,stencil,stucco,
} from './rockwellDetails'

const bottom=10.113,top=parapet-.071
const leaf=doorWidth/2
function sheet(s:Section,l:number,r:number,y:number,h:number,detail:boolean,c=stucco){
  if(r-l<.0001)return
  s.face(l,r,y,h,0,c,SANDED)
  if(!detail)return
  for(const sy of [14.382,18.279,22.649]){
    if(sy<y||sy>h)continue
    s.face(l,r,sy-.009,sy+.009,.003,joint)
  }
}

// Floor to lintel portals. The exterior guard has four thin horizontals
// in addition to the cap. The doors and windows belong to the inner wall.
function gallery(s:Section,u:number,y:number,h:number,w:number,detail:boolean,index:number,a:number,b:number){
  const l=u-w*.5,r=u+w*.5,z=-1.91
  rebate(s,l,r,y,h,.288)
  s.lid(a,b,z,-.288,y,'#b8ad9e',EXPOSED)
  const p=s.at
  s.g.quad(p(a,h,z),p(b,h,z),p(b,h,-.288),p(a,h,-.288),soffit,SANDED)
  const rear=s.turn(0,z)
  // A common rear wall extends beyond both reveals. Each run stops
  // midway to the adjacent bay, without a wall dividing the balcony.
  if(l-a>.003)s.turn(0,-.288,Math.PI).face(-l,-a,y,h,0,reveal,SANDED)
  if(b-r>.003)s.turn(0,-.288,Math.PI).face(-b,-r,y,h,0,reveal,SANDED)
  if(a<0)s.g.quad(p(a,y,-.288),p(a,y,z),p(a,h,z),p(a,h,-.288),reveal,SANDED)
  if(b>13.41)s.g.quad(p(b,y,z),p(b,y,-.288),p(b,h,-.288),p(b,h,z),reveal,SANDED)
  if(index%3===1){
    sheet(rear,a,b,y,h,detail,reveal)
  }else if(index%3===0){
    const centre=u-.341
    sheet(rear,a,centre-leaf,y,h,detail,reveal)
    sheet(rear,centre+leaf,b,y,h,detail,reveal)
    sheet(rear,centre-leaf,centre+leaf,y+2.211,h,false,reveal)
    recDoor(rear,centre,y,detail)
  }else{
    const mid=u-.545
    sheet(rear,a,mid-.621,y,h,detail,reveal)
    sheet(rear,mid+.621,b,y,h,detail,reveal)
    sheet(rear,mid-.621,mid+.621,y,y+.747,false,reveal)
    sheet(rear,mid-.621,mid+.621,y+2.401,h,false,reveal)
    officeWindow(rear,mid,y+.747,1.654,1.242,true,detail)
  }
  const rail='#dad8cb'
  s.box(u,y+1.042,-.116,w,.052,.052,chalk,ALUMINUM)
  for(let i=0;i<4;i++)s.box(u,y+.179+i*.211,-.116,w,.031,.031,rail,ALUMINUM)
  for(const x of [l+.063,r-.063])s.box(x,y+.527,-.116,.038,1.03,.043,rail,ALUMINUM)
  if(detail){
    s.box(u,h-.023,-1.106,.267,.046,.267,'#a09b8f',ALUMINUM)
    s.box(u,h-.052,-1.106,.233,.016,.233,'#ffeacc',LIGHT)
    sconce(s,u,y-.199)
  }
}

function upperCourt(front:Section,detail:boolean){
  for(const [i,deck] of [second,third].entries()){
    const base=i?(third-.494):15.454,end=i?top:third-.494
    const h=deck+(i?2.981:2.967)
    const xs=i?[...courtBays,12.275]:courtBays
    sheet(front,-recU,recU,base,deck,detail)
    sheet(front,-recU,recU,h,end,detail)
    let last=-recU
    for(const [j,x] of xs.entries()){
      const w=j===0?1.728:1.899
      sheet(front,last,x-w/2,deck,h,detail)
      gallery(front,x,deck,h,w,detail,(i?[1,2,0,2]:[0,1,0])[j],j?(x+xs[j-1])/2:-.885,
        j+1===xs.length?14.18:(x+xs[j+1])/2)
      last=x+w/2
    }
    sheet(front,last,recU,deck,h,detail)
  }
  if(!detail)return
  for(const x of [-10.663,-5.406,-.781,2.51,5.73,9.917,14.296])
    front.face(x-.009,x+.009,15.461,top,.005,'#aa9f8e')
  recLetters(front,9.835,20.198,1.01)
  channelLetters(front.turn(14.987),'311',.372,22.388,.173,.008,...stencil,.022,0,false,19)
}

function vestibule(s:Section,front:Section,detail:boolean){
  const [a,b]=porch,h=15.454
  sheet(front,-recU,a,bottom,h,detail)
  sheet(front,b,recU,bottom,h,detail)
  const p=s.at,t=s.turn(0,recess)
  s.g.quad(p(a,bottom,recV),p(a,bottom,recess),p(a,h,recess),p(a,h,recV),reveal,SANDED)
  s.g.quad(p(b,bottom,recess),p(b,bottom,recV),p(b,h,recV),p(b,h,recess),reveal,SANDED)
  s.g.quad(p(a,h,recess),p(b,h,recess),p(b,h,recV),p(a,h,recV),soffit,SANDED)
  s.block(post[0],post[1],bottom,h,4.601,recV,stucco,SANDED)
  let last:number=a
  for(const x of groundDoors){
    sheet(t,last,x-leaf,bottom,h,detail,reveal)
    sheet(t,x-leaf,x+leaf,bottom,floor,false,reveal)
    sheet(t,x-leaf,x+leaf,floor+2.211,h,false,reveal)
    recDoor(t,x,floor,detail)
    last=x+leaf
    if(detail){
      s.box(x,h-.033,4.534,.219,.066,.224,'#8c8477',ALUMINUM)
      s.box(x,h-.072,4.534,.183,.016,.181,'#fff2cd',LIGHT)
    }
  }
  sheet(t,last,b,bottom,h,detail,reveal)
  if(detail){
    // A low drinking fountain and a second fixture above the recess.
    for(const [x,z] of [[1.823,.834],[2.46,1.018]]){
      t.box(x,floor+z-.231,.251,.523,.382,.477,'#85827a',ALUMINUM)
      t.box(x,floor+z-.02,.247,.541,.057,.513,'#c7c7ba',ALUMINUM)
      t.box(x+.202,floor+z+.057,.254,.051,.126,.076,'#79766f',ALUMINUM)
    }
    t.box(4.211,floor+1.402,.026,.472,.69,.052,ink,ALUMINUM)
    t.face(4.05,4.372,floor+1.152,floor+1.646,.055,'#c6b997')
  }
}

function offices(t:Section,half:number,bays:number[],detail:boolean,exit?:number){
  const ls=[floor,second,third]
  for(const [i,deck] of ls.entries()){
    const y=i===0?bottom:deck-.123,h=i===2?top:ls[i+1]-.123
    let x=-half
    const start=deck+.674,head=deck+3.232
    const gaps=bays.map(u=>({u,w:1.883,isDoor:false}))
    if(i&&exit!==undefined)gaps.push({u:exit,w:1.672,isDoor:true})
    gaps.sort((a,b)=>a.u-b.u)
    for(const [j,{u,w,isDoor}] of gaps.entries()){
      const l=u-w*.5,r=u+w*.5
      sheet(t,x,l,y,h,detail)
      if(detail&&l-x>.59){
        const mid=(x+l)*.5
        t.face(mid-.01,mid+.01,y,h,.004,'#aa9f90')
      }
      if(isDoor){
        sheet(t,l,r,y,deck,detail)
        sheet(t,l,r,deck+2.919,h,detail)
        rebate(t,l,r,deck,deck+2.919,.886)
        const inside=t.turn(0,-.886)
        sheet(inside,l,u-leaf,deck,deck+2.919,false,reveal)
        sheet(inside,u+leaf,r,deck,deck+2.919,false,reveal)
        sheet(inside,u-leaf,u+leaf,deck+2.211,deck+2.919,false,reveal)
        recDoor(inside,u,deck,detail)
      }else{
        sheet(t,l,r,y,start,detail)
        sheet(t,l,r,head,h,detail)
        officeWindow(t,u,start,head-start,w,j%3!==0,detail)
      }
      x=r
    }
    sheet(t,x,half,y,h,detail)
  }
}

export function rockwellFacade(s:Section,detail:boolean){
  const front=s.turn(0,recV)
  upperCourt(front,detail)
  vestibule(s,front,detail)
  offices(s.turn(0,-recV,Math.PI),recU,backBays.map(u=>-u),detail)
  for(const k of [-1,1]){
    const end=s.turn(k*recU,0,-k*Math.PI/2)
    offices(end,recV,endBays.map(v=>-k*v),detail,k>0?-4.602:undefined)
    if(detail)recLetters(end,k*3.923,k>0?20.201:24.971,.937)
  }
}
