import {Section} from './construction'
import {ALUMINUM,ARTS_PAVING,ASPHALT,CONCRETE,EXPOSED,MULCH,SANDED,type Batch,type XYZ} from './mesh'
import type {Finish} from './studentGradeField'
import {artStudioGrid,type XY} from './surveySites'
import {aprons,bayEdges,laneBed,laneGrade as f} from './artsServiceGrade'
import {cap,paving,stripe} from './trevorCourtPaving'

const surface:Record<Finish,[string,number]>={
  walk:['#cfc5b6',CONCRETE],road:['#b7afa3',EXPOSED],stone:['#d4cec2',ARTS_PAVING],
  step:['#c5b6a1',EXPOSED],curb:['#bab1a0',SANDED],stall:['#4d4e50',ASPHALT],
  earth:['#74593f',MULCH],red:['#8d8983',ARTS_PAVING],gutter:['#908576',EXPOSED],
}
const h=(x:number,z:number)=>f.level(x,z)!
const point=(x:number,z:number,r=0):XYZ=>[x,h(x,z)+r,z]

function kerb(s:Section,a:XY,b:XY,width=.141,rise=.132,drop=.23,tint='#cec1ab'){
  const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.53)
  const at=(i:number)=>point(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,rise)
  for(let i=0;i<n;i++)cap(s,at(i),at(i+1),width,drop,tint,CONCRETE)
}

// Paint the two symbols and the striped side aisles on the sloping
// asphalt. Subdivide the patch so a slope change cannot bury a corner.
const white='#e4e3dc',blue='#325c85'
function parking(s:Section){
  const bottom=-61.28,top=-66.86
  const mark=(a:XY,b:XY,w=.09,c=white,r=.01)=>stripe(s,f,a,b,w,c,r)
  for(const [j,x] of bayEdges.entries()){
    if(j===0||j===bayEdges.length-1)continue
    mark([x,top],[x,bottom],.094,x<31?blue:'#d1cbb2')
    const mid=(x+bayEdges[j+1])/2
    if(j===1||j===3){
      for(let k=0;k<=4;k++){
        const z=top+.07+.977*k
        mark([x+.075,z+1.39],[bayEdges[j+1]-.074,z])
      }
      continue
    }
    if(j>4){
      const at=(d:number)=>point(mid+d,-61.98,.118)
      cap(s,at(-.88),at(.88),.165,.158,'#c3bbaa',CONCRETE)
      for(const d of [-.48,.48])s.post(mid+d,h(mid+d,-61.98)+.09,-61.98,.023,.04,'#615e52',6)
    }
  }
  for(const u of [24.77,29.43]){
    const v=-66.13
    for(let i=0;i<4;i++){
      const a=u-.643+.3215*i
      mark([a,v],[a+.322,v],1.28,blue,.014)
    }
    for(const d of [-.644,.644]){
      mark([u+d,v-.65],[u+d,v+.65],.088,white,.026)
      mark([u-.65,v+d],[u+.65,v+d],.088,white,.026)
    }
    const p=(x:number,z:number):XY=>[u-x,v-z]
    const wheel=(t:number)=>p(-.12+.286*Math.cos(t),.11+.286*Math.sin(t))
    for(let k=0;k<14;k++)mark(wheel(.51+k*.317),wheel(.855+k*.317),.078,white,.029)
    mark(p(-.141,-.259),p(-.091,.071),.084,white,.028)
    mark(p(-.12,.043),p(.244,.043),.08,white,.028)
    mark(p(.217,.029),p(.337,.31),.086,white,.028)
    mark(p(.295,.294),p(.42,.256),.072,white,.028)
    s.post(u+.172,h(u+.172,v+.381)+.021,v+.381,.104,.014,white,16)
    const z=-60.93,y=h(u,z),b=s.turn(u,z,Math.PI)
    b.post(0,y,0,.032,1.78,'#727877',9,.032,ALUMINUM)
    b.box(0,y+1.56,.04,.335,.475,.04,'#d1d3c7',ALUMINUM)
    b.face(-.147,.147,y+1.354,y+1.776,.063,'#204d77')
    for(let k=0;k<3;k++)b.face(-.106,.106,y+1.395+.041*k,y+1.408+.041*k,.066,white)
    b.face(-.068,.068,y+1.575,y+1.708,.066,'#adc6d9')
  }
  for(const x of [19.7,21.39])kerb(s,[x,-74.49],[x,-60.78],.132,.169,.219)
  kerb(s,[19.7,-60.78],[21.39,-60.78],.132,.133,.215)
  kerb(s,[18.73,-74.51],[43.35,-74.51],.168)
  kerb(s,[43.35,-74.51],[45.01,-72.94],.168)
  kerb(s,[40.99,-61.19],[40.99,-65.69])
  kerb(s,[40.99,-65.69],[43.36,-68.84])
  for(const [l,r] of [[18.88,24.3],[26.58,40.77]])
    kerb(s,[l,-61.11],[r,-61.11],.136,.098)
}

