import type {Section} from './construction'
import {ALUMINUM,CONCRETE,FORMED,GLASS,LIGHT,RAIL_GLASS,SANDSTONE,TERRAZZO,WOOD} from './mesh'
import {hallSteps} from './isebSite'
import {annexFace,entry,levels,slab,north,links,steel,zinc,dark,cement,stone,light,glass} from './isebPlan'
import {incline} from './isebFlights'
import {pane} from './isebPanes'

const half=Math.PI/2
const upper=levels[1],rail='#b4b7b4'
const {low,high,side,returnRun,door,service,cantilever,vestibule,doorLeft,doorRight}=entry

// The four wide bottom treads wrap around the landing. The final
// concrete run is carried only at its two ends, above the service walk.
function stair(s:Section,f?:Section){
  const [step,long]=hallSteps
  const [a,b,y,h,n]=step,run=(b-a)/n
  const [start,end,,,count]=long
  const finish='#c2bcb0'
  for(let i=0;i<n;i++){
    const x=a+run*i,t=y+(h-y)*(i+1)/n,v=side+(n-i-1)*returnRun
    s.block(x,x+run,y-.218,t,low,v,finish,CONCRETE)
    if(i<n-1)s.block(x+run,start,y-.218,t,v-returnRun,v,finish,CONCRETE)
    if(!f)continue
    s.block(x+.039,x+.061,t,t+.005,low,v,'#746e66')
    if(i<n-1)s.block(x+.061,start,t,t+.005,v-.061,v-.039,'#746e66')
  }
  s.block(b,start,y-.218,h,low,side,finish,CONCRETE)
  incline(s,start,end,h,upper,low,high,.291,cement,f?count:0)
  s.block(start,-.683,y-.127,h-.083,-15.135,-14.621,cement,FORMED)
  s.block(start,-.65,h-.084,h-.034,-15.151,-14.608,stone,SANDSTONE)
  if(!f)return
  for(let i=0;i<count;i++){
    const x=start+(end-start)*i/count,t=h+(upper-h)*(i+1)/count
    s.block(x+.039,x+.059,t,t+.004,low+.137,high-.137,'#78716b')
  }
  const length=end-start
  const slope=(x:number)=>h+(upper-h)*(x-start)/length
  for(const sign of [-1,1]){
    const v=sign<0?low+.063:high-.063
    // Continuous cast kerb carrying individual sloping laminated lights.
    incline(s,start,end,h+.219,upper+.219,v-.061,v+.061,.257,cement)
    const p=(u:number,dy:number)=>f.at(u,slope(u)+dy,v)
    for(let k=0;k<5;k++){
      const x=start+length*k/5+.009,z=start+length*(k+1)/5-.009
      const a=p(x,.204),b=p(z,.204),c=p(z,1.142),d=p(x,1.142)
      f.g.quad(a,b,c,d,'#88afad',RAIL_GLASS)
      f.g.quad(d,c,b,a,'#88afad',RAIL_GLASS)
    }
    for(const [dy,dv,r] of [[1.155,0,.025],[.973,-sign*.108,.023],[.217,0,.037]]){
      s.pipe([start,h+dy,v+dv],[end,upper+dy,v+dv],r,zinc,7)
    }
    for(let k=0;k<=5;k++){
      const x=start+length*k/5
      s.box(x,slope(x)+.928,v-.054*sign,.019,.037,.124,rail,ALUMINUM)
    }
    const fence=v-.108*sign
    const join=start-.384
    s.pipe([join,h+.973,fence],[start,h+.973,fence],.024,rail,7)
    s.post(join,h-.061,fence,.028,1.034,steel,7)
    s.pipe([end,upper+.973,fence],[end+.381,upper+.973,fence],.024,rail,7)
    s.post(end+.381,upper,fence,.026,.973,rail,7)
    s.box(start,h+.655,v,.039,1.015,.041,steel)
    s.box(end,upper+.595,v,.052,1.183,.047,steel)
    const foot=sign<0?low+.161:side+.061
    const turn=sign>0?foot+3*returnRun:foot
    s.pipe([a,y+1.046,turn],[b,h+.977,foot],.026,rail,7)
    s.pipe([a-.359,y+1.046,turn],[a,y+1.046,turn],.026,rail,7)
    s.post(a-.359,y,turn,.027,1.046,steel,7)
    s.pipe([b,h+.977,foot],[b+.356,h+.977,foot],.026,rail,7)
    s.post(b+.356,h-.033,foot,.026,1.01,steel,7)
    if(sign>0){
      s.pipe([b+.356,h+.977,foot],[b+.356,y+1.046,turn+.293],.027,rail,7)
      s.post(b+.356,y,turn+.293,.026,1.046,steel,7)
    }
  }
}

// Each leaf has its own hinge, glazing, frame, kick plate and panic bar.
// The two outer leaves open into a second, closed pair in the vestibule.
function leaf(a:Section,f:Section|undefined,width:number,base:number){
  const cap=base+2.556
  pane(a,f,.055,width-.055,base+.189,cap-.083,-.009,glass,GLASS)
  for(const u of [.036,width-.036])a.box(u,base+1.278,0,.072,2.556,.094,zinc,ALUMINUM)
  a.box(width/2,base+.094,0,width,.188,.088,steel,ALUMINUM)
  a.box(width/2,cap-.049,0,width,.098,.094,zinc,ALUMINUM)
  if(!f)return
  a.box(width/2,base+1.031,-.073,width-.087,.061,.054,steel,ALUMINUM)
  for(const y of [.873,1.479])a.box(width-.144,base+y,.072,.038,.031,.141,steel,ALUMINUM)
  a.post(width-.144,base+.788,.134,.022,.791,zinc,8)
}

