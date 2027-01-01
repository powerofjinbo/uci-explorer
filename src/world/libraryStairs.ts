import { Section } from './construction'
import { axis } from './surveySites'
import { balcony, gateway, approachGrade } from './terraces'
import { entryRail, langsonEntries, type libraryEntries, langsonSlope, slopeFaces } from './libraryPlan'
import { Batch, TILES, PRECAST, SANDED, EXPOSED, LIGHT, type XYZ, type Tint } from './mesh'

const stone='#e8e1d6',clay='#bc806b',bronze='#674f43'
export function plazaFrame(g:Batch){
  return new Section(g,axis(gateway.x,gateway.z,Math.atan2(gateway.s,gateway.c)))
}

// A swept rectangular section, with the long sides parallel to local v.
export function tilt(s:Section,x:number,w:number,z:number,v:number,h:number,k:number,t:number,c:Tint){
  const a=x-w*.5,b=x+w*.5
  const ring=(d:number,y:number)=>[s.at(a,y-t,d),s.at(a,y,d),s.at(b,y,d),s.at(b,y-t,d)]
  const l=ring(z,h),r=ring(v,k)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    s.g.quad(l[i],r[i],r[j],l[j],c)
  }
  s.g.quad(l[0],l[1],l[2],l[3],c)
  s.g.quad(r[0],r[3],r[2],r[1],c)
}

// The paired flights sit in breaks in the openwork parapet. The stairs
// use the same pitch and number of risers as the campus walking grade.
export function libraryStairs(p:Section,e:(typeof libraryEntries)[number],near:boolean) {
  const s=p.turn(e.u,0,e.sign>0?0:Math.PI)
  const [a,b,y,h,n,half]=approachGrade(e),run=(b-a)/n,rise=(h-y)/n
  const end=e.landing,step=half+.012
  // A sloping reinforced slab clears the service walk below Langson.
  if(e.sign>0)tilt(s,0,2*step,a,b,y-.122,h-.122,.271,stone)
  for(let i=0;i<n;i++){
    const z=a+run*i,k=y+(i+1)*rise
    s.block(-step,step,e.sign>0?k-.371:y-1.36,k-.037,z,z+run,stone)
    s.block(-step,step,k-.037,k,z-.022,z+run,e.sign>0?clay:'#c69276',TILES)
    if(near){
      s.lid(-half+.013,half-.013,z+.008,z+.05,k+.002,'#514038')
      s.lid(-half+.013,half-.013,z+.071,z+.087,k+.002,'#805a48')
      s.turn(0,z,Math.PI).face(-step,step,k-rise,k-.037,.002,e.sign>0?'#a36a53':'#ba816b',TILES)
    }
  }
  s.block(-step,step,e.sign>0?h-.428:y-1.35,h-.03,b,end,stone)
  s.block(-step,step,h-.031,h-.001,b,end,clay,TILES)
  for(const side of [-1,1]){
    const x=side*(half+.106)
    tilt(s,x,.232,a-.22,b-.255,y+.561,h+.567,e.sign>0?1.09:2.47,stone)
    tilt(s,x-.023*side,.298,a-.222,b-.255,y+.59,h+.596,.092,'#e8e3d8')
    tilt(s,x,.307,a-.18,b-.255,y+1.07,h+1.077,.142,'#f0ede2')
    if(e.sign>0){
      for(let i=0;i<=3;i++){
        const f=i/3
        s.box(x,y+.766+(h-y)*f,a-.087+f*(b-.34-a),.188,.445,.163,stone)
      }
    }else{
      // The study centre has closed cheeks and two inset step lights
      // on each side, visible in the wet-weather view of the entrance.
      tilt(s,x,.213,a-.171,b-.256,y+.961,h+.968,.436,stone)
      if(near)for(const f of [.298,.835]){
        const height=y+.321+(h-y)*f,z=a+(b-a)*f
        s.box(x-.117*side,height,z,.031,.182,.176,'#71665a')
        s.box(x-.136*side,height,z,.015,.118,.136,'#ffe6c7',LIGHT)
      }
    }
    s.block(x-.109,x+.109,e.sign>0?h-.56:y-1.17,h+.58,b-.255,end,stone)
    s.block(x-.148,x+.148,h+.934,h+1.077,b-.255,end,stone)
    if(e.sign<0)s.block(x-.107,x+.107,h+.56,h+.96,b-.255,end,stone)
    else s.box(x,h+.752,b+.057,.188,.386,.163,stone)
    if(near){
      // Both the wall rail and the free-standing rail return into their
      // supports. Each foot sits on an actual tread, not the grade line.
      const rail=side*entryRail(e),wall=side*(half-.107)
      const toe=a-.133,head=b-.21,level=(z:number)=>y+(h-y)*Math.min(1,(z-toe)/(head-toe))
      tilt(s,rail,.059,toe,head,y+.965,h+.965,.078,bronze)
      s.box(rail,h+.926,b-.058,.059,.078,.304,bronze)
      tilt(s,wall,.052,toe,head,y+.897,h+.897,.069,bronze)
      s.box(wall,h+.863,b-.059,.052,.069,.302,bronze)
      for(let i=0;i<4;i++){
        const step=Math.round((n-1)*i/3),z=a+(step+.34)*run
        const foot=y+(step+1)*rise,r=level(z)
        s.block(rail-.025,rail+.025,foot-.006,r+.908,z-.026,z+.026,bronze)
        s.box(rail,foot+.013,z,.105,.026,.107,'#867464')
        const mount=side*(half+.058)
        s.box((mount+wall)/2,r+.839,z,.198,.038,.036,bronze)
        if(e.sign>0)s.box(mount,r+.931,z,.036,.202,.038,bronze)
      }
      for(const z of [toe+.017,b+.073]){
        const k=level(z)
        s.box(rail,k+.851,z,.056,.182,.049,bronze)
        s.box((wall+x)/2,k+.862,z,.242,.053,.038,bronze)
        if(e.sign>0)s.box(x,k+.935,z,.038,.173,.041,bronze)
      }
      if(e.sign>0)s.box(x,y+.266,a-.228,.164,.121,.017,'#6c5f4e')
    }
  }
}

