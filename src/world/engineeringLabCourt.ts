import { Section } from './construction'
import { ALUMINUM, BOND, MOWN, SANDED, type Batch, type XYZ } from './mesh'
import { courtPaving } from './highBayPaving'
import { engineeringLabGrid, type XY } from './surveySites'
import { depth, maroon, metal } from './engineeringLabPlan'
import { field, hedge, jointV, lawns, outside, padEdge, treeWell, wedge, westEdge } from './engineeringLabSite'
import { timberStairs } from './engineeringLabStairs'
import { labEquipment } from './engineeringLabEquipment'

type Line=ReturnType<typeof courtPaving>
const dark='#454442'
const atGrade=(x:number,v:number)=>field.level(x,v)!

function bikeLoop(s:Section,x:number,z:number){
  const t=s.turn(x,z,Math.PI/2),y=atGrade(x,z)
  t.post(0,y-.042,0,.049,.969,'#393c39',8)
  t.post(0,y-.007,0,.117,.049,dark,9)
  const point=(i:number):XYZ=>[.285*Math.cos(i*Math.PI/9),y+.671+.285*Math.sin(i*Math.PI/9),0]
  for(let i=0;i<18;i++)t.pipe(point(i),point(i+1),.019,dark,5)
}

function brick(s:Section,a:XY,b:XY,shared=false){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1])
  const t=s.turn(...a,Math.atan2(b[1]-a[1],b[0]-a[0]))
  t.block(0,l,11.428,12.559,-.097,.097,'#a95f49',BOND,l/.384,8)
  t.block(0,l,12.559,12.612,-.115,.115,'#b4715a')
  const n=Math.ceil(l/1.784)
  for(let i=shared?1:0;i<=n;i++)t.post(i*l/n,12.599,0,.017,.192,metal,6)
  t.pipe([0,12.786,0],[l,12.786,0],.022,'#bbb8a8',7)
}

function entrance(s:Section,line:Line){
  const {x,u,z,v}=wedge
  brick(s,[x,z],[u,v])
  brick(s,[u,v],[u,-depth],true)
  brick(s,[x,-23.438],[x,-19.464])
  const t=s.turn(x,-19.464,Math.PI/2)
  for(const p of [.024,1.098])t.box(p,12.372,0,.052,.993,.076,maroon)
  for(let i=0;i<5;i++)t.box(.566,12.247+.133*i,0,1.059,.043,.057,maroon)
  t.box(.566,12.071,0,1.062,.302,.06,maroon)
  t.box(.566,12.853,0,1.134,.065,.072,maroon)
  t.box(.966,12.639,.054,.089,.076,.112,dark)
  for(const [x,z] of [[-18.893,-28.248],[-18.893,-30.825]])bikeLoop(s,x,z)
  line([hedge.x,hedge.z],[hedge.u,hedge.z],.065,'#bdaf97',.009)
  line([x,-27.591],[1.012,-27.591],.053,'#b9ae9c',.008)
  line([5.791,-27.591],[21.419,-27.591],.053,'#b9ae9c',.008)
  for(const u of [-32.713,-30.124,-21.747,-19.107])
    line([u,-33.948],[u,-18.386])
  for(const z of [-32.459,-30.118,-27.601,-25.067,-22.558,-20.433]){
    const {u,v,r}=treeWell
    const w=r+.067
    if(Math.abs(z-v)>w)line([westEdge+.021,z],[-18.634,z])
    else{
      const len=Math.sqrt(w*w-(v-z)**2)
      line([westEdge+.021,z],[u-len,z])
      line([u+len,z],[-18.621,z])
    }
  }
  for(let j=0;j<13;j++){
    const x=-17.276+j*3.041
    if(x>=2.2&&x<5)continue
    line([x,-27.581],[x,-24.497])
  }
  for(const x of [19.844,22.317,24.752,27.189,29.626,32.063,34.498])
    line([x,x<22?-24.458:-21.493],[x,-18.374])
  for(const z of [-32.365,-30.892,-29.426])line([2.581,z],[4.183,z])
  for(const [x,z] of [[-31.815,-21.172],[-20.115,-30.71],[29.014,-20.283]]){
    const h=atGrade(x,z)
    s.post(x,h-.038,z,.372,.051,'#938a7b',16)
    s.post(x,h+.013,z,.324,.012,'#72665a',16)
    for(let j=0;j<6;j++)s.box(x+(j-2.5)*.072,h+.027,z,.021,.009,.443,'#5d5349')
  }
}

