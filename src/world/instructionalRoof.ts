import {ALUMINUM,CONCRETE,LOUVER,MEMBRANE,ROOF,STANDING_SEAM,TILES,shade,type Batch,type XYZ} from './mesh'
import {arc,bearing,corners,east,eastTurn,meet,penthouse,polar,screenDeck,screenEnds,screenTop,
  west,westTurn,wing,type P} from './instructionalPlan'
import {Wall,metal,mitre,site} from './instructionalWall'
import type {Upper} from './instructionalUpper'
import {ringOf} from './instructionalUpper'

// Roof membrane falls, in centimetres above 15 m. Each row is a station
// along the west wing (0-8), the arc (8-16) and the east wing (16-24). The
// five columns lie between the plaza parapet and the park parapet. They are
// medians of first laser returns; plant hides a few cells, which are bridged.
export const across=[.2,.35,.5,.65,.8]
export const falls=[
  [46,46,45,46,44],[34,31,34,32,35],[32,24,22,23,32],[33,22,16,21,32],[36,30,24,23,32],[39,38,32,29,32],
  [33,30,34,37,34],[34,28,26,29,38],[37,28,23,26,30],[36,30,25,27,29],[38,35,33,31,30],[34,28,20,24,29],
  [36,33,31,33,36],[33,31,30,30,29],[25,28,30,30,29],[32,30,28,30,34],[34,27,20,26,31],[33,24,26,36,41],
  [36,39,41,39,36],[41,36,34,29,32],[34,28,25,23,32],[31,23,17,21,30],[32,24,25,26,32],[33,33,34,36,38],
  [40,44,40,44,45]]
const rim=.4
const mix=(a:number,b:number,k:number)=>a+(b-a)*k

// Ends of a cross-section of the roof ribbon at station 0-24.
export function section(k:number):[P,P]{
  const {plazaWest,parkWest,plazaEast,parkEast}=corners,t=k/8
  const line=(turn:number,v:number,a:number,b:number,q:number)=>wing(turn,mix(a,b,q),v)
  if(t<=1)return [line(westTurn,west.outer,west.end,meet(westTurn,west.outer,arc.plaza,-1),t),
    line(westTurn,west.inner,west.end,meet(westTurn,west.inner,arc.park,-1),t)]
  if(t<=2)return [polar(arc.plaza,mix(bearing(plazaWest),bearing(plazaEast),t-1)),polar(arc.park,mix(bearing(parkWest),bearing(parkEast),t-1))]
  return [line(eastTurn,east.outer,meet(eastTurn,east.outer,arc.plaza,1),east.end,t-2),
    line(eastTurn,east.inner,meet(eastTurn,east.inner,arc.park,1),east.end,t-2)]
}
export function fall(k:number,f:number){
  const i=Math.min(23,Math.floor(k)),q=k-i
  const row=(r:number[])=>{
    const xs=[0,.075,...across,.925,1],ys=[rim,rim,...r.map(c=>c/100),rim,rim]
    const j=Math.min(xs.length-2,Math.max(0,xs.findIndex(x=>x>=f)-1))
    return mix(ys[j],ys[j+1],(f-xs[j])/(xs[j+1]-xs[j]))
  }
  return 15+mix(row(falls[i]),row(falls[i+1]),q)
}

function membrane(g:Batch,detail:boolean){
  const s=site(g),fs=[0,.075,...across,.925,1],n=detail?48:24,colour='#73605b'
  const p=(k:number,f:number):XYZ=>{
    const [a,b]=section(k)
    return s.at(mix(a[0],b[0],f),fall(k,f),mix(a[1],b[1],f))
  }
  for(let i=0;i<n;i++)for(let j=1;j<fs.length;j++){
    const a=24*i/n,b=24*(i+1)/n
    const q=[p(a,fs[j-1]),p(b,fs[j-1]),p(b,fs[j]),p(a,fs[j])] as const
    // Skewed bays are not planar; divide them on the shorter diagonal.
    g.tri(q[0],q[1],q[2],colour,ROOF);g.tri(q[0],q[2],q[3],colour,ROOF)
  }
}

// The red concrete pavers make a service path .77 m from the parapet.
export const path={near:.77,far:1.97,y:15.435}
function pavers(g:Batch,walls:Upper,detail:boolean){
  // One short branch reaches the south-east corner of the enclosure.
  const link=Wall.flat(site(g),[6.15,14.75],[7.35,17.75],detail)
  link.bar(0,link.length,path.y-.06,path.y+.004,-.58,.58,'#8f4c4a',TILES,true)
  for(const w of ringOf(walls)){
    w.shelf(0,w.length,-path.far,-path.near,path.y,'#8f4c4a',TILES)
    if(!detail)continue
    w.sheet(0,w.length,path.y-.06,path.y,-path.near,'#6f3c3a',CONCRETE)
    w.sheet(0,w.length,path.y-.06,path.y,-path.far,'#6f3c3a',CONCRETE,true)
    // Davit sockets and small overflow drains stand in the narrow margin.
    for(let u=2.2;u<w.length-1.5;u+=6.1){
      const p=w.turn(u)
      p.post(0,15.4,-.57,.07,.13,'#3e4140',9,.055,ALUMINUM)
      p.box(3.05>w.length-u-1?.5:3.05,15.43,-.55,.3,.06,.2,'#4c4744')
    }
  }
}

