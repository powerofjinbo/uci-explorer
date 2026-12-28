import {Section} from './construction'
import {ALUMINUM,EXPOSED,TILES,type Batch,type XYZ} from './mesh'
import {courtPaving} from './highBayPaving'
import {eastRise} from './ehSite'
import {rockwellGrid} from './surveySites'
import {rockwellField as field} from './rockwellSite'
import {backSteps,backZ,brick,dining,lowEdge,palm,sign,sill,west} from './rockwellCoreGrade'
import {bedZ,hallX,landingX,lowWall,rampX,serviceX,turnX} from './rockwellLowerGrade'
import {rockwellFurnishings} from './rockwellFurnishings'

const ash='#b8ad99',trim='#d3c6ab',steel='#7c8280'
const y=(u:number,v:number)=>field.level(u,v)!

function paving(s:Section){
  const mark=courtPaving(s,field),g=s.g
  // The lower approach has a field of buff tile and a regular set of
  // dark inserts. Reuse the exact slope breaks for the inlaid bricks.
  for(const {a,b,c,finish} of field.faces){
    if(finish!=='step')continue
    g.tri(s.at(...a),s.at(...b),s.at(...c),'#c9bdab',TILES)
    g.mapUV(a[0],a[2],b[0],b[2],c[0],c[2])
  }
  const p=(u:number,v:number)=>s.at(u,y(u,v)+.006,v)
  for(let i=0;i<21;i++){
    const v=backZ+.159+i*.308
    const end=v<lowWall?rampX:v<bedZ?serviceX:v<sill?turnX:-18.141
    for(let x=west+.231+(i%2)*.25;x<end-.114;x+=.502){
      if((x> -37.41&&x< -37.097)||(x> -32.913&&x< -32.634))continue
      g.quad(p(x-.113,v-.073),p(x-.113,v+.073),p(x+.113,v+.073),p(x+.113,v-.073),'#898376',EXPOSED)
    }
  }
  for(const u of [-37.232,-32.76,-30.724,-27.06,-23.386,-19.624]){
    const z=u>serviceX?bedZ:u>rampX?lowWall:backZ
    mark([u,z+.012],[u,25.086],.058,'#9a897b')
  }
  for(const v of [18.26,21.98,24.763])
    mark([west+.02,v],[v>21?-18.235:rampX-.019,v],.069,'#b7ab94',.009)
  for(const [a,b,c,d] of [palm,dining,sign]){
    for(const u of [a,b])mark([u,c],[u,d-.031],.104,'#bdb2a3')
    for(const v of [c,d])mark([a+.02,v],[b-.02,v],.099,'#bdb2a3')
  }
  // Drain covers and a contrasting aggregate band below the canopy.
  mark([5.773,5.759],[5.773,25.12],.357,'#d0cabc',.006)
  mark([5.791,20.74],[26.965,20.74],.248,'#d3cbbd',.009)
  for(const x of [7.486,10.644,13.802,16.96,20.118,23.276,26.434])
    mark([x,20.792],[x,25.126],.019,'#7b7870',.012)
  for(const z of [22.878,24.744])mark([3.794,z],[26.881,z],.021,'#837d73',.011)
  for(const [x,z] of [[6.253,22.183],[6.91,21.62],[7.319,22.24],[11.484,12.302],[-32.041,22.149]]){
    s.post(x,y(x,z)-.034,z,.169,.047,'#524b43',12)
    s.post(x,y(x,z)+.012,z,.144,.003,'#655547',12)
  }
  for(const [x,z] of [[9.282,23.05],[13.204,12.326],[-30.648,19.154]]){
    const h=y(x,z)
    s.box(x,h+.001,z,.478,.017,.438,'#494b4b')
    for(let i=-4;i<=4;i++)s.box(x+i*.05,h+.011,z,.027,.008,.399,steel,ALUMINUM)
  }
  // Crosswalk strips stop where the planting strip starts.
  for(let i=0;i<18;i++){
    const v=4.034+i*.574
    mark([west+.067,v],[-37.455,v],.314,'#ddd8c9')
  }
  for(let u=-28.95;u<26;u+=2.966)mark([u,-10.698],[u,lowEdge-.024])
}

