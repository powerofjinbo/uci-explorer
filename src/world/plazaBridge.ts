import type {Section} from './construction'
import {ALUMINUM,LIGHT} from './mesh'
import {graphite,joint,metal,sill,turn,white,whiteSteel,floors,halfWidth,northB,
  putty,soffit,signs,moduleWidth as bay} from './plazaPlan'
import {railing} from './plazaRails'

const a=joint-.032,b=northB-halfWidth+.017
const north=11.602,edge=(u:number)=>17.098-.13*u
const angle=Math.atan(-.13)
const end=(b-a)/Math.cos(angle)
const crown=26.716

function slab(s:Section,top:number,detail:boolean){
  const {at,g}=s
  const h=top-.714
  // A single tapered deck. Its north edge follows the building
  // grid while the south rail inclines towards the stair landing.
  g.quad(at(a,top,north),at(a,top,edge(a)),at(b,top,edge(b)),at(b,top,north),soffit)
  g.quad(at(a,h,edge(a)),at(a,h,north),at(b,h,north),at(b,h,edge(b)),putty)
  for(const [t,length] of [[s.turn(b,north,Math.PI),b-a],[s.turn(a,edge(a),angle),end]] as const){
    t.block(0,length,h,top+.069,-.159,.012,sill,ALUMINUM)
    railing(t,.01,length-.024,top+.024,top+.024,-.063,detail)
    if(detail){
      t.box(length/2,h+.481,.019,length,.015,.017,metal)
      t.box(length/2,top+.034,.02,length,.087,.067,white,ALUMINUM)
      t.box(length/2,h-.009,-.103,length,.034,.234,whiteSteel,ALUMINUM)
      for(let i=1;i<10;i++){
        const x=i*length/10
        t.box(x,(h+top)/2,.018,.012,.713,.013,'#a3998c')
      }
    }
  }
  if(!detail)return
  for(let i=0;i<11;i++){
    const u=a+(b-a)*i/10,v=edge(u)
    s.box(u,h-.012,(north+v)/2,.029,.026,v-north-.19,graphite)
    if(i%2===0||i>=10)continue
    for(const sign of signs){
      const z=(north+v)/2+sign*.268*(v-north)
      s.post(u,h-.064,z,.152,.072,metal,10)
      s.post(u,h-.071,z,.112,.026,'#fff4d1',10,.112,LIGHT)
    }
  }
}

export function plazaBridge(s:Section,detail:boolean){
  const y=floors[1]+.039
  for(const h of [y,floors[2]+.028,floors[3]-.041])slab(s,h,detail)
  const mid=(a+b)/2
  s.box(mid,crown-.146,north+.108,b-a,.292,.213,sill,ALUMINUM)
  s.turn(a,edge(a),angle).box(end/2,crown-.137,-.109,end,.274,.217,sill,ALUMINUM)
  // Five paired cross members shade parts of the top floor.
  for(let i=0;i<5;i++){
    const x=9.231+bay*i
    for(const d of signs){
      const u=x+d*.281,z=edge(u)
      s.box(u,crown-.12,(north+z)/2,.223,.241,z-north-.21,sill,ALUMINUM)
      for(const v of [north+.178,z-.188]){
        s.box(u,(y+crown)/2,v,.194,crown-y-.279,.209,whiteSteel,ALUMINUM)
        if(detail)for(const h of [y,20.18,24.198]){
          s.box(u,h+.092,v,.222,.172,.23,sill,ALUMINUM)
          s.box(u,h+.183,v,.225,.018,.224,metal)
        }
      }
    }
  }
  // The upper deck turns along the east side of A. The masonry
  // extends one storey higher only on the northern half.
  const terrace=s.turn(0,13.044,-turn)
  const lane=24.194
  for(const z of [6.856,8.202]){
    terrace.box(0,crown-.108,z,9.139,.217,.153,whiteSteel,ALUMINUM)
    for(const u of [-4.379,-1.826,1.14,4.36]){
      terrace.box(u,(lane+crown)/2,z,.133,crown-lane,.143,sill,ALUMINUM)
      terrace.box(u,crown-.122,7.47,.181,.24,1.632,sill,ALUMINUM)
    }
  }
  railing(terrace,-4.481,-2.993,lane,lane,8.293,detail)
  railing(terrace,1.418,4.49,lane,lane,8.293,detail)
  const f=s.turn(a,.5*(north+edge(a)),-turn)
  for(const h of [y,20.18]){
    f.box(0,h+1.223,.126,2.45,2.451,.276,whiteSteel,ALUMINUM)
    if(detail){
      f.ribbon(-1.087,1.087,h+.061,h+2.363,.293,2,'#293b47',sill,.062,h+1.964)
      for(const d of signs)f.box(d*.187,h+1.13,.419,.057,.528,.059,putty,ALUMINUM)
    }
  }
}