// A panelled steel enclosure follows both arcs and closes parallel to each
// wing. Vertical seams radiate from the common centre every 2.5 degrees.
export const enclosure={wall:.45,rail:17.66}
function screen(g:Batch,detail:boolean){
  const s=site(g),W=(r:number)=>wing(westTurn,meet(westTurn,screenEnds.west,r,-1),screenEnds.west)
  const E=(r:number)=>wing(eastTurn,meet(eastTurn,screenEnds.east,r,1),screenEnds.east)
  const wp=W(arc.screenPark),wz=W(arc.screenPlaza),ep=E(arc.screenPark),ez=E(arc.screenPlaza)
  const walls=[Wall.bow(s,arc.screenPark,bearing(ep),bearing(wp),detail),Wall.flat(s,wp,wz,detail),
    Wall.bow(s,arc.screenPlaza,bearing(wz),bearing(ez),detail),Wall.flat(s,ez,ep,detail)]
  mitre(walls,true)
  const skin='#a98a78',seam='#7f6557',cap=screenTop-.13,lo=screenDeck-.15
  for(const w of walls){
    w.sheet(0,w.length,lo,cap,0,skin,ALUMINUM)
    w.sheet(0,w.length,lo,cap,-enclosure.wall,shade(skin,.92),ALUMINUM,true)
    w.bar(0,w.length,cap,screenTop,-enclosure.wall-.05,.06,metal,ALUMINUM,true)
    if(!detail)continue
    w.line(enclosure.rail,.022,seam)
    w.sheet(0,w.length,lo,lo+.34,.015,'#8a8c88',ALUMINUM)
    const pitch=w.straight?w.length/Math.round(w.length/1.9):Math.abs(w.r)*2.5*Math.PI/180
    for(let u=pitch;u<w.length-.2;u+=pitch){
      const p=w.turn(u)
      p.face(-.011,.011,lo,cap,.004,seam)
      p.box(0,(lo+cap)/2,-enclosure.wall-.05,.08,cap-lo,.08,'#8f8f89',ALUMINUM)
    }
  }
}

// Two roofed rooms fill the ends of the enclosure.
function rooms(g:Batch,detail:boolean){
  const s=site(g),box=(u:number,v:number,turn:number)=>s.turn(u,v,turn)
  const a=box(-22.59,7.55,-19*Math.PI/180)
  a.box(0,(15.2+penthouse)/2,0,2.9,penthouse-15.2,4.8,'#a98a78',ALUMINUM)
  a.box(0,penthouse+.02,0,3,.06,4.9,'#7a665f',MEMBRANE)
  const ring:P[]=[[8,8.5],[12.4,11],[6,13.3]]
  for(let k=0;k<3;k++){
    const w=Wall.flat(s,ring[(3-k)%3],ring[2-k],detail)
    w.sheet(0,w.length,15.2,penthouse,0,'#a98a78',ALUMINUM)
    w.bar(0,w.length,penthouse-.02,penthouse+.05,-.2,.04,'#7a665f',MEMBRANE)
  }
  const p=ring.map(([u,v])=>s.at(u,penthouse+.03,v))
  g.tri(p[0],p[2],p[1],'#7a665f',MEMBRANE)
  if(!detail)return
  a.box(1.47,16.25,.6,.05,2.1,.95,'#7d8586',ALUMINUM)
}

