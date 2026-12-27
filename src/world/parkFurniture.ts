import {Batch, WOOD, BRONZE, AGGREGATE, local, shade} from './mesh'
import {placement} from './craft'
import {parkBaskets,parkSeats} from './parkSurvey'
import {bins} from './fixtures'
import type {Campus} from './campus'
import type {Seat} from './streets'

// The backed seats are set level on independent feet. On the hill behind
// the lawn the two plinths can be several centimetres apart in elevation.
export function parkFurniture(world:Campus,g:Batch,seats:Seat[]){
  for(const [x,z,yaw] of parkBaskets)bins(g,[x,world.ground(x,z),z],yaw)
  for(const [x,z,yaw,w,kind] of parkSeats){
    const f=local(x,z,yaw),long=kind===1,stone=kind===2
    const spread=w*(long?.385:.34)
    const height=(s:number)=>world.ground(...f(s,0))
    const y=Math.max(height(0),.5*(height(-spread)+height(spread)))
    const box=g.frame(x,y,z,yaw),p=placement(x,y,z,yaw)
    seats.push({x,z,yaw,y})
    const dark=long?'#57564e':'#2d302c'
    const uprights=long?[-spread,0,spread]:[-spread,spread]
    for(const u of uprights){
      const floor=height(u)-y
      if(stone){
        box(u,(floor+.303)*.5,0,.203,.487-floor,.371,'#998f80',AGGREGATE)
        continue
      }
      box(u,(floor+.324)*.5,-.024,.088,.411-floor,.143,dark)
      box(u,floor-.032,0,.192,.104,.367,dark)
      box(u,.368,.015,.078,.065,.492,dark)
      g.rod(p(u,.341,.216),p(u,long?.804:.966,long?.322:.362),.036,dark,7)
      g.rod(p(u,.212,.031),p(u,.359,-.186),.028,dark,6)
      for(const v of [-.133,.132]){
        const [a,b,c]=p(u,floor+.017,v)
        g.cylinder(a,b,c,.019,.019,'#88837b',6)
      }
    }
    if(stone){
      box(0,.405,0,w,.137,.548,'#c4b196',AGGREGATE)
      box(0,.474,0,w-.023,.009,.526,'#d3bfa7',AGGREGATE)
      continue
    }
    // A narrow bevel on each board picks up the rim of the sun. The
    // inclined back boards meet the posts, and have a darker end grain.
    const colors=long?['#a79b82','#aba08a','#b1a18b','#afa18f','#b5a58e']:['#c19a70','#cba87d','#c4a27e','#c59865','#cca37c','#c39d72']
    const slat=(h:number,v:number,a:number,span:number,d:number,i:number)=>{
      const c=Math.cos(a),s=Math.sin(a),l=span*.5,t=d*.5
      const face=colors[(i+Math.round(32*w))%colors.length]
      const section=[[-l,-t],[-l,t-.005],[-l+.006,t],[l-.006,t],[l,t-.005],[l,-t]]
      const point=(u:number,k:number)=>{
        const [dv,dh]=section[k%section.length]
        return p(u,h+dv*s+dh*c,v+dv*c-dh*s)
      }
      const u=w*.5
      for(let j=0;j<6;j++){
        g.quad(point(-u,j),point(-u,j+1),point(u,j+1),point(u,j),shade(face,[.777,1.158,1,.944,.718,.561][j]),WOOD,w*.465,.31)
      }
      for(let j=1;j<5;j++){
        g.tri(point(u,0),point(u,j),point(u,j+1),shade(face,.773),WOOD)
        g.tri(point(-u,0),point(-u,j+1),point(-u,j),shade(face,.773),WOOD)
      }
    }
    for(let i=0;i<6;i++)slat(.423+.0012*(2.9-i)**2,-.224+i*.081,-.034,.071,.047,i)
    const n=long?5:7
    for(let i=0;i<n;i++){
      const h=.496+.073*i,v=.208+.016*i
      slat(h,v,1.357,.065,.044,n-i)
      for(const u of uprights){
        g.rod(p(u,h,v-.019),p(u,h+.002,v-.025),.0075,'#5f5a50',5)
      }
    }
    if(long)continue
    const wide=x>0&&z<10
    const w0=wide?.328:.177
    const h=.717,v=.2205
    box(0,h,v,w0,.109,.033,'#3d3226',BRONZE)
    box(0,h,v-.018,w0-.013,.096,.006,'#514331',BRONZE)
    for(let j=-1;j<=1;j++)box(0,h+j*.021,v-.022,w0*(j===1?.578:.708),.005,.002,'#c4a874')
    for(const side of [-1,1])box(side*(w0*.5-.014),h,v-.022,.008,.008,.004,'#af9164')
  }
}

