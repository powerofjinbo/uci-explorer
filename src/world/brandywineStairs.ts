import type {Section} from './construction'
import {ALUMINUM,FORMED,LIGHT,MULCH,SANDED,WOOD,type XYZ} from './mesh'
import {cement,graphite} from './brandywineDetail'
import {atTread,axisCuts,commonsStairs,drop} from './brandywineApproach'
import {entryStep,shortFlight,stepLine} from './brandywineForecourt'
import {flights,stairLeft,stairRight,westLanding} from './brandywinePlan'

const cast='#bbb1a1',lip='#d2cabe'
export function rail(s:Section,path:XYZ[],risers:number[]) {
  const points=path.map(([x,h,z]):XYZ=>[x,h+.928,z])
  for(let i=1;i<path.length;i++)s.pipe(points[i-1],points[i],.025,graphite,8)
  for(const i of risers) {
    const [x,h,z]=path[i]
    s.box(x,h+.382,z,.046,1.08,.046,graphite,ALUMINUM)
    s.box(x,h+.013,z,.102,.025,.102,graphite,ALUMINUM)
  }
  for(const i of [0,path.length-1]) {
    const [x,h,z]=path[i]
    s.pipe(points[i],[x,h+.785,z],.025,graphite,8)
  }
}
function principalStair(s:Section) {
  const edge=(stairLeft+stairRight)/2,width=stairRight-stairLeft
  const sides=[stairLeft+.087,stairRight-.087]
  const paths:XYZ[][]=[[],[]]
  const posts:number[]=[]
  const add=(x:number,h:number,post=false)=>{
    if(post)posts.push(paths[0].length)
    sides.forEach((z,j)=>paths[j].push([x,h,z]))
  }
  add(flights[0].a-.335,flights[0].lo)
  flights.forEach(({a,end,steps,hi,lo},i)=>{
    const d=(end-a)/steps,r=(hi-lo)/steps
    add(a,lo,true)
    add(a+d*Math.floor(steps/2),lo+r*Math.floor(steps/2),true)
    add(end,hi,true)
    for(let j=0;j<steps;j++) {
      const x=a+j*d,h=lo+(j+1)*r
      const last=j===steps-1
      const next=last&&(i+1<flights.length)?flights[i+1].a:x+d
      s.lid(x,next,stairLeft,stairRight,h,cast,SANDED)
      s.turn(x,stairLeft,Math.PI*.5).face(0,width,h-r,h,0,'#afa594',FORMED)
      s.face(x,next,9.533,h,stairRight,cement,FORMED)
      s.face(next,x,9.533,h,stairLeft,cement,FORMED)
      s.box(x+.036,h+.002,edge,.057,.005,width-.068,lip,SANDED)
      s.box(x+.078,h+.002,edge,.009,.005,width-.068,'#8c857b')
      if(last&&i<2) {
        s.box(next-.186,h+.002,edge,.018,.005,width-.043,'#9f9586')
        s.box(x+.372,h+.002,edge,.012,.005,width-.043,'#968d81')
      }
    }
  })
  add(westLanding+.346,flights[2].hi)
  for(const path of paths)rail(s,path,posts)
  // The southern stringer closes the triangle over the lower cafe patio.
  for(const {a,end,lo,hi} of flights) {
    const v=stairRight+.066
    s.g.quad(s.at(a,9.412,v+.056),s.at(end,9.412,v+.056),s.at(end,hi+.12,v+.056),s.at(a,lo+.12,v+.056),cast,FORMED)
    s.g.quad(s.at(a,lo+.12,v-.066),s.at(a,lo+.12,v+.056),s.at(end,hi+.12,v+.056),s.at(end,hi+.12,v-.066),lip,SANDED)
  }
  for(let i=0;i<2;i++)s.block(flights[i].end,flights[i+1].a,9.42,flights[i].hi+.12,stairRight,stairRight+.122,cast,FORMED)
  s.box(flights[0].a-.175,11.299,stairRight+.831,.348,1.151,1.685,cast,FORMED)
}