export const airHandler={u:.27,v:9.78,w:9.6,d:4.2,turn:17.5*Math.PI/180,top:18.84}
export const duct={inner:45.55,outer:46.95,top:18.12,from:-101,to:-60.2}
function plant(g:Batch,detail:boolean){
  const s=site(g),zinc='#cfcfc6',pale='#dad9d0',rad=Math.PI/180
  // The largest air handler rises above the enclosure.
  const {u,v,w,d,turn,top}=airHandler,a=s.turn(u,v,turn)
  a.box(0,15.42,0,w+.1,.3,d+.1,'#8b8983',CONCRETE)
  a.box(0,(15.57+top-.12)/2,0,w,top-.12-15.57,d,pale,ALUMINUM)
  a.box(0,top-.05,0,w+.12,.1,d+.12,'#b9bdb8',STANDING_SEAM)
  if(detail){
    for(const k of [-1,1]){
      for(let i=0;i<6;i++){
        const x=-w/2+w*(i+.5)/6
        if(i===1||i===4)a.box(x,17.1,k*(d/2+.02),1.3,2.1,.05,'#7d8583',LOUVER,1,18)
        else{
          a.box(x,17,k*(d/2+.012),1.36,2.5,.03,'#b9beb9',ALUMINUM)
          a.box(x+.5,17,k*(d/2+.05),.05,.2,.06,'#6d7371',ALUMINUM)
        }
      }
      a.box(k*(w/2+.02),17.2,0,.05,1.9,3.1,'#7d8583',LOUVER,1,18)
    }
    for(let i=1;i<6;i++)a.box(-w/2+w*i/6,top+.012,0,.05,.03,d+.1,'#9ea39f',ALUMINUM)
  }
  // One long rectangular duct follows the park side of the enclosure.
  const run=Wall.bow(s,duct.outer,duct.to,duct.from,detail),h=1.25,deep=duct.outer-duct.inner
  run.bar(0,run.length,duct.top-h,duct.top,-deep,0,zinc,ALUMINUM,true)
  // Both ends turn towards the units. Heights are medians on a .5 m grid.
  const elbows:[number,number,number,number,number,number][]=[
    [-24.45,3.75,1.9,2.5,18.1,-19],[-22.95,4.35,1.1,1.6,17.02,-19],[4.85,7.75,1.7,2.5,18.2,-21]]
  for(const [x,z,ew,ed,y,t] of elbows){
    const p=s.turn(x,z,t*rad)
    p.box(0,y-.65,0,ew,1.3,ed,zinc,ALUMINUM)
    p.box(0,(15.2+y-1.3)/2,0,ew*.5,y-1.3-15.2,ed*.5,'#8d9491',ALUMINUM)
    if(detail)for(const k of [-.8,0,.8])p.box(0,y-.65,k*ed/2,ew+.06,1.36,.05,'#8d9491',ALUMINUM)
  }
  if(detail){
    for(let i=1;i<run.length/1.5;i++){
      const p=run.turn(i*1.5)
      p.box(0,duct.top-h/2,-deep/2,.05,h+.07,deep+.07,'#8d9491',ALUMINUM)
      if(i%2)for(const k of [-.55,.55])p.box(0,(15.3+duct.top-h)/2,-deep/2+k,.07,duct.top-h-15.3,.07,'#777d7a',ALUMINUM)
    }
  }
  // Smaller cabinets, curbs and hatches at their surveyed heights.
  const cabinets:[number,number,number,number,number,number,string][]=[
    [-5.55,7.5,2.15,2.24,17.54,17.5,pale],[6.31,11.52,1.1,1.2,16.7,-21,pale],[6.64,8.8,1.1,1.1,17,-21,zinc],
    [-2.7,5.2,1.5,1.1,17.07,17.5,pale],[-.9,13.1,1.3,1,16.95,17.5,pale],[-11.13,7.05,2.9,1,15.82,-83,'#b3afa4'],
    [-16.48,5.63,1,1,15.74,0,'#a7aaa5']]
  for(const [x,z,cw,cd,cy,deg,c] of cabinets){
    const p=s.turn(x,z,deg*rad)
    p.box(0,(15.2+cy)/2,0,cw,cy-15.2,cd,c,ALUMINUM)
    if(!detail||cy<16)continue
    p.box(0,cy+.02,0,cw+.08,.05,cd+.08,shade(c,.9),ALUMINUM)
    for(const k of [-1,1])p.box(0,(15.7+cy)/2,k*(cd/2+.015),cw*.7,(cy-15.7)*.7,.04,'#7c8481',LOUVER,1,12)
  }
  // A low service deck beside the smaller unit, edged by a pipe loop.
  s.box(-5.2,15.46,10.2,3.5,.12,2.5,'#8d9391',ALUMINUM)
  if(detail){
    const loop:[number,number][]=[[-6.85,9],[-6.85,11.3],[-4.9,11.3]]
    for(const [i,[x,z]] of loop.entries()){
      s.box(x,15.8,z,.08,.66,.08,'#777d7a',ALUMINUM)
      const n=loop[i+1]
      if(n)for(const [y,c] of [[16.12,'#c7cbc7'],[15.98,'#a8512f']] as const)s.pipe([x,y,z],[n[0],y,n[1]],.06,c,9)
    }
    for(let i=0;i<5;i++)s.pipe([-6.6+.6*i,15.58,9.05],[-6.6+.6*i,15.58,11.35],.045,i%2?'#a8512f':'#c7cbc7',8)
  }
  // Exhaust fans on the open roofs of both wings and of the auditorium.
  for(const [x,z,r,lo,hi] of [[-38.4,-14.2,.55,15.2,15.95],[33.1,2,.5,15.2,15.85],[8.6,.9,.35,4.1,4.72],[12.5,2.8,.3,4.1,4.6]]){
    s.post(x,lo,z,r*.8,hi-lo-.2,'#9ba19e',detail?16:8,r*.8,ALUMINUM)
    s.post(x,hi-.25,z,r,.25,'#b3b8b4',detail?16:8,r*.62,ALUMINUM)
  }
  s.turn(9.98,-.61,eastTurn).box(0,4.44,0,1.6,.7,1.5,pale,ALUMINUM)
  s.turn(32.1,-4.7,eastTurn).box(0,4.35,0,.9,.5,.8,'#d9dad4',ALUMINUM)
}

export function roof(g:Batch,walls:Upper,detail:boolean){
  membrane(g,detail)
  pavers(g,walls,detail)
  screen(g,detail)
  rooms(g,detail)
  plant(g,detail)
}