export function langsonAccess(g:Batch,near:boolean){
  const p=plazaFrame(g)
  for(const e of langsonEntries)libraryStairs(p,e,near)
  p.block(188.19,208.39,5.29,balcony-.036,66.46,68.08,stone,PRECAST)
  p.block(188.19,208.39,balcony-.037,balcony-.001,66.467,68.08,clay,TILES)
  p.block(188.057,188.208,4.7,6.94,66.47,68.114,stone)
  p.block(188.057,195.97,5.32,6.97,68.052,68.235,stone)
  p.block(195.95,204.068,4.74,5.839,68.082,69.286,'#908173',EXPOSED)
  p.block(204.01,206.666,4.712,6.968,68.05,68.24,stone)
  p.block(208.374,208.575,4.42,6.968,66.518,68.148,stone)
  // The loading edge is a lower open rail, with an unobstructed apron.
  for(const y of [6.159,6.63])p.box(200.03,y,69.19,8.118,.047,.046,'#716961')
  for(let i=0;i<=5;i++)p.box(196.01+i*1.608,6.23,69.19,.044,.826,.049,'#716961')
  for(const [a,b,c] of slopeFaces){
    const pt=([u,v,y]:number[],dy=0)=>p.at(u,y+dy,v)
    g.tri(pt(a),pt(b),pt(c),'#cfbfaa',SANDED)
    g.tri(pt(c,-.258),pt(b,-.258),pt(a,-.258),'#9c9382')
  }
  for(let j=1;j<langsonSlope.length;j++){
    const [a,b,c,d,h]=langsonSlope[j-1],[x,z,u,v,y]=langsonSlope[j]
    for(const [i,k,l,m,sign] of [[a,b,x,z,-1],[c,d,u,v,1]]){
      const length=Math.hypot(l-i,m-k)
      if(length<.001)continue
      const s=p.turn(i,k,-Math.atan2(l-i,m-k))
      tilt(s,.085*sign,.171,0,length,h+.953,y+.953,1.358,stone)
      if(!near)continue
      tilt(s,.085*sign,.186,0,length,h+.986,y+.986,.062,'#f0ece4')
      const hand=(t:number):XYZ=>[-sign*.091,h+(y-h)*t+.828,length*t]
      s.pipe(hand(0),hand(1),.024,'#68554c')
      const count=Math.ceil(length/1.633)
      for(let j=0;j<count;j++){
        const [x,y,z]=hand((j+.5)/count)
        s.box(x*.5,y-.063,z,.11,.032,.035,bronze)
        s.box(x,y-.032,z,.027,.069,.027,bronze)
      }
    }
  }
  // Low, flat-topped service enclosure by the ramp's elbow.
  p.block(203.18,206.568,4.13,7.406,75.03,81.52,'#c6bdb0',PRECAST)
  p.block(203.14,206.586,7.396,7.477,74.991,81.564,'#b07a69',TILES)
  p.curb(203.128,206.609,74.99,81.576,7.42,7.512,stone,stone,.132)
  p.post(205.246,7.47,80.636,.125,.23,'#716255')
}
