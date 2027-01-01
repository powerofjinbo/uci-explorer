import type {Section} from './construction'
import {pier,type Inscriptions} from './craft'
import {ALUMINUM,EXPOSED,SANDED,TILES} from './mesh'
import {approach,arcade,columns,corner,frontU,inside,land,lobbyV,mall,ring,ringFlight,ringRails,room190,
  rise,stairTop,steel,type Flight} from './rowlandPlan'

const cast='#e8ddca',clay='#a46d58',wine='#723e40',stone='#c0b19e'
const footing='#b4a18c',metal='#6b353e'

// Open concrete balustrade on the overhanging deck. The narrow stems
// widen just below the rail, leaving the line of daylight under the cap.
function parapet(s:Section,w:number,detail:boolean){
  s.block(0,w,14.229,15.409,-.279,.014,cast,SANDED)
  s.block(0,w,14.433,14.473,.013,.034,'#9c826e')
  s.block(-.025,w+.025,15.733,15.846,-.304,.062,cast,SANDED)
  const n=Math.round(w/1.621)
  for(let i=0;i<=n;i++){
    const x=i*w/n
    if(detail)pier(s.g,s.at,x,[
      [15.227,.118,-.288,.072],[15.634,.213,-.288,.072],[15.749,.379,-.291,.074]
    ],cast)
    else{
      s.face(x-.115,x+.115,15.405,15.742,.027,cast)
      s.turn(x,-.286,Math.PI).face(-.116,.116,15.405,15.742,0,cast)
    }
  }
}

// A closed tread with a thin return underneath keeps the view through
// the open steel stair. On Ring Mall the same rise function drives the
// solid, tiled steps and pedestrian height.
function flight(s:Section,f:Flight,open:boolean,detail:boolean){
  const [x,z,theta,d,w,lo,hi,count]=f
  const t=s.turn(x,z,theta),p=t.at,g=t.g,step=d/count
  for(let i=1;i<=count;i++){
    const a=(i-1)*step,b=i*step,h=rise(f,i)
    t.lid(a,b,-w,w,h,open?stone:clay,open?EXPOSED:TILES)
    g.quad(p(a,rise(f,i-1),-w),p(a,rise(f,i-1),w),p(a,h,w),p(a,h,-w),open?'#b4afa6':'#846451',SANDED)
    if(detail)t.lid(a,a+.037,-w,w,h+.003,open?'#d8d2c8':'#c3a58a',ALUMINUM)
  }
  if(open){
    g.quad(p(0,lo-.11,-w),p(d,hi-.11,-w),p(d,hi-.11,w),p(0,lo-.11,w),wine,ALUMINUM)
    g.quad(p(0,lo-.11,-w),p(0,lo-.11,w),p(0,lo,w),p(0,lo,-w),metal,ALUMINUM)
  }
  for(const side of [-1,1]){
    const q=side*w,b=side*(w+(open?.097:.274))
    const a=side<0?d:0,c=side<0?0:d
    const y=(u:number)=>lo+(hi-lo)*u/d
    const rise=open?.158:1.031
    const base=(u:number)=>open?y(u)-.253:lo-.343
    const above=(u:number)=>y(u)+rise
    g.quad(p(a,base(a),b),p(c,base(c),b),p(c,above(c),b),p(a,above(a),b),open?metal:cast)
    g.quad(p(c,base(c),q),p(a,base(a),q),p(a,above(a),q),p(c,above(c),q),open?metal:cast)
    g.quad(p(a,above(a),b),p(c,above(c),b),p(c,above(c),q),p(a,above(a),q),open?metal:cast)
    g.quad(p(a,base(a),q),p(c,base(c),q),p(c,base(c),b),p(a,base(a),b),open?metal:cast)
    g.quad(p(0,base(0),Math.min(q,b)),p(0,base(0),Math.max(q,b)),
      p(0,above(0),Math.max(q,b)),p(0,above(0),Math.min(q,b)),open?metal:cast)
  }
  const rails=open?[-w,w]:ringRails
  for(const u of rails){
    const top=open?1.105:.974
    t.pipe([0,lo+top,u],[d,hi+top,u],open?.037:.07,wine,6)
    if(open&&detail){
      t.pipe([0,lo+.285,u],[d,hi+.285,u],.023,wine,5)
      t.pipe([0,lo+.924,u*.89],[d,hi+.924,u*.89],.03,metal,6)
      // Short brackets secure the lower handrail to the balusters.
      for(let i=0;i<=3;i++){
        const a=d*i/3,h=lo+(hi-lo)*i/3
        t.pipe([a,h+.922,u],[a,h+.922,u*.89],.026,wine,5)
      }
    }
    const n=open&&detail?2*count:4
    for(let i=0;i<=n;i++){
      const pos=d*i/n,level=lo+(hi-lo)*i/n
      t.pipe([pos,level-(open?.032:.182),u],[pos,level+top,u],open?.019:.051,wine,4)
    }
  }
}

