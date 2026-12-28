import {ALUMINUM,EXPOSED,FORMED,SANDED,type Batch,type XYZ} from './mesh'
import {Section} from './construction'
import {courtPaving} from './highBayPaving'
import type {XY} from './surveySites'
import {graphite,steel} from './brandywineDetail'
import {lowerGrade,patioBed,southPlanter} from './brandywineForecourt'
import {diningGrid} from './brandywineSite'
import {stairs} from './brandywineStairs'
import {filterWalls} from './brandywineFilterWalls'
import {gardenWalk} from './brandywineGarden'
import {commons} from './brandywineTerrace'
import {hallPoint} from './brandywinePlan'

const height=(a:number,b:number)=>{
  const h=lowerGrade.level(a,b)
  if(h===undefined)throw RangeError('Point outside the Brandywine forecourt')
  return h
}
function raisedBed(s:Section) {
  const {start,end,back,edge,top}=southPlanter
  const colour='#b8ad9f'
  for(const a of [start,end-.184])s.block(a,a+.184,10.22,top,back,edge,colour,FORMED)
  s.block(start+.184,end-.184,10.218,top,edge-.185,edge,colour,FORMED)
  for(let j=1;j<5;j++){
    const a=start+(end-start)*j/5
    s.face(a-.008,a+.008,10.596,top,edge+.004,'#867d71')
  }
  s.box((start+end)/2,top-.035,edge-.074,end-start,.066,.172,'#cac0ad',SANDED)
  s.box(-33.024,10.864,2.889,5.431,1.478,.233,colour,FORMED)
  s.box(-33.024,11.601,2.889,5.469,.056,.271,'#cdc4b1',SANDED)
}

function patio(s:Section) {
  const path:XY[]=[[-38.842,7.643],[-38.842,31.566],[-37.104,32.821],[-34.87,32.697],
    [-33.935,33.14],[-33.935,34.845]]
  for(let k=1;k<path.length;k++) {
    const [a,b]=path[k-1],[u,v]=path[k]
    const n=Math.ceil(Math.hypot(a-u,b-v)/1.826)
    let previous:XYZ|undefined
    for(let i=0;i<=n;i++){
      const x=a+(u-a)*i/n,z=b+(v-b)*i/n,y=height(x,z)
      s.box(x,y+.477,z,.049,.957,.049,graphite,ALUMINUM)
      s.box(x,y+.022,z,.128,.044,.128,'#666760',ALUMINUM)
      if(previous)for(const h of [.091,.347,.612,.945])
        s.pipe([previous[0],previous[1]+h,previous[2]],[x,y+h,z],h>.9?.023:.012,graphite)
      previous=[x,y,z]
    }
  }
  for(let i=0,j=patioBed.length-1;i<patioBed.length;j=i++) {
    const a=patioBed[i],b=patioBed[j]
    s.run(...a,...b,(height(...a)+height(...b))*.5+.018,.114,.064,'#af9f88',SANDED)
  }
  // Round cafe tables with a central pedestal and a tapered cast foot.
  for(const [x,z] of [[-36.785,10.08],[-36.785,13.08],[-36.785,20.27],[-36.785,23.58],
    [-36.785,26.89],[-36.785,30.06],[-33.975,24.847],[-33.975,28.391]]) {
    const y=height(x,z)
    s.post(x,y,z,.303,.079,graphite,10,.103,ALUMINUM)
    s.post(x,y+.072,z,.055,.667,graphite,8,.055,ALUMINUM)
    s.post(x,y+.737,z,.573,.047,'#d1ccc1',18,.573,ALUMINUM)
    for(let i=0;i<3;i++) {
      const a=i*2*Math.PI/3+.43
      const f=s.turn(x,z,a)
      f.box(0,y+.414,.855,.451,.052,.419,'#617070',ALUMINUM)
      for(const t of [-1,1]) {
        f.pipe([t*.183,y,.668],[t*.183,y+.421,.709],.018,graphite)
        f.pipe([t*.183,y,1.023],[t*.183,y+.836,1.072],.019,graphite)
      }
      f.box(0,y+.698,1.062,.404,.204,.031,'#526567',ALUMINUM)
    }
  }
}