function walls(s:Section){
  // A short low parapet backs the stage door. Two taller L-shaped
  // retaining walls step up towards the upper landing.
  function face(x:number,u:number,z:number,lo:number,h:number){
    // Project the exposed face past the grade skirt to avoid sharing
    // its plane at the foot of a raised bed.
    s.block(x,u,lo,h,z-.231,z+.012,ash,EXPOSED)
    s.block(x-.014,u+.011,h-.027,h+.039,z-.25,z+.028,trim,EXPOSED)
    const bays=Math.ceil((u-x)/2.387)
    for(let j=1;j<bays;j++){
      const at=x+(u-x)*j/bays
      s.face(at-.008,at+.008,lo,h-.031,z+.017,'#877d70')
    }
  }
  function end(x:number,z:number,lo:number,h:number){
    const v=brick(x)
    s.block(x-.109,x+.109,lo,h,v,z-.22,ash,EXPOSED)
    s.block(x-.127,x+.129,h-.026,h+.031,v,z-.235,trim,EXPOSED)
  }
  face(rampX,serviceX,lowWall,9.916,10.761)
  face(serviceX-.109,turnX,bedZ,10.041,11.287)
  end(serviceX,bedZ,10.132,11.287)
  face(turnX-.109,landingX,sill,10.226,12.591)
  end(turnX,sill,10.236,12.591)
  end(landingX,sill,11.087,12.591)
  face(landingX,hallX(21.813),sill,11.051,12.784)
  // Paper notices on the short return visible from the brick plaza.
  const a=s.turn(turnX-.112,sill-.268,Math.PI/2)
  for(const [u,v,w,h,c] of [
    [-.14,11.52,.213,.337,'#d2cdbf'],[-.388,11.968,.231,.32,'#b4b5ac'],
    [-.613,11.399,.328,.212,'#438392'],[-.81,11.787,.206,.266,'#dfdaca'],
    [-.664,12.089,.205,.194,'#afb5b0'],
  ] as const)a.face(u-w/2,u+w/2,v,v+h,.006,c)
  for(const [x,z] of [[-35.273,17.829],[-30.235,17.806]]){
    const h=y(x,z)
    s.box(x,h+.286,z,.416,.702,.322,ash,EXPOSED)
    s.box(x,h+.436,z+.161,.267,.183,.027,'#514a3d')
    s.box(x,h+.415,z+.175,.139,.044,.016,'#e1c693')
  }
}

// Metal handrails run parallel to the concrete flight noses. Extend
// the ends over the level landings and return them to the posts.
function rail(t:Section,d:number,a:number,b:number,h:number,end:number){
  const finish=(x:number)=>h+(end-h)*(x-a)/(b-a)
  const r=(x:number,y:number):XYZ=>[x,y+.883,d]
  const bar=(p:XYZ,q:XYZ)=>t.pipe(p,q,.024,steel,7)
  const gap=(b-a)/Math.ceil((b-a)/1.451)
  for(let u=a;u<=b+.001;u+=gap)bar([u,finish(u)-.133,d],r(u,finish(u)))
  bar(r(a,h),r(b,end))
  for(const [u,y,k] of [[a,h,-1],[b,end,1]]){
    bar(r(u,y),r(u+.302*k,y))
    bar(r(u+.302*k,y),r(u+.302*k,y-.113))
    bar(r(u+.302*k,y-.113),r(u,y-.193))
  }
}
function steps(s:Section){
  for(const [a,b,h,end,n] of eastRise){
    const x=hallX(a),u=hallX(b)
    rail(s,sill+.145,x,u,h+.063,end+.061)
    for(let i=0;i<n;i++){
      const left=x+(u-x)*i/n
      s.lid(left+.018,left+.068,sill+.021,25.102,h+(end-h)*(i+1)/n+.004,'#8b8174')
    }
  }
  const [a,b,c,d,lo,hi,n]=backSteps
  for(let j=0;j<n;j++){
    const v=c+(d-c)*j/n,h=lo+(hi-lo)*(j+1)/n
    s.lid(a+.031,b-.031,v+.019,v+.055,h+.005,'#887f74')
    for(const x of [a-.043,b+.043])s.box(x,h-.073,v+(d-c)/n*.5,.106,.336,(d-c)/n,'#bdb09c',EXPOSED)
  }
  rail(s.turn(0,0,Math.PI/2),-a+.043,c,d,lo+.081,hi+.046)
}

export function rockwellCourt(g:Batch){
  const s=new Section(g,rockwellGrid)
  paving(s)
  walls(s)
  steps(s)
  rockwellFurnishings(s)
}