function fountainStair(s:Section,detail:boolean){
  // Continue the existing sloped lower plaza beneath the open landing.
  const a=mall.toe,b=land.east,p=s.at
  s.g.quad(p(a,approach(a),stairTop),p(a,approach(a),-12),
    p(b,approach(b),-12),p(b,approach(b),stairTop),'#d4c6ad',EXPOSED)
  for(const f of steel)flight(s,f,true,detail)
  const {u:x,v:z,half,depth,y}=corner
  s.block(x-half,x+half,y-.267,y-.038,z-depth,z+depth,metal,ALUMINUM)
  s.block(x-half,x+half,y-.038,y,z-depth,z+depth,stone,EXPOSED)
  for(const a of [x-half+.051,x+half-.051])for(const b of [z-depth+.051,z+depth-.051]){
    s.block(a-.052,a+.052,9.832,y-.181,b-.049,b+.049,metal,ALUMINUM)
    if(detail)s.block(a-.128,a+.128,approach(a)-.049,approach(a)+.038,b-.121,b+.121,wine,ALUMINUM)
  }
  for(const [t,w] of [[s.turn(x,z+depth),half],[s.turn(x-half,z,Math.PI/2),depth]] as const){
    t.box(0,y+1.109,0,2*w+.051,.058,.061,wine,ALUMINUM)
    t.box(0,y+.226,0,2*w+.023,.042,.05,wine,ALUMINUM)
    const count=detail?13:2
    for(let i=0;i<=count;i++)
      t.box(w*(2*i/count-1),y+.514,0,.027,1.158,.034,metal,ALUMINUM)
  }
}

function upperWalk(s:Section,text?:Inscriptions){
  const detail=!!text,{west:l,east:r,front:v,back:z}=land
  const [a,b,n,d]=inside
  const floor=(u:number,end:number,back:number,front:number,low=14.166)=>{
    s.block(u,end,low,arcade-.022,back,front,footing,SANDED)
    s.block(u,end,arcade-.022,arcade,back,front,'#bd8a72',TILES)
  }
  floor(l,a,n,d,12.97)
  floor(b,r,n,d)
  floor(l,-65.022,z,n,12.94)
  floor(-17.782,r,z,n)
  // Close the underside at the west end, where the paving runs out
  // past the last column and meets planted ground, not another gallery.
  floor(l,-65.022,d,-11.7,13.648)
  floor(-65.022,-34.409,lobbyV,-11.7,13.648)
  floor(mall.top,-26.462,room190,-6.29)
  floor(-12.182,corner.u+corner.half,d,stairTop)
  floor(corner.u+corner.half,r,d,v)
  // A deep cantilever below the park walk. The legs continue the rhythm
  // of the precast piers above it with one bearing per structural bay.
  for(const q of columns){
    pier(s.g,s.at,frontU,[
      [8.72,.602,q-.315,q+.315],[13.122,.602,q-.315,q+.315],
      [13.419,.867,q-.449,q+.449],[14.12,3.866,q-.71,q+.71],
    ],'#ab9786')
    s.box(-.896,14.012,q,5.118,.404,.584,footing,SANDED)
  }
  const start=corner.u+corner.half
  parapet(s.turn(start,v),r-start,detail)
  parapet(s.turn(r,v,-Math.PI/2),v-z,detail)
  parapet(s.turn(r,z,Math.PI),r+17.782,detail)
  parapet(s.turn(-65.022,z,Math.PI),-65.022-l,detail)
  parapet(s.turn(l,z,Math.PI/2),ring.left-z,detail)
  parapet(s.turn(l,ring.right,Math.PI/2),-18.14-ring.right,detail)
  text?.put(s.at(-7.208,14.849,v+.033),s.grid.angle,'ROWLAND HALL',3.157,.347,'#493d35')
  const west=s.turn(l,-21.857,Math.PI/2)
  text?.put(west.at(0,14.915,.035),west.grid.angle,'ROWLAND HALL',3.167,.347,'#493d35')
  s.block(-34.409,-26.462,14.57,15.001,-6.565,-6.282,cast,SANDED)
  s.box(-30.43,15.689,-6.389,7.966,.119,.182,maroonRail,ALUMINUM)
  const count=detail?40:6
  for(let i=0;i<=count;i++)s.box(-34.356+i*7.837/count,15.32,-6.385,.037,.714,.041,maroonRail)
}
const maroonRail='#723444'

export function rowlandCourt(s:Section,text?:Inscriptions){
  upperWalk(s,text)
  fountainStair(s,!!text)
  s.lid(ring.start-.87,ring.start,ring.left,ring.right,ring.y,clay,TILES)
  flight(s,ringFlight,false,!!text)
}
