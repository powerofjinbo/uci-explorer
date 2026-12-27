import {ShapeUtils,Vector2} from 'three'
import {Section} from './construction'
import {EXPOSED,MULCH,PLAZA_PAVING,ALUMINUM,type Batch} from './mesh'
import {ecologyOneGrid,metric,outlineAt,type XY} from './surveySites'
import {oneRamp} from './ecologyOneRamp'
import {quarter} from './ecologyOnePlan'
import {bedOutlines,hedge,onePaving,rackY,rackPaving,terraceBeds,forecourt,treeWells,type SitePad} from './ecologyOneSite'
import {stands} from './plazaGarden'
import {parkedBike} from './fixtures'

const aggregate='#ad9b89',lip='#d7c5ab',earth='#855e40'

function grading(s:Section,p:SitePad){
  const {g,at}=s
  const colour=p.bed?earth:p===rackPaving?'#c8af94':'#b6a591'
  const height=(x:number,z:number)=>p.y+x*p.du+z*p.dv
  const m=p.bed?MULCH:PLAZA_PAVING
  if(!p.du&&!p.dv)g.cap(outlineAt(s.grid,p.path),[],p.y,colour,m)
  else{
    const faces=ShapeUtils.triangulateShape(p.path.map(([x,z])=>new Vector2(x,z)),[])
    const a=p.path.map(([x,z])=>at(x,height(x,z),z))
    for(const [i,j,k] of faces)g.tri(a[k],a[j],a[i],colour,m)
  }
  s.edges(p.path,(t,_j,d)=>{
    const [x,z]=metric(s.grid,t.grid.x,t.grid.z)
    const a=height(x,z),b=height(x+t.grid.c*s.grid.c*d+t.grid.s*s.grid.s*d,
      z+(t.grid.s*s.grid.c-t.grid.c*s.grid.s)*d)
    const at=t.at,lo=Math.min(a,b)-2.098
    g.quad(at(d,lo,0),at(d,b,0),at(0,a,0),at(0,lo,0),aggregate,EXPOSED)
    if(p===rackPaving){
      const cut=(x:number,h:number)=>at(x,h,-.032)
      g.quad(cut(d,b-.156),cut(d,b),cut(0,a),cut(0,a-.156),lip,EXPOSED)
      g.quad(at(0,a+.059,-.18),at(0,a+.059,.017),at(d,b+.059,.017),at(d,b+.059,-.18),lip,EXPOSED)
      g.quad(at(d,b-.043,.017),at(d,b+.059,.017),at(0,a+.059,.017),at(0,a-.043,.017),lip,EXPOSED)
      g.quad(at(0,a-.011,-.18),at(0,a+.059,-.18),at(d,b+.059,-.18),at(d,b-.011,-.18),lip,EXPOSED)
    }
  })
}

function planting(s:Section){
  function walls(outline:XY[],soil:number,top:number,w:number){
    s.g.cap(outlineAt(s.grid,outline),[],soil,earth,MULCH)
    s.edges(outline,(t,_i,d)=>{
      t.face(0,d,8.051,top-.038,0,aggregate,EXPOSED)
      t.turn(d,-w,Math.PI).face(0,d,soil-.037,top,0,'#8b7767',EXPOSED)
      t.box(d*.5,top-.03,-w*.5,d+.027,.06,w+.039,lip,EXPOSED)
      if(d>1.619)for(let u=1.568;u<d-.123;u+=1.586){
        t.face(u-.006,u+.006,8.452,top-.053,.009,'#806b59')
        t.lid(u-.006,u+.006,-w,0,top+.004,'#8e7a65')
      }
    })
  }
  bedOutlines.forEach((p,i)=>walls(p,terraceBeds[i].soil,terraceBeds[i].top,.216))
  walls(hedge,8.696,8.723,.096)
  for(let i=0;i<3;i++){
    const x=-21.383+i*1.024,z=42.32
    s.post(x,9.027,z,.111,.844,'#827265',8,.082)
  }
}

