import type {Inscriptions} from './craft'
import {Section} from './construction'
import {ALUMINUM,FORMED,GLASS,LOUVER,MEMBRANE,PRECAST,type Batch,type XYZ} from './mesh'
import {cast,metal,navy,trim,white} from './mpsFrame'
import {courtPaving} from './highBayPaving'
import {officeGuard,officeWalk} from './mpsOfficeWalk'
import {levels} from './mpsPlan'
import {mabOutline,mabWalls,mob,mobOutline,officeAngle} from './mpsOfficesPlan'
import {mpsGrid,type XY} from './surveySites'

const windowFrame='#5a676a',windowPane='#425d66',stone='#d4cab7',shade='#a9a299',panel='#e2dfd5'
const base=-7.012
const fan='#5b6466',screen='#b9b8ac'

function membrane(s:Section,line:XY[],y:(x:number,z:number)=>number,lo:number){
  const roof=([x,z]:XY):XYZ=>s.at(x,y(x,z),z)
  const [x,z]=line.reduce(([x,z],[a,b])=>[x+a/line.length,z+b/line.length],[0,0])
  const mid=roof([x,z])
  for(let i=0;i<line.length;i++){
    const p=line[i],q=line[(i+1)%line.length],a=roof(p),b=roof(q)
    s.g.tri(mid,b,a,panel,MEMBRANE)
    s.g.quad(a,b,s.at(q[0],lo,q[1]),s.at(p[0],lo,p[1]),trim,PRECAST)
  }
}
function plant(n:Section,w:number,d:number,top:number,columns:number,near:boolean){
  n.block(-w/2,w/2,top>3?3.49:.116,top,-d/2,d/2,screen,ALUMINUM)
  if(!near)return
  n.face(-w*.45,w*.45,top-.72,top-.094,d/2+.01,metal,LOUVER,columns)
  for(const k of [-1,1])for(let i=0;i<columns;i++){
    const u=w*((i+.5)/columns-.5)
    n.post(u,top-.012,k*d*.25,Math.min(w/columns,d/2)*.331,.051,fan,8)
  }
}