function edges(s:Section){
  // The alley drops to a parallel service drive behind the north wall.
  const z=-77.61
  for(const [a,b] of [[-55.25,-30.6],[-30.6,-11.52],[-11.52,7.22],[7.22,21.62]]){
    const count=Math.ceil((b-a)/1.95)
    const rail=(i:number,rise:number)=>point(a+(b-a)*i/count,z+.061,rise)
    for(let i=0;i<count;i++){
      cap(s,rail(i,.161),rail(i+1,.161),.241,.577,'#b3ab9a',CONCRETE)
      for(const y of [.6,1.047])s.pipe(rail(i,y),rail(i+1,y),.028,'#495557',6)
      const [x,y,v]=rail(i,.096)
      s.post(x,y,v,.034,.96,'#424c4b',6,.034,ALUMINUM)
    }
  }
  kerb(s,[-54.85,-75.913],[18.59,-75.913],.147,.087)
  for(const [l,n,r,d] of aprons){
    if(n< -64||n> -58||r>40.7)continue
    kerb(s,[l,n],[l,d],.123,.095)
    kerb(s,[r,n],[r,d],.123,.095)
    kerb(s,[l,d],[r,d],.123,.095)
  }
  // The low tree pit is shared with the CAC forecourt.
  for(const [a,b] of [[0,1],[1,2],[0,3]])kerb(s,laneBed[a],laneBed[b],.071,.018,.117)
}

function joints(s:Section){
  const joint=(a:XY,b:XY)=>stripe(s,f,a,b,.021,'#978c7e',.005)
  for(const u of [-53.82,-50.21,-46.5,-42.91,-39.09,-35.62,-32,-28.29,-24.67,-21.05,
    -17.28,-13.59,-9.91,-6.17,-2.43,1.31,5.04,8.74,12.47,16.1,19.82,23.55,27.25,30.93,34.65,38.34])
    joint([u,-58.58],[u,u< -26.4?-56.23:u<20?-54.24:-55.91])
  for(let j=-5;j<=11;j++){
    const x=-.11+3.791*j
    joint([x,-37.37],[x,-31.79])
  }
  for(const [x,u,z] of [[-54.8,41,-57.32],[-20.1,33.67,-35.82],[-21.06,42.5,-32.43]])joint([x,z],[u,z])
  // Flush grates at the changes in crossfall.
  for(const [x,z] of [[-39.59,-56.61],[-12.63,-56.79],[17.87,-56.88],[43.99,-57.76],[-1.2,-35.08],[26.47,-35.27]]){
    const a=(u:number,v:number,r:number)=>point(x+u,z+v,r)
    cap(s,a(-.317,0,.011),a(.317,0,.011),.363,0,'#383938')
    for(let i=-6;i<=6;i++)cap(s,a(i*.048,-.162,.014),a(i*.048,.162,.014),.021,0,'#777369',ALUMINUM)
    for(const side of [-.162,.162])cap(s,a(-.32,side,.017),a(.32,side,.017),.035,0,'#817b71',ALUMINUM)
  }
}

export function artsServiceCourt(g:Batch){
  const s=new Section(g,artStudioGrid)
  paving(s,f,(_x,_z,finish)=>surface[finish])
  parking(s)
  edges(s)
  joints(s)
}
