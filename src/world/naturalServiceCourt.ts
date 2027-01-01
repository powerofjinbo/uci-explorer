import {Section} from './construction'
import {ALUMINUM,CONCRETE,LOUVER,SANDED,STANDING_SEAM,type Batch,type XYZ} from './mesh'
import {naturalGrid,naturalOneGrid,type XY} from './surveySites'
import {courtPaving} from './highBayPaving'
import {delivery,dock,flights,rise,step,walls517} from './naturalServiceSite'

const steel='#818786',dark='#474e4b',white='#c8c8bf',cap='#d4c6ae',screen='#b8a389'

function flight(s:Section,j:number){
  const {pitch,count,width}=flights[j]
  const [u,v]=step(j,0,0),t=s.turn(u,v,j?-Math.PI/2:0)
  const run=(count-1)*pitch,upper=rise(j,0),low=rise(j,count)
  for(const z of [.067,width-.067]){
    for(const [x,y] of [[-.218,upper],[run*.5,(upper+low)*.5],[run+.199,low]]){
      t.box(x,y+.391,z,.038,1.026,.044,steel,ALUMINUM)
    }
    const a:XYZ=[0,upper+.921,z],b:XYZ=[run,low+.921,z]
    t.pipe(a,b,.025,steel,6)
    for(const p of [a,b]){
      const x=p[0]+(p===a?-.29:.285)
      t.pipe(p,[x,p[1],z],.025,steel,6)
      t.pipe([x,p[1],z],[x,p[1]-.142,z],.025,steel,6)
    }
  }
  for(let i=0;i<count;i++){
    const x=i*pitch
    t.lid(x-.054,x-.005,.115,width-.115,rise(j,i)+.004,'#8e8370')
  }
}

function walls(s:Section){
  const {outside:w,inside:e,screen:n,rear:r,far:f}=walls517
  const a=flights[0].v-.13,b=flights[0].v+flights[0].width+.131
  const sections:[XY[],number][]=[
    [[[w,r],[w,a],[e,a]],9.521],[[[w,n],[e,n]],9.522],
    [[[w,b],[w,f],[-46.133,f]],11.345],[[[e,b],[e,f]],11.346],
  ]
  for(const [line,h] of sections){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[u,v]=line[i]
      const t=s.turn(x,z,Math.atan2(v-z,u-x)),length=Math.hypot(u-x,v-z)
      t.block(0,length,6.123,h-.093,-.129,.129,screen,SANDED)
      t.block(0,length,h-.093,h,-.159,.159,cap,SANDED)
      const count=Math.ceil(length/3.081)
      for(let i=1;i<count;i++){
        const x=i*length/count
        for(const k of [1,-1])t.face(x-k*.014,x+k*.014,6.262,h-.094,.132*k,'#958368')
      }
    }
  }
  for(const [v,top] of [[b,11.311],[n,9.478]]){
    if(v===b){
      const m=(e+w)/2
      for(const x of [w+.149,m,e-.149])s.box(x,9.06,v,.096,4.529,.12,steel,ALUMINUM)
      for(const [x,z] of [[w+.18,m-.065],[m+.065,e-.183]])
        s.block(x,z,6.987,top-.103,v-.05,v+.05,'#807f72',LOUVER,2,8)
      s.block(w+.131,e-.12,top-.1,top,v-.073,v+.072,white,ALUMINUM)
    }else{
      s.block(e-.061,e+.061,6.949,top-.047,n+.119,a-.118,'#797b6e',STANDING_SEAM,8)
      s.block(e-.083,e+.083,top-.047,top,n+.122,a-.118,steel,ALUMINUM)
    }
  }
}

function equipment(s:Section){
  // The upright tank rises above the short enclosure. A round relief
  // and a narrower transverse pipe account for the high returns on top.
  const u=-49.633,v=1.993
  s.post(u,6.883,v,.889,4.25,white,14)
  s.post(u,11.133,v,.889,.261,'#d5d4cc',14,.619)
  s.post(u,11.394,v,.619,.09,'#cacdc6',14,.297)
  s.post(u,11.484,v,.122,.081,steel,9)
  for(const y of [7.32,10.752])s.post(u,y,v,.903,.074,'#9a9f99',14)
  s.pipe([u-.432,11.417,v],[u-.975,11.417,v],.069,steel)
  s.pipe([u-.975,11.417,v],[u-.975,7.164,v],.067,steel)
  // The long white casing and the cylindrical silencer sit inside the
  // taller enclosure. No truck in the loading bay is permanent.
  s.block(-50.64,-47.796,6.88,7.254,8.044,14.131,'#77776f',CONCRETE)
  s.block(-50.473,-48.01,7.254,9.739,8.277,13.808,'#bbbcb3',STANDING_SEAM,7)
  s.block(-50.529,-47.966,9.739,9.824,8.218,13.866,white,ALUMINUM)
  for(const z of [8.265,13.82]){
    const a=z<10
    s.face(a?-48.142:-50.346,a?-50.346:-48.142,7.368,9.512,z,dark,LOUVER,2,6)
  }
  const setback=-49.029
  for(const z of [9.905,11.552])s.post(setback,9.812,z,.144,.523,steel,7)
  s.pipe([setback,10.404,9.486],[setback,10.404,11.879],.334,'#8c8274',10)
  for(const z of [9.486,11.879]){
    const d=z<10?-.109:.109
    s.pipe([setback,10.404,z],[setback,10.404,z+d],.333,'#a39887',10,.067)
  }
  // The dark rectangle against the rounded plant-room wall is present
  // in both the 2022 and 2026 orthophotos.
  s.block(-46.168,-42.925,6.568,10.671,14.534,16.044,'#657265',STANDING_SEAM,7)
  s.block(-46.234,-42.882,10.671,10.793,14.493,16.046,'#66756c',ALUMINUM)
}

export function naturalServiceCourt(g:Batch){
  const a=new Section(g,naturalOneGrid),b=new Section(g,naturalGrid)
  const lower=courtPaving(a,dock),upper=courtPaving(b,delivery)
  flight(a,0)
  flight(b,1)
  walls(a)
  equipment(a)
  for(const x of [-50.217,-47.162,-44.191])lower([x,-13.36],[x,-1.868])
  for(const z of [-11.71,-8.367,-5.1,-1.846])lower([-51.43,z],[-41.671,z])
  for(const z of [1.847,10.61,13.433])lower([-46.27,z],[-41.62,z])
  const drain=dock.level(-44.122,-3.87)!
  a.post(-44.122,drain-.032,-3.87,.409,.05,'#676764',14)
  a.post(-44.122,drain+.018,-3.87,.331,.009,'#504e46',14)
  for(const v of [-12.133,-9.98,-7.92])upper([-46.827,v],[-45.224,v])
  for(const v of [-6.506,-4.52,-1,2.83,6.724,10.247])upper([-45.121,v],[-43.621,v])
  for(let i=0;i<6;i++){
    const v=-12.766+i*1.207,x=-48.931
    const y=delivery.level(x,v)!
    b.post(x,y-.097,v,.097,.595,'#c6c5b9',7)
    b.post(x,y+.498,v,.08,.018,white,7)
  }
}