function windows(n:Section,w:number,h:number,count:number,near:boolean,high=2.531,opening?:number){
  n.face(.121,w-.121,h+.795,h+high,.014,windowPane,GLASS,count)
  if(!near)return
  for(let i=0;i<=count;i++){
    const u=.122+(w-.244)*i/count
    n.box(u,h+(high+.782)*.5,.052,.082,high-.744,.105,windowFrame)
  }
  for(const a of [.782,high-.433,high])
    n.box(w*.5,h+a,.054,w-.161,.064,.097,windowFrame)
  // The sill projects slightly beyond the door glass. Break it at the jambs.
  const sill=(a:number,b:number)=>n.block(a,b,h+.685,h+.772,.006,.184,trim,PRECAST)
  if(opening===undefined)sill(.046,w-.046)
  else{
    sill(.046,opening-1.198)
    sill(opening+1.198,w-.046)
  }
}
function door(n:Section,u:number,h:number,label:string,text?:Inscriptions){
  n.face(u-1.19,u+1.19,h,h+2.657,.162,windowFrame)
  for(const sign of [-1,1]){
    const a=u+sign*.55
    n.face(a-.527,a+.527,h+.137,h+2.188,.183,'#354f5c',GLASS)
    if(text)n.box(u+sign*.141,h+1.112,.219,.045,.517,.068,trim)
  }
  n.face(u-1.076,u+1.076,h+2.254,h+2.59,.184,navy)
  text?.put(n.at(u,h+2.423,.203),n.grid.angle,label,1.913,.211,white)
}
// Drainage falls on the triangular office roof. Stations are fractions
// of the distance from each garage column line to the outer corner.
// The two low strips either side of the plant are visible in the laser returns.
const falls=[
  [0,3.815,3.857,3.792,3.83,3.832,3.78,3.701,3.65,3.716],
  [.138,3.732,3.678,3.624,3.735,3.799,3.744,3.586,3.509,3.541],
  [.298,3.535,3.477,3.557,3.773,3.734,3.71,3.641,3.538,3.486],
  [.471,3.655,3.626,3.672,3.678,3.747,3.696,3.655,3.664,3.685],
  [.67,3.59,3.562,3.516,3.524,3.558,3.545,3.495,3.501,3.565],
  [.829,3.543,3.572,3.526,3.572,3.58,3.574,3.567,3.555,3.53],
]
function artsRoof(s:Section){
  const [u,v]=mabOutline.at(-1)!,tip:XYZ=[u,3.712,v]
  const points=mabOutline.slice(0,-1)
  const grid=falls.map(([t,...row])=>points.map(([x,z],i):XYZ=>[x+t*(u-x),row[i],z+t*(v-z)]))
  // Exposed underside of the canopy over the level 3 landing.
  const soffit=s.at(-28.79,3.179,37.192)
  function edge(a:XYZ,b:XYZ){
    s.g.tri(soffit,s.at(a[0],3.179,a[2]),s.at(b[0],3.179,b[2]),stone,FORMED)
    s.g.quad(s.at(...a),s.at(...b),s.at(b[0],3.179,b[2]),s.at(a[0],3.179,a[2]),trim,PRECAST)
  }
  for(const [i,row] of grid.entries()){
    const next=grid[i+1]
    for(let j=1;j<row.length;j++){
      const a=row[j-1],b=row[j],c=next?.[j]??tip
      s.g.tri(s.at(...a),s.at(...c),s.at(...b),panel,MEMBRANE)
      if(next)s.g.tri(s.at(...a),s.at(...next[j-1]),s.at(...c),panel,MEMBRANE)
      if(!i)edge(a,b)
    }
    edge(next?.[0]??tip,row[0])
    edge(row.at(-1)!,next?.at(-1)??tip)
  }
}
function artsPlant(s:Section,near:boolean){
  // Rounded screen on the triangular roof, concentric with the measured
  // returns of the lower rim. Pad heights differ across the enclosure.
  const r=15.458,N=near?32:19
  const corner=(i:number):XY=>[-28.865-r*Math.cos(i),30.658+r*Math.sin(i)]
  for(let i=0;i<N;i++){
    const a=-.172+3.287*i/N,b=-.172+3.287*(i+1)/N
    const [x,z]=corner(a),[u,v]=corner(b)
    const n=s.turn(x,z,Math.atan2(v-z,u-x)),w=Math.hypot(u-x,v-z)
    n.face(0,w,3.541,5.635,0,screen,LOUVER)
    n.turn(0,0,Math.PI).face(-w,0,3.541,5.635,.547,shade,LOUVER)
    n.lid(-.004,w+.004,-.562,.019,5.642,trim)
    if(near)n.box(0,4.598,.039,.074,2.119,.117,metal)
  }
  for(const [u,v,t,w,d,y,cols] of [
    [-34.905,34.247,.77,3.416,2.659,6.334,2],[-30.342,35.713,-.017,3.793,2.583,5.929,2],
    [-25.557,42.512,.782,3.484,2.676,5.876,2],[-37.601,37.314,.824,2.41,1.326,5.829,1],
  ])plant(s.turn(u,v,t),w,d,y,cols,near)
  // The two narrow returns are higher beside the parking structure,
  // with long horizontal branches below the tops of the air handlers.
  s.block(-33.948,-31.745,3.63,5.414,30.146,32.719,panel,ALUMINUM)
  s.block(-30.834,-29.946,3.63,5.236,30.399,34.454,panel,ALUMINUM)
  s.turn(-24.416,40.431,.753).block(-.93,.94,3.702,5.091,-.927,.855,panel,ALUMINUM)
  s.turn(-32.478,39.328,.751).block(-.793,.793,3.68,6.265,-.546,.618,screen,ALUMINUM)
  // Short return behind the eastern rack. The garage canopy projects
  // over this screen but a separate horizontal top is visible below.
  s.turn(-17.661,32.212,.11).block(-2.211,2.411,3.627,5.588,-.408,.49,screen,LOUVER)
  if(near)for(const [a,b,c,d,h,w] of [
    [-34.64,35.74,-31.291,38.863,4.305,.997],[-38.57,37.812,-40.166,35.781,4.278,.942],
    [-26.38,42,-32.479,38.011,4.251,1.042],[-23.561,40.463,-28.582,35.956,4.246,.881],
    [-30.811,34.625,-31.245,30.82,4.457,.716],[-36.712,40.326,-31.393,35.133,4.317,.879],
    [-32.584,41.726,-27.799,37.602,4.153,.961],
  ])s.run(a,b,c,d,h,w,.419,screen,ALUMINUM)
  // Paired upright panels stand above the screen on each triangular rack.
  for(const [u,v,a,h] of [[-40.45,35.712,-.69,8.147],[-20.509,36.459,-.857,7.751]]){
    const n=s.turn(u,v,a),back=u< -30?-1.973:-1.694
    for(const x of [-1.264,1.264]){
      n.box(x,(3.592+h)/2,0,.095,h-3.592,.122,metal)
      n.box(x,h-.763,.063,.619,1.547,.438,panel)
      if(near)n.pipe([x,h-1.52,0],[0,3.572,back],.056,metal,4)
    }
    n.box(0,h-1.52,0,2.721,.136,.119,metal)
    n.pipe([-1.264,h-1.476,0],[0,h-1.476,back],.055,trim,4)
    n.pipe([1.264,h-1.476,0],[0,h-1.476,back],.055,trim,4)
    n.box(0,(3.585+h)/2-.691,back,.086,h-4.957,.099,metal)
  }
}

