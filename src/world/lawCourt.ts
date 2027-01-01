import {Section} from './construction'
import {tube} from './cohenTheatreRoof'
import {courtPaving} from './highBayPaving'
import {ALUMINUM,CLIPPED_HEDGE,EXPOSED,LIGHT,MULCH,SAIL,SANDED,type Batch,type XYZ} from './mesh'
import {lawGrid} from './surveySites'
import {cafe,umbrella} from './terraceFurniture'
import {raked} from './phoenixSteel'
import {channelLetters} from './studentLetters'
import {floor} from './lawPlan'
import {ink,metal} from './lawWindows'
import {eastStairs,eastTables,field,lights,mainHi,patio,picnic,planter,plateau,pots,streetShades,rim,roadN,roadS,stairY,verge,wallRadius,
  wallX,wallZ,westSide,westStairs,type Flight} from './lawSite'

const stucco='#e2dccf',stone='#c2b7a9',blue='#17549e',rail='#e1e0d4'

function approach(s:Section,flights:Flight[],west:boolean){
  for(const [a,b,h,y,n] of flights){
    const sides=(x:number)=>west?[westSide(x),rim(x)]:[roadN,roadS]
    for(let i=0;i<n;i++){
      const x=a+i*(b-a)/n,[l,r]=sides(x)
      s.lid(x-.066,x-.012,l+.062,r-.062,h-(h-y)*i/n+.005,'#918c80')
    }
    for(let i=0;i<2;i++){
      const z=west?sides(i?b:a)[i]+(i?-.21:.21):sides(a)[i]+(i?-.159:.159)
      const line:XYZ[]=[[a-.32,h,z],[a-.32,h+.864,z],[a-.257,h+.941,z],[a,h+.941,z],
        [b-.062,y+.941,z],[b+.186,y+.941,z],[b+.254,y+.871,z],[b+.254,y+.032,z]]
      tube(s,line,.032,rail,6)
      for(const [x,top] of [[a-.32,h],[b+.254,y]])s.post(x,top-.018,z,.071,.075,metal,7,.054,ALUMINUM)
    }
  }
}

function gardenStair(s:Section){
  approach(s,eastStairs,false)
  approach(s,westStairs,true)
  for(const [v,j] of [[roadN,-1],[roadS,1]]){
    const hedgeZ=v+j*.993
    for(const [i,[a,b,h,y]] of eastStairs.entries()){
      const next=eastStairs[i+1]?.[0]??48.079
      const x=i?a:mainHi-.381
      raked(s,x,b,h+.356,y+.356,v,.235,1.03,stone,SANDED)
      s.box((b+next)/2,y+.161,v,next-b,.389,.235,stone,SANDED)
      const lamp=s.turn(a+.192,v-j*.125,j>0?Math.PI:0)
      lamp.face(-.091,.091,h+.034,h+.186,0,'#fff0cf',LIGHT)
      for(const [l,r] of [[x,b],[b,next]]){
        const height=(x:number)=>verge(x)+.447+.154*Math.max(0,1-(x-39)/5)
        raked(s,l,r,height(l),height(r),hedgeZ,1.447,.853,'#617532',CLIPPED_HEDGE)
      }
    }
  }
  for(const [x,z] of [[-28.12,-15.533],[-23.176,-16.079],[-18.674,-16.714],
    [-13.617,-16.326],[-10.706,-14.235],[-10.819,-26.648],[.485,-14.654],[4.485,-14.715],[4.495,-18.981]]){
    const y=stairY(x)
    s.post(x,y-.012,z,.822,.03,'#68584b',12,.822,MULCH)
    for(let j=0;j<12;j++){
      const theta=(j+.5)*Math.PI/6
      s.turn(x,z,theta).face(-.224,.224,y+.022,y+.051,.797,'#aba092',EXPOSED)
    }
  }
}

// Surveyed retaining wall at the parking approach. The lettering follows
// the arc, as in the photograph of the Law and Education monument.
function westWall(s:Section){
  const angle=1.173,n=29
  const at=(a:number,d:number,y:number)=>s.at(wallX-(wallRadius+d)*Math.cos(a),y,wallZ-(wallRadius+d)*Math.sin(a))
  const top=(a:number)=>7.623-.244*a
  for(let i=1;i<=n;i++){
    const a=(i-1)*angle/n,b=i*angle/n
    for(const j of [-1,1]){
      const x=j>0?b:a,z=j>0?a:b
      s.g.quad(at(x,j*.108,5.05),at(z,j*.108,5.05),at(z,j*.108,top(z)),at(x,j*.108,top(x)),stucco,SANDED)
    }
    s.g.quad(at(a,.108,top(a)),at(a,-.108,top(a)),at(b,-.108,top(b)),at(b,.108,top(b)),stucco)
  }
  const x=wallX-wallRadius
  s.block(x-.108,x+.108,5.426,top(0),wallZ,12.139,stucco,SANDED)
  for(let i=1;i<planter.length;i++){
    const [a,b,y]=planter[i-1],[x,z,h]=planter[i]
    const f=s.turn(a,b,Math.atan2(z-b,x-a)),w=Math.hypot(x-a,z-b)
    raked(f,-.02,w+.02,y,h,0,.209,2.38,stucco,SANDED)
    raked(f,-.03,w+.03,y+.024,h+.024,0,.242,.045,metal,SANDED)
    if(i<planter.length-2){
      raked(f,0,w,y+.364,h+.364,.707,1.016,1.533,'#455c2e',CLIPPED_HEDGE)
      raked(f,0,w,y+.21,h+.21,1.638,1.016,1.648,'#59703a',CLIPPED_HEDGE)
    }
  }
  const lettering=(a:number,w:number,name:string)=>channelLetters(s.turn(wallX,wallZ,Math.PI/2+a),name,
    w,6.721,.334,wallRadius+.113,ink,'#353847','#221f23',.035,0,false,6,true)
  lettering(.396,1.05,'LAW')
  lettering(.277,2.925,'EDUCATION')
  const dot=s.turn(wallX,wallZ,Math.PI/2+.362)
  dot.pipe([0,6.878,wallRadius+.111],[0,6.878,wallRadius+.153],.034,ink,8)
}