function rootCollars(s:Section){
  for(const [i,{u,v,r}] of treeWells.entries()){
    const level=(x:number,z:number)=>i<2?forecourt.y+forecourt.du*x+forecourt.dv*z:i===2?8.584:rackY(x,z)
    const pos=(a:number,d:number,h:number)=>{
      const x=u+Math.cos(a)*d,z=v+Math.sin(a)*d
      return s.at(x,h+level(x,z),z)
    }
    const n=32
    for(let j=0;j<n;j++){
      const a=j*2*Math.PI/n,b=(j+1)*2*Math.PI/n
      const run=(l:number,h:number,y:number,c:string,m:number,bias=0)=>
        s.g.quad(pos(a+bias,l,y),pos(b-bias,l,y),pos(b-bias,h,y),pos(a+bias,h,y),c,m)
      // Cast radial ribs leave small drainage slots above the soil.
      const k='#564b40'
      s.g.tri(pos(0,0,.017),pos(b,r,.017),pos(a,r,.017),'#533c2a',MULCH)
      run(r-.123,r,.069,lip,EXPOSED,.0012)
      run(r-.165,r-.122,.058,k,ALUMINUM)
      run(.394,r-.154,.044,'#3e3c33',ALUMINUM,.032)
      run(.361,.412,.054,k,ALUMINUM)
      s.g.quad(pos(a,r,-.092),pos(a,r,.069),pos(b,r,.069),pos(b,r,-.092),aggregate,EXPOSED)
      s.g.quad(pos(b,r-.122,.007),pos(b,r-.122,.069),pos(a,r-.122,.069),pos(a,r-.122,.007),k)
    }
  }
}

function bikeCourt(s:Section){
  const colour=['#315a6a','#852f28','#4e514f','#d8cfb7','#2e3a40']
  function row(u:number,v:number,theta:number,n:number,step:number,occupied:number[]){
    const t=s.turn(u,v,theta),a=Math.cos(theta),b=Math.sin(theta)
    const ground=(x:number)=>rackY(u+a*x,v+b*x)
    stands(t,n,step,ground)
    for(let i=0;i<occupied.length;i++){
      const j=occupied[i],x=(j-(n-1)*.5+.031)*step
      const [px,y,pz]=t.at(x,ground(x)+.01,.171)
      parkedBike(s.g,px,y,pz,t.grid.angle+quarter+.116*(i%2?1:-1),colour[(i+2*j)%colour.length])
    }
  }
  row(-31.208,50.124,0,7,.961,[2,5])
  row(-31.422,54.091,0,8,.952,[1,6])
  row(-31.384,55.83,0,8,.952,[4])
  row(-31.289,59.362,0,8,1.02,[1,5,6])
  row(-31.318,61.592,0,8,1.02,[2,7])
  row(-40.061,57.586,quarter,6,.923,[1,3])
  row(-23.323,57.628,quarter,6,.93,[1,3,4])
  // Flush pinkish repair patches around the footings.
  for(const [x,z] of [[-34.01,54.11],[-31.418,59.36],[-27.627,61.561],[-31.236,50.074]]){
    const {at,g}=s
    const a=(x:number,z:number)=>at(x,rackY(x,z)+.005,z)
    g.quad(a(x-.251,z-.263),a(x-.251,z+.235),a(x+.249,z+.235),a(x+.249,z-.263),'#ab816d',EXPOSED)
  }
}

export function oneCourt(g:Batch){
  const s=new Section(g,ecologyOneGrid)
  for(const p of onePaving)grading(s,p)
  planting(s)
  rootCollars(s)
  oneRamp(s)
  bikeCourt(s)
  const t=s.turn(-21.754,49.496,quarter)
  t.post(0,9.526,0,.131,.223,'#b92c19',10,.094)
  t.post(0,9.734,0,.084,.621,'#9f2e19',10,.092)
  t.post(0,10.353,0,.106,.154,'#b8351e',10,.074)
  t.post(0,10.502,0,.074,.064,'#c84331',10,.014)
  t.pipe([-.157,10.235,0],[.161,10.235,0],.057,'#9e271d',10)
  const plaque=s.turn(-24.094,45.72,-Math.PI*.52)
  plaque.post(0,9.273,0,.036,1.106,'#71645a',8,.032,ALUMINUM)
  plaque.box(0,10.41,0,.89,.345,.038,'#3d4137',ALUMINUM)
  for(let i=0;i<5;i++)plaque.face(-.302,.204+.144*(i%2),10.47-i*.041,10.481-i*.041,.024,'#e8dabc')
}