export function mesaArts(g:Batch,text?:Inscriptions){
  const s=new Section(g,mpsGrid)
  // The perimeter follows the old fan-shaped garage. Both diagonal
  // facades face the sunken garden, one with brises-soleil, one with a
  // raised gallery and the entry on the same level as the Mesa Road gate.
  s.edges(mabWalls[0],(n,i,w)=>{
    n.face(0,w,base-.32,3.433,0,stone,FORMED)
    if(i===mabWalls[0].length-3){
      // The CTSA floor directory puts Dance at the bridge landing.
      door(n,w/2,levels[2]-.022,'DEPARTMENT OF DANCE',text)
      n.lid(.109,w-.113,.018,.481,levels[2]-.003,trim)
    }
    const sw=i===mabWalls[0].length-1
    const ne=i===mabWalls[0].length-2
    if(!sw&&!ne)return
    for(const [j,y] of [base,levels[1],levels[2]].entries()){
      const start=sw?6.14:.165
      const entry=ne&&j!==2?w-(j?3.778:2.139):undefined
      windows(n.turn(start),w-start,y,sw?21:19,!!text,2.531,entry===undefined?undefined:entry-start)
      n.box(w*.5,y+2.948,.043,w,.496,.097,cast,PRECAST)
      if(sw){
        n.block(start,w-.13,y+2.651,y+2.772,-.028,1.256,trim,PRECAST)
        if(text)for(let k=0;k<22;k++){
          const a=start+(w-start-.13)*k/21
          n.box(a,y+2.867,.671,.071,.481,1.202,metal)
        }
      }
      if(entry!==undefined)door(n,entry,y,j?'DEAN’S OFFICE':'STUDENT AFFAIRS',text)
    }
    if(!text)return
    for(let k=0;k<(sw?22:20);k++){
      const a=sw?6.14+(w-6.273)*k/21:.18+(w-.34)*k/19
      if(ne&&(Math.abs(a-w+3.778)<1.29||Math.abs(a-w+2.139)<1.29))continue
      n.box(a,-1.489,.172,.115,11.057,.19,metal)
      n.box(a,4.116,.172,.145,.725,.21,trim)
    }
  })
  artsRoof(s)
  artsPlant(s,!!text)
}
export function mesaOffice(g:Batch,text?:Inscriptions){
  const s=new Section(g,mpsGrid)
  courtPaving(s,officeWalk)
  for(const line of officeGuard){
    for(let i=1;i<line.length;i++){
      const [x,y,z]=line[i-1],[u,h,v]=line[i]
      const n=s.turn(x,z,Math.atan2(v-z,u-x)),w=Math.hypot(u-x,v-z)
      if(line===officeGuard[0])n.block(-.022,w+.022,-8.791,y+.094,-.097,.097,stone,FORMED)
      for(const k of text?[.207,.704,1.041]:[1.041])
        n.pipe([0,y+k,0],[w,h+k,0],k>1?.046:.025,windowFrame,4)
      const count=text?Math.ceil(w/1.713):1
      for(let j=0;j<count;j++)
        n.box(j*w/count,y+(h-y)*j/count+.517,0,.064,1.063,.071,windowFrame)
      if(i===line.length-1)n.box(w,h+.517,0,.064,1.063,.071,windowFrame)
    }
  }
  s.edges(mobOutline,(n,i,w)=>{
    n.face(0,w,-8.282,-.236,0,stone,FORMED)
    if(i<2||i>4)return
    for(const [j,y] of [base,levels[1]].entries()){
      const entry=i===2&&!j?w-2.72:undefined
      windows(n,w,y,i===3?17:10,!!text,2.396,entry)
      n.block(.01,w-.01,y+2.581,y+3.185,-.042,.133,cast,PRECAST)
      if(entry!==undefined)door(n,entry,y,'MESA OFFICE BUILDING',text)
    }
  })
  const roof=mobOutline.slice(2,6)
  membrane(s,roof,(x,z)=>.287-.01572*((x-71.49)*Math.cos(officeAngle)+(z+11.644)*Math.sin(officeAngle)), -.241)
  const inside=[...mobOutline.slice(0,3),...mobOutline.slice(5)]
  membrane(s,inside,(_x,z)=>.388+.005*z,-.255)
  const screenLine:XY[]=[inside[0],mob(-.131,-5.931),mob(-.136,.091),mob(-.398,26.944),
    mob(-.403,29.661),inside[5]]
  s.edges(screenLine,(n,i,w)=>{
    if(i===5)return
    n.face(0,w,.266,3.084,0,screen,LOUVER)
    n.turn(0,0,Math.PI).face(-w,0,.266,3.084,.422,shade,LOUVER)
    n.lid(-.008,w+.008,-.433,.008,3.093,trim)
    if(text)for(let j=0;j<w;j+=1.571)n.box(j,1.715,.021,.091,2.743,.116,metal)
  })
  for(const [x,z,w,d,y] of [[68.022,-12.878,4.159,3.848,1.463],[70.281,-5.969,2.711,2.901,2.924],
    [72.516,5.698,3.44,2.852,2.898],[74.916,9.094,2.267,2.901,1.758]]){
    plant(s.turn(x,z,officeAngle),w,d,y,2,!!text)
  }
}