function canopy(s:Section){
  // A narrow pitched blue cover appears beside the entrance in the
  // 2026 orthophoto. Its ridge height is estimated from the post shadow.
  const t=s.turn(35.672,-22.421,Math.PI/2),p=t.at,r=2.944,w=1.627
  const blue='#1c5fa3',high=6.751,edge=5.923
  for(const j of [-1,1]){
    const x=j*r,z=j*w
    for(const k of [-1,1])t.post(x*.952,3.356,k*w*.9,.044,edge-3.346,metal,6)
    const a=p(-x,high,0),b=p(-x,edge,z),c=p(x,edge,z),d=p(x,high,0)
    t.g.quad(a,b,c,d,blue,SAIL)
    t.g.quad(d,c,b,a,'#386da5',SAIL)
    t.face(-x,x,edge-.161,edge,z,blue,SAIL)
    t.run(-r,z,r,z,edge-.146,.047,.054,metal,ALUMINUM)
    for(const k of [-1,1])t.pipe([x,edge,k*w],[x,high,0],.023,metal,4)
  }
  t.run(-r,0,r,0,high,.077,.058,metal,ALUMINUM)
}

function furniture(s:Section){
  for(const [x,z] of patio){
    umbrella(s,x,floor,z,1.385,.223,blue,0,false,2.563)
    cafe(s,x,floor,z,.292)
  }
  for(const [x,z] of picnic){
    const f=s.turn(x,z,.012)
    f.post(0,floor,0,.113,.743,'#494848',7)
    f.post(0,floor+.735,0,.64,.061,'#555252',12)
    for(const j of [-1,1]){
      f.box(0,floor+.469,j*.896,1.219,.057,.33,'#514e49')
      f.pipe([0,floor+.219,0],[0,floor+.44,j*.906],.061,'#53504d',6)
    }
  }
  for(const [x,z] of lights){
    s.post(x,floor,z,.11,.8,metal,8)
    s.post(x,floor+.8,z,.106,.141,'#fff1cf',8,.106,LIGHT)
    s.post(x,floor+.941,z,.112,.096,metal,8,.026,ALUMINUM)
  }
  for(const [x,z] of streetShades)
    umbrella(s,x,plateau(x),z,1.335,.291,'#b4bfbc',0,false,2.571)
  for(const [x,z] of [...eastTables,...streetShades]){
    const y=plateau(x)
    s.post(x,y,z,.077,.764,'#6a6b60',6)
    s.post(x,y+.755,z,.486,.049,metal,10)
    for(let j=0;j<3;j++){
      const f=s.turn(x,z,j*Math.PI*2/3+.184)
      f.pipe([0,y+.222,0],[0,y+.421,.756],.038,'#60625f',5)
      f.post(0,y+.418,.756,.236,.049,'#52585a',7)
    }
  }
  for(const [x,z] of pots){
    const y=plateau(x)
    s.post(x,y,z,.477,.587,'#ada190',10,.641,SANDED)
    s.post(x,y+.537,z,.653,1.107,'#4d682c',9,.874,CLIPPED_HEDGE)
    s.post(x,y+1.632,z,.871,.326,'#577030',9,.517,CLIPPED_HEDGE)
  }
  canopy(s)
}

export function lawCourt(g:Batch){
  const s=new Section(g,lawGrid)
  courtPaving(s,field)
  for(let i=0;i<=16;i++){
    const x=-13.217+i*3.048
    s.lid(x-.009,x+.009,-22.93,-10.846,plateau(x)+.005,'#999081')
  }
  for(let i=0;i<5;i++)for(const [x,y] of [[-15.45,27.14],[27.14,mainHi]]){
    const z=-22.637+i*2.896
    s.g.quad(s.at(x,plateau(x)+.005,z),s.at(x,plateau(x)+.005,z+.021),
      s.at(y,plateau(y)+.005,z+.021),s.at(y,plateau(y)+.005,z),'#999081')
  }
  // Square paving insets are aligned to the clipped corners of the stair.
  for(const x of [-10.367,2.104]){
    const f=s.turn(x,-16.84,Math.PI/4)
    for(const j of [-1,1]){
      f.lid(-2.464,2.464,2.482*j-.297,2.482*j+.297,floor+.008,'#d2c5b0',EXPOSED)
      f.lid(2.482*j-.297,2.482*j+.297,-2.173,2.173,floor+.008,'#d2c5b0',EXPOSED)
    }
  }
  westWall(s)
  gardenStair(s)
  furniture(s)
}