// The intermediate landings extend sideways into staggered concrete
// planter trays. Low timber seats face Ring Road on those two landings.
export const terraces=[
  [-38.959,-37.576,-7.12,11.751],[-37.576,-36.394,-7.12,12.173],
  [-36.394,-35.421,-7.12,12.568],[-35.421,-33.786,-8.127,12.574],
  [-33.786,-32.562,-8.127,13.083],[-32.562,-31.553,-8.127,13.612],
  [-31.553,-30.566,-8.127,14.081],[-30.566,-28.871,-8.127,14.081],
  [-28.871,-27.408,-8.127,14.608],[-27.408,-26.306,-8.127,15.097],
  [-26.306,westLanding,-8.127,15.562],
]
function seating(s:Section) {
  for(let i=0;i<terraces.length;i++) {
    const [a,b,left,y]=terraces[i],niche=i===3||i===7
    const right=niche?-4.277:stairLeft
    s.block(a,b,9.65,y-.101,left,right,cast,FORMED)
    for(const x of [a+.079,b-.079])s.block(x-.079,x+.079,y-.109,y,left,right,cast,FORMED)
    for(const z of [left+.079,right-.079])s.block(a+.158,b-.158,y-.105,y,z-.079,z+.079,cast,FORMED)
    s.lid(a+.155,b-.155,left+.155,right-.155,y-.087,'#856a52',MULCH)
    if(niche) {
      s.block(a,b,9.64,y,right,stairLeft,cast,SANDED)
      s.box(b-.253,y+.21,-3.292,.427,.432,1.834,'#ae9f88',FORMED)
      for(let k=0;k<5;k++)s.box(b-.455+k*.093,y+.45,-3.292,.084,.04,1.856,'#a76e43',WOOD)
      for(const z of [-3.956,-2.54])s.box(b-.24,y+.473,z,.468,.012,.028,'#726b60',ALUMINUM)
    }
    if(i===1||i===5||i===8) {
      const edge=s.turn(a,left,Math.PI*.5)
      for(const z of [1.236,3.477]) {
        edge.box(z,y-.247,.011,.601,.096,.047,graphite,ALUMINUM)
        edge.box(z,y-.297,.014,.557,.016,.037,'#ffd6a5',LIGHT)
      }
    }
  }
}
export function stairs(s:Section) {
  principalStair(s)
  secondary(s)
  seating(s)
  const {left,right,run,lo,hi}=shortFlight
  const point=(a:number,t:number,h:number)=>s.at(a,h,stepLine(a)+t)
  for(let j=0;j<3;j++) {
    const back=j*run/3,front=back+run/3,h=entryStep(j+1)
    s.g.quad(point(left,back,h),point(left,front,h),point(right,front,h),point(right,back,h),cast,SANDED)
    s.g.quad(point(right,back,entryStep(j)),point(left,back,entryStep(j)),point(left,back,h),point(right,back,h),cast,FORMED)
    s.g.quad(point(left,back+.012,h+.003),point(left,back+.074,h+.003),point(right,back+.074,h+.003),
      point(right,back+.012,h+.003),lip,SANDED)
    for(const x of [left,right])s.box(x,h-.293,stepLine(x)+back+run/6,.066,.586,run/3,cast,FORMED)
  }
  for(const a of [left+.081,right-.081]) {
    const b=stepLine(a)
    rail(s,[[a,lo,b-.425],[a,lo,b-.228],[a,lo,b],[a,hi,b+run],[a,hi,b+run+.221],[a,hi,b+run+.394]],[1,4])
  }
}


// Follow each segment of the angled second run. A tread is horizontal
// across the change in bearing, so the triangular landing meets it flush.
function secondary(s:Section) {
  for(const f of commonsStairs) {
    const cuts=axisCuts(f)
    const pos=(i:number,b:number,y:number,delta=0)=>s.at(atTread(f,i,b)+delta,y,b)
    for(let i=0;i<f.steps;i++){
      const y=drop(f,i+1),high=drop(f,i)
      for(let j=1;j<cuts.length;j++){
        const n=cuts[j-1],b=cuts[j]
        const a=pos(i,n,y),c=pos(i,b,y),d=pos(i+1,b,y),e=pos(i+1,n,y)
        s.g.quad(a,c,d,e,cast,SANDED)
        s.g.quad(a,pos(i,n,high),pos(i,b,high),c,'#b1a797',FORMED)
        s.g.quad(pos(i+1,n,y+.003,-.072),pos(i+1,b,y+.003,-.072),
          pos(i+1,b,y+.003,-.012),pos(i+1,n,y+.003,-.012),lip,SANDED)
      }
      for(const b of [f.north,f.south]) {
        const [p,q]=b===f.south?[i,i+1]:[i+1,i]
        s.g.quad(pos(p,b,11.77),pos(q,b,11.77),pos(q,b,y),pos(p,b,y),cement,FORMED)
      }
    }
    const lines=[f.north+.087,f.south-.087]
    if(f!==commonsStairs[2])lines.push(-5.841)
    for(const b of lines){
      const path:XYZ[]=[[f.left(b)-.267,f.hi,b]]
      const n=Math.ceil(f.width/1.628),posts=[]
      for(let i=0;i<=n;i++){
        posts.push(path.length)
        path.push([f.left(b)+f.width*i/n,f.hi+(f.lo-f.hi)*i/n,b])
      }
      path.push([f.left(b)+f.width+.301,f.lo,b])
      rail(s,path,posts)
    }
  }
}
