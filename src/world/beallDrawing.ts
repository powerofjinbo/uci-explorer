import type {Section} from './construction'
import type {Seat} from './streets'
import {ALUMINUM,EXPOSED,GRANITE,LIGHT,POLISHED,WET_STONE} from './mesh'
import {plan,type XY} from './surveySites'
import {bearing} from './campus'
import {graniteSeats,lawnSeats,table} from './beallFittings'
import {plaza} from './beallGrade'

function water(s:Section){
  const {a,b,c,d,h}=table
  // A thin wet surface overhanging a recessed plinth, set in a bed of
  // river gravel. Keep the edges dark enough to read in deep tree shade.
  const w=.241
  s.block(a-w,b+w,-1.275,-1.08,c-w,d+w,'#7e7668',EXPOSED)
  s.block(a+.089,b-.089,-1.086,h-.081,c+.088,d-.088,'#121312',GRANITE)
  s.block(a,b,h-.096,h-.009,c,d,'#121820',WET_STONE)
  s.lid(a,b,c,d,h,'#1d2d35',WET_STONE)
  for(const u of [a,b])s.box(u,h-.008,(c+d)/2,.012,.016,d-c,'#334448',WET_STONE)
  for(const v of [c,d])s.box((a+b)/2,h-.008,v,b-a,.016,.012,'#344851',WET_STONE)
  // A meandering line breaks the reflection on the table. Follow two
  // smooth bends with a pair of fine dark and light lips.
  const stream:XY[]=[
    [0,-1.94],[.25,-1.57],[.404,-1.216],[.274,-.891],[-.519,-.389],[-.603,-.13],
    [-.43,.041],[.356,.134],[.545,.267],[.514,.497],[.232,.829],[-.156,1.208],[-.406,1.95],
  ]
  const x=(a+b)/2,z=(c+d)/2
  const point=(i:number,f:number,k:number)=>{
    const a=stream[Math.max(0,i-1)][k],b=stream[i][k],c=stream[i+1][k],d=stream[Math.min(i+2,stream.length-1)][k]
    return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*b-a-3*c+d)))
  }
  for(let i=0;i<stream.length-1;i++)for(let j=0;j<5;j++){
    const l=j/5,r=(j+1)/5
    const p=(t:number,k:number)=>s.at(x+point(i,t,0)+k,h+.003,z+point(i,t,1))
    s.g.quad(p(l,-.018),p(r,-.018),p(r,.014),p(l,.014),'#08141a',WET_STONE)
    s.g.quad(p(l,.014),p(r,.014),p(r,.022),p(l,.022),'#607079',WET_STONE)
  }
  // Small stones break up the wet perimeter, leaving a clear dark gap
  // below the slab. The deterministic sequence keeps them fixed on load.
  for(let j=0;j<134;j++){
    const coin=(j*.618033989)%1,spread=(.724+j*.75487766)%1
    const f=coin*12.6,r=.022+.019*spread
    const u=f<8.4?(f<4.2?a-.025-.173*spread:b+.025+.173*spread):a-.139+(f-8.4)%2.1
    const v=f<8.4?c-.15+f%4.2:f<10.5?c-.029-.17*spread:d+.029+.17*spread
    const y=-1.082
    const p=s.at(u-r,y,v),q=s.at(u+r,y,v),t=s.at(u,y+r*.8,v)
    const tint=['#b4a48b','#625748','#635c52','#a49d86','#877c6a'][j%5]
    s.g.tri(p,s.at(u,y,v+r),t,tint)
    s.g.tri(t,s.at(u,y,v+r),q,tint)
    s.g.tri(q,s.at(u,y,v-r),t,tint)
    s.g.tri(s.at(u,y,v-r),p,t,tint)
  }
}

function groundLights(s:Section){
  const colors=['#b58677','#e8c4a0','#c0cf90','#bd8474']
  for(const [i,u] of [-54.54,-50.23,-45.6,-40.47].entries())for(const [j,v] of [5.626,12.41].entries()){
    for(let k=0;k<4;k++){
      const t=1.571*k+.4*i+.29*j
      const x=u+.829*Math.sin(t),z=v+.808*Math.cos(t),y=plaza.level(x,z)!
      s.post(x,y-.031,z,.085,.045,'#706b65',7,.085,ALUMINUM)
      const p=(i:number)=>s.at(x+.063*Math.sin(1.0472*i),y+.017,z+.063*Math.cos(1.0472*i))
      for(let n=0;n<6;n++)s.g.tri(p(n),p(n+1),s.at(x,y+.017,z),colors[(k+i+j)%4],LIGHT)
    }
  }
}

export function drawingRoom(s:Section,seats:Seat[]){
  water(s)
  groundLights(s)
  function seat(u:number,v:number,y:number,du:number,dv:number){
    const [x,z]=plan(s.grid,u,v),[a,b]=plan(s.grid,u+du,v+dv)
    seats.push({x,z,y:y-.486,yaw:bearing({x,z},{x:a,z:b})})
  }
  for(const [i,[u,a,b]] of graniteSeats.entries()){
    const m=(a+b)/2,h=plaza.level(u,m)!+.457
    s.block(u-.199,u+.199,h-.589,h-.057,a+.079,b-.079,'#171a1c',GRANITE)
    s.block(u-.219,u+.219,h-.092,h,a,b,'#22272e',POLISHED)
    s.lid(u-.213,u+.213,a+.006,b-.006,h+.003,'#2e353b',GRANITE)
    seat(u,m,h,i<2?1:-1,0)
  }
  for(const u of lawnSeats){
    const v=21.71,h=plaza.level(u,v)!+.456
    s.block(u-.519,u+.519,h-.561,h-.136,v-.177,v+.177,'#89877d',EXPOSED)
    s.block(u-.634,u+.634,h-.148,h,v-.232,v+.232,'#c0baad',EXPOSED)
    seat(u,v,h,0,1)
  }
}