function entryDoors(s:Section,f?:Section){
  const span=north-high
  const face=(a:Section,x:number)=>a.turn(x,high,half)
  const left=doorLeft-high,right=doorRight-high
  const jambs=[0,left/2,left,right,span]
  const width=(right-left)/2
  for(const x of [door,vestibule]){
    const a=face(s,x),clear=f&&face(f,x)
    for(const [i,u] of jambs.entries()){
      a.box(u,16.297,-.028,.063,3.884,.149,dark,ALUMINUM)
      if(i===0)continue
      const b=jambs[i-1]
      if(i!==3)pane(a,clear,b,u,slab,17.401,-.053,glass,GLASS)
      pane(a,clear,b,u,17.401,18.212,-.053,glass,GLASS)
    }
    pane(a,clear,left,right,slab+2.645,17.401,-.053,glass,GLASS,2)
    for(const y of [slab+.037,17.402,18.178]){
      if(y<15){
        a.box(left/2,y,0,left,.079,.109,steel,ALUMINUM)
        a.box((right+span)*.5,y,0,span-right,.079,.109,steel,ALUMINUM)
      }else a.box(span/2,y,0,span,.075,.112,dark,ALUMINUM)
    }
    a.box((left+right)/2,slab+2.608,.014,right-left+.094,.105,.132,zinc,ALUMINUM)
    for(const u of [left,right])a.box(u,slab+1.303,.043,.087,2.604,.098,zinc,ALUMINUM)
    for(const [u,sign] of [[left,1],[right,-1]]){
      const angle=x===door?1.292:0
      const t=sign>0?-angle:angle-Math.PI
      leaf(a.turn(u,.039,t),clear?.turn(u,.039,t),width,slab)
    }
    if(!f)continue
    a.box(left-.204,slab+1.336,.046,.229,.456,.038,'#20548a')
    for(let i=0;i<3;i++)for(let k=0;k<3;k++)a.box(left-.264+k*.061,slab+1.39-i*.066,.068,.038,.038,.017,'#f9f8e7')
  }
  s.block(door-.051,vestibule+.109,slab-.241,slab,high,north,'#c1bdad',TERRAZZO)
  s.block(service,door,slab-.319,upper-.249,annexFace,high,stone,SANDSTONE)
  s.block(door,vestibule,slab,upper-.225,high-.156,high,stone,SANDSTONE)
  if(!f)return
  // Shallow recess with a lit ceiling and a dark display visible from outside.
  s.block(door,vestibule+.118,18.227,18.343,high,north,'#e3e1d5')
  for(const u of [9.943,11.243])s.box(u,18.189,-12.206,.092,.057,4.217,light,LIGHT)
  s.box(10.746,15.885,high+.042,1.451,.831,.065,dark)
  s.box(10.746,15.905,high+.082,1.372,.724,.027,'#293f47')
  s.box(10.767,15.074,high+.236,1.882,.063,.457,'#ba966e',WOOD)
}

function serviceDoors(s:Section,f?:Section){
  const a=s.turn(4.988,annexFace)
  a.block(-1.016,1.016,slab,slab+2.491,.021,.147,dark)
  for(const sign of [-1,1]){
    a.box(.466*sign,slab+1.173,.147,.922,2.345,.044,'#665f5b',ALUMINUM)
    if(!f)continue
    a.box(.36*sign,slab+1.287,.178,.085,.691,.018,'#b9c9c7',GLASS)
    a.post(.086*sign,slab+1.014,.229,.017,.313,zinc,6)
    for(const y of [1.043,1.294])a.box(.085*sign,slab+y,.197,.027,.026,.089,zinc)
    a.box(.734*sign,slab+2.284,.187,.273,.094,.063,dark,ALUMINUM)
  }
  if(f)a.box(-1.352,slab+1.271,.044,.127,.174,.052,dark)
}

export function entryGallery(s:Section,f?:Section){
  stair(s,f)
  serviceDoors(s,f)
  entryDoors(s,f)
  // The soffit projects further past the glazed foyer than the stair.
  const end=hallSteps[1][1],back=links[1]+.11
  s.block(end,back,upper-.38,upper,annexFace,high,cement,FORMED)
  s.block(cantilever,back,upper-.38,upper,high,north,cement,FORMED)
  const a=s.turn(cantilever,high,half),clear=f?.turn(cantilever,high,half)
  const span=north-high
  a.box(span/2,upper-.196,0,span,.379,.108,'#bab8af',ALUMINUM)
  a.box(span/2,upper+.064,-.062,span,.136,.11,steel,ALUMINUM)
  a.box(span/2,upper+1.127,-.062,span,.043,.054,zinc,ALUMINUM)
  for(let k=0;k<4;k++){
    pane(a,clear,k*span/4+.01,(k+1)*span/4-.01,upper+.127,upper+1.115,-.062,'#94b1b1',RAIL_GLASS)
  }
  if(!f)return
  for(const u of [4.153,6.844,8.733])for(const v of [-10.482,-12.519,-14.173]){
    s.post(u,upper-.423,v,.102,.058,dark,9)
    s.post(u,upper-.434,v,.084,.026,light,9,.084,LIGHT)
  }
  // Low relief block joints on the service return behind the open soffit.
  const w=service-3.314
  for(let i=0;i<18;i++)s.box(3.314+w/2,slab+.042+.206*i,annexFace+.008,w,.01,.016,'#9a846c')
  s.box(3.268,16.378,-21.556,.475,3.968,.502,cement,FORMED)
}
