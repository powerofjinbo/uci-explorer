import {Section} from './construction'
import {courtPaving} from './highBayPaving'
import {ALUMINUM,EXPOSED,type Batch,type XYZ} from './mesh'
import {raked} from './phoenixSteel'
import {east,far,floor,near,north,west} from './socialTrailerPlan'
import {bin,divide,edge,marker,pole,rampTop,stairs,utility,trailerField as field} from './socialTrailerSite'
import {trailerGrid,type XY} from './surveySites'

const steel='#516271',metal='#797970',gold='#e1ac2c',chalk='#e6dec9'

function flights(s:Section){
  for(const {toe,lip,a,b,foot} of stairs){
    const run=(toe-lip)/3
    for(let i=0;i<4;i++){
      const x=lip+i*run,y=floor-(floor-foot)*i/4+.004
      const nose=x-.044*Math.sign(run)
      s.lid(Math.min(x,nose),Math.max(x,nose),a+.022,b-.022,y,'#a59986',EXPOSED)
    }
  }
  // The east rails fasten directly to the opposing walls.
  for(const v of [near+.078,far-.078]){
    s.pipe([8.986,6.165,v],[east-.056,5.54,v],.042,steel,7)
    for(const [u,y] of [[8.986,6.165],[east-.056,5.54]])
      s.pipe([u,y,v],[u,y,v+(v<1?-.082:.082)],.031,steel)
  }
  // The shorter flight sits alongside the last two metres of the ramp.
  const rail=[west,-7.276,rampTop],h=[5.602,6.071,6.071]
  for(let i=0;i<3;i++){
    const x=rail[i]
    s.post(x,4.76,divide,.022,h[i]-4.76,steel,7)
    if(i)raked(s,rail[i-1],x,h[i-1]+.024,h[i]+.024,divide,.068,.044,steel)
  }
  s.post(bin[0],floor,bin[1],.18,.785,'#a02e30',9,.209)
  s.post(bin[0],floor+.781,bin[1],.228,.07,'#383943',9)
}

// The traffic sign and its elongated pavement marking use the same
// strokes, fitted independently to the aluminium face and the asphalt.
function stop(line:(a:XY,b:XY)=>void){
  const paths=[
    [3,1,2.54,0,.56,0,0,1,0,2,3,4,3,5,2.45,6,.54,6,0,5],
    [4,0,7,0],[5.5,0,5.5,6],
    [8,1,8.55,0,10.45,0,11,1,11,5,10.45,6,8.55,6,8,5,8,1],
    [12,6,12,0,14.42,0,15,1,15,2,14.42,3,12,3],
  ]
  for(const row of paths)for(let i=2;i<row.length;i+=2)
    line([row[i-2]-7.5,row[i-1]-3],[row[i]-7.5,row[i+1]-3])
}

function stopSign(s:Section){
  const [u,v]=pole,y=field.level(u,v)!,h=y+2.522
  s.post(u,y-.064,v,.039,2.774,metal,8)
  const q=s.turn(u,v,Math.PI/2)
  for(const [r,d,colour] of [[.398,.046,metal],[.39,.058,chalk],[.363,.06,'#ba352d']] as const){
    const next=(k:number)=>q.at(Math.cos(k)*r,h+Math.sin(k)*r,d)
    for(let i=0;i<8;i++){
      const a=(i+.5)*Math.PI/4,b=a+Math.PI/4
      q.g.tri(q.at(0,h,d),next(a),next(b),colour)
      if(r===.398)q.g.tri(q.at(0,h,d),next(b),next(a),'#b6b6ae',ALUMINUM)
    }
  }
  stop(([x,y],[a,b])=>{
    const X=x*.038,Y=-y*.024,U=a*.038,V=-b*.024,l=Math.hypot(X-U,Y-V)
    const m=(V-Y)*.011/l,n=(X-U)*.011/l
    q.g.quad(q.at(X+m,h+Y+n,.064),q.at(U+m,h+V+n,.064),
      q.at(U-m,h+V-n,.064),q.at(X-m,h+Y-n,.064),chalk)
  })
  const foot=field.level(...marker)!
  s.post(marker[0],foot,marker[1],.039,.947,gold,8)
  s.run(marker[0]-.145,marker[1]-.817,marker[0]+.067,marker[1]+.614,foot+.042,.084,.066,gold)
}