function entryPaving(s:Section,mark:ReturnType<typeof courtPaving>) {
  // The tan exposed-aggregate panel runs past the return at the end of
  // the bevel. Follow the grade instead of balancing a horizontal box on it.
  const point=(x:number,v:number,d:number)=>s.at(x,height(x,v)+d,v)
  const grid=(i:number,j:number):XY=>hallPoint(-.236+i*.627,.033+j*.406)
  for(let j=0;j<17;j++)for(let i=0;i<9;i++) {
    const pts=[grid(i,j),grid(i,j+1),grid(i+1,j+1),grid(i+1,j)].map(([x,v])=>point(x,v,.006))
    s.g.quad(pts[0],pts[1],pts[2],pts[3],'#c9ae89',EXPOSED)
  }
  for(const i of [0,9])mark(grid(i,0),grid(i,17),.019,'#7e7567',.013)
  for(const j of [0,9,17])mark(grid(0,j),grid(9,j),.016,'#9d8a71',.014)
  for(const b of [5.116,8.768,12.42,16.072,19.724,23.376])mark([b<7?-36.591:-38.856,b],[-30.783,b])
  for(const a of [-37.013,-33.361])mark([a,7.186],[a,29.262])
  for(const a of [-32.767,-29.115,-25.463,-21.811,-18.159,-14.507]){
    const from=a<-29.5?35.255:a<-28?35.332:a<-20?39.262:39.428
    mark([a,from],[a,41.513])
  }
  mark([-44.396,38.115],[-24.16,38.115])
  for(const [x,v] of [[-36.687,38.223],[-25.47,36.956],[-15.582,40.475],[-15.582,41.216]]) {
    const y=height(x,v)
    s.post(x,y-.034,v,.233,.047,'#73726b',16,.233,ALUMINUM)
    s.post(x,y+.013,v,.191,.011,'#87867b',16,.191,ALUMINUM)
    for(const t of [-1,1])s.box(x+t*.124,y+.025,v,.016,.003,.052,graphite)
  }
  // The light pole at the outer end of the small flight is set on a
  // broad round concrete base. The actual campus lighting is separate.
  const x=-35.463,v=44.426,y=height(x,v)
  s.post(x,y-.083,v,.304,.262,'#aba18f',16,.29,FORMED)
  s.post(x,y+.177,v,.12,.093,'#565752',12,.12,ALUMINUM)
  s.post(x,y+.261,v,.083,4.187,graphite,12,.068,ALUMINUM)
  s.box(x,y+.721,v+.076,.084,.138,.023,'#4e5053',ALUMINUM)
  const plate=s.turn(x,v,-.151)
  plate.box(.048,y+2.322,0,.223,.549,.114,'#c8c6b9',ALUMINUM)
  plate.box(.048,y+2.321,.058,.202,.524,.012,'#dfdfd2',ALUMINUM)
  s.box(x+.123,y+4.324,v,.261,.097,.109,graphite,ALUMINUM)
  s.post(x+.355,y+4.132,v,.138,.471,'#535653',12,.138,ALUMINUM)
  s.post(x+.355,y+4.065,v,.13,.061,steel,12,.13,ALUMINUM)
  s.post(x+.355,y+4.577,v,.166,.037,graphite,12,.166,ALUMINUM)
}

export function brandywineCourt(g:Batch,_film?:Batch) {
  const s=new Section(g,diningGrid)
  const mark=courtPaving(s,lowerGrade)
  stairs(s)
  filterWalls(s)
  commons(s)
  gardenWalk(s)
  raisedBed(s)
  patio(s)
  entryPaving(s,mark)
}