function retaining(s:Section){
  for(let j=1;j<outside.length;j++){
    const z=outside[j-1],v=outside[j]
    const a=padEdge(z),b=padEdge(v)
    const y=atGrade(a,z),h=atGrade(b,v)
    const n=Math.ceil(Math.hypot(a-b,z-v)/1.743)
    for(let i=0;i<n;i++){
      const x=a+(b-a)*i/n,w=z+(v-z)*i/n,l=y+(h-y)*i/n
      s.box(x,l+.552,w,.072,1.132,.083,'#79786c',ALUMINUM)
    }
    for(const t of [.213,.629,1.096])
      s.pipe([a,y+t,z],[b,h+t,v],.033,'#858478',7)
    s.run(a,z,b,v,(y+h)/2+.064,.217,.219,'#c2b59f',SANDED)
  }
  const a=outside[outside.length-1],x=padEdge(a)
  s.box(x,atGrade(x,a)+.544,a,.073,1.105,.075,'#79786c',ALUMINUM)
  const line=[westEdge,-33.558,-30.64,-27.58,-23.42,-20.132,-17.3]
  for(let j=1;j<line.length;j++){
    const a=line[j-1],b=line[j]
    s.pipe([a,atGrade(a,jointV)+.032,jointV],[b,atGrade(b,jointV)+.032,jointV],.083,'#bfb199',4)
  }
}

function parking(s:Section,line:Line){
  const white='#d2c9a7'
  const paint=(a:XY,b:XY,w=.096)=>line(a,b,w,white,.011)
  for(let j=0;j<6;j++){
    const x=2.876+2.626*j
    paint([x,34.089],[x,38.79])
    paint([x-.477,34.089],[x+.48,34.089])
    paint([x-.494,38.79],[x+.5,38.79])
  }
  for(const p of [2.788,.392])paint([p,33.219],[p,38.788])
  for(let i=0;i<7;i++){
    const x=.392,z=33.27+i*.9,d=Math.min(2.396,z-33.264)
    if(d>.015)paint([x,z],[x+d,z-d],.086)
  }
  paint([.391,38.794],[2.789,38.794])
  paint([1.494,38.793],[2.788,37.501],.086)
  paint([2.336,38.792],[2.788,38.331],.086)
  for(const x of [3.1,15.312])line([x,32.85],[x,39.59],.025,'#454143')
  for(const z of [30.134,33.473,36.584,39.725])line([-35.323,z],[-19.117,z],.024,'#86796b')
  for(const x of [-33.289,-30.211,-27.114,-24.056,-20.973])
    line([x,33.579],[x,42.106],.021,'#877b70')
  for(const z of [19.135,22.144,25.157,28.205,31.089]){
    line([-23.022,z],[2.617,z],.021,'#817568')
    if(z<24.57)line([15.529,z],[30.54,z],.02,'#877c70')
  }
  for(const x of [33.175,35.629,38.085])line([x,-16.812],[x,13.917],.023,'#8f8375')
  for(const z of [-14.224,-11.145,-8.069,-5.018,-1.967,1.069,4.117,7.164,10.213,13.256,16.312])
    line([30.736,z],[padEdge(z)-.259,z],.02,'#85796b')
  for(const [x,z] of [[11.971,39.15],[20.186,21.716],[-.193,23.113],[-25.064,36.43]]){
    const y=atGrade(x,z)
    s.box(x,y+.004,z,.661,.059,.583,'#797367')
    for(let i=0;i<7;i++)s.box(x+(i-3)*.079,y+.035,z,.042,.013,.493,dark)
  }
}

export function engineeringLabCourt(g:Batch){
  const s=new Section(g,engineeringLabGrid),line=courtPaving(s,field)
  for(const {a,b,c} of lawns)s.g.tri(s.at(...a),s.at(...b),s.at(...c),'#839752',MOWN)
  entrance(s,line)
  timberStairs(s)
  retaining(s)
  parking(s,line)
  labEquipment(s)
}