function bike(x:number,v:number,dir:number,line:(a:XY,b:XY,w:number)=>void){
  const at=(a:number,b:number):XY=>[x+a*dir,v+b*dir]
  for(const c of [-.702,.702]){
    const p=(i:number)=>at(c+.427*Math.cos(i*Math.PI/6),.246*Math.sin(i*Math.PI/6))
    for(let j=0;j<12;j++)line(p(j),p(j+1),.067)
  }
  for(const [a,b,c,d] of [[-.702,0,-.276,-.435],[-.702,0,-.07,.166],[-.31,-.507,-.07,.166],
    [-.276,-.435,.38,-.435],[.38,-.435,-.07,.166],[.702,0,.26,-.586],
    [.26,-.586,.572,-.586],[-.448,-.526,-.143,-.526]])
    line(at(a,b),at(c,d),.079)
}

export function trailerCourt(g:Batch){
  const s=new Section(g,trailerGrid),line=courtPaving(s,field,(u,v)=>u<west&&v<near)
  for(const {a,b,v,d,h} of utility){
    s.block(a,b,4.861,h-.042,v,d,'#7c8378',ALUMINUM)
    s.block(a-.023,b+.023,h-.042,h,v-.021,d+.021,'#a6a89b',ALUMINUM)
    s.face((a+b)/2+.009,(a+b)/2-.009,4.906,h-.056,v-.006,'#343d3c')
  }
  // Two flush service covers on the widened asphalt apron.
  for(const [u,v,w,d,c] of [[24.037,-6.233,1.524,1.082,'#57585a'],[26.171,-6.961,1.794,1.213,'#9c9d98']] as const){
    const p=(x:number,z:number,k=0)=>s.at(x,field.level(x,z)!+.009+k,z)
    for(const inset of [0,.084]){
      const a=u-w/2+inset,b=u+w/2-inset,f=v-d/2+inset,h=v+d/2-inset
      const k=inset*.071
      g.quad(p(a,f,k),p(a,h,k),p(b,h,k),p(b,f,k),inset?c:'#b3aea4',ALUMINUM)
    }
  }
  flights(s)
  stopSign(s)
  const paint=(a:XY,b:XY,w=.097)=>line(a,b,w,chalk,.009)
  paint([13.49,-11.349],[13.49,-8.211],.188)
  stop(([x,y],[a,b])=>paint([10.139-y*.369,-9.792+x*.134],[10.139-b*.369,-9.792+a*.134]))
  for(const x of [-15.36,5.782]){
    bike(x,-9.437,1,paint)
    bike(x,-12.027,-1,paint)
  }
  for(const x of [-14.58,-11.612,-8.621,-5.63,-2.59,.422,3.451,6.49,9.58,12.537])
    line([x,-7.981],[x,north-.025])
  for(const x of [east+1.346,east+3.074,east+4.891])
    line([x,near+.012],[x,far-.012])
  for(let x=-5.776;x<9;x+=1.825)line([x,near+.015],[x,far-.015],.014)
  line([-8.41,-7.989],[-6.17,-7.989],.198,'#af5b4f',.011)
  // The coloured strip on the west landing appears in the 2026 aerial.
  const corner=(x:number,z:number):XYZ=>s.at(x,floor+.006,z)
  s.g.quad(corner(-7.21,near+.071),corner(-7.21,divide-.072),
    corner(-5.347,divide-.072),corner(-5.347,near+.071),'#d99852',EXPOSED)
  for(let i=0;i<5;i++)line([-7.154,near+.172+i*.191],[-5.406,near+.172+i*.191],.014,'#ad713a',.012)
  line([edge(near)-.18,near+.051],[edge(far)-.18,far-.051],.013)
}
