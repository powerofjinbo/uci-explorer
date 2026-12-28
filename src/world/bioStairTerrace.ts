import type {Section} from './construction'
import type {CourtGrade} from './highBayGrade'
import {ALUMINUM,CERAMIC,CONCRETE,EXPOSED,SANDED,type XYZ} from './mesh'
import {cap} from './trevorCourtPaving'
import {aisle,balconyLine,lowerBedEdge,parkBank,parkBankY,broad,broadRails,park,parkRails,riserNorth,riserSouth,
  roofBack,stepX,stepY,tables,tileFaces,windowApron,treeBed,treePits,stands,standRows} from './bioStairNorth'
import {cavern} from './bioStairCavern'

type Rail=(s:Section,x:number,a:number,b:number,h:number,y:number,
  anchors:number[],foot:(p:number)=>number,extension?:number)=>void

function stairs(s:Section,f:CourtGrade,rail:Rail){
  const joint='#6c6966'
  for(const list of [broad,park]){
    const up=list===broad
    const stations=up?broadRails:parkRails
    for(const k of list){
      const dx=stepX(k,1)-k.a
      for(let i=0;i<k.n;i++){
        const x=stepX(k,i),y=stepY(k,i)+(up?0:(k.low-k.high)/k.n)
        const a=up?riserNorth+.052:roofBack+.095,b=up?riserSouth-.052:balconyLine(x)-.087
        const p=x+(up?.024:-.127)
        s.lid(p,p+.103,a,b,y+.004,'#e8e4d7',SANDED)
        s.lid(p+.011,p+.024,a,b,y+.006,joint)
        if(up){
          for(const z of [-75.423,-72.422,-69.421])s.lid(x+.135,x+dx-.003,z-.005,z+.005,y+.004,'#ada491')
          s.g.quad(s.at(x-.002,y-.035,b),s.at(x-.002,y-.019,b),
            s.at(x-.002,y-.019,a),s.at(x-.002,y-.035,a),'#8c8579')
        }
      }
      for(const z of stations){
        const anchors=k.n<=9?[k.a+dx*1.57,k.b-dx*1.53]:[k.a+dx*2.5,k.b-dx*2.51]
        rail(s.turn(0,z,-Math.PI/2),0,k.a-(up?dx:0),k.b+(up?0:dx),k.low,k.high,
          anchors,u=>f.level(u,z)!)
      }
    }
  }
  for(const v of [riserNorth+.068,riserSouth-.068]){
    let previous:XYZ=[-5.19,5.861,v]
    for(const k of broad){
      for(const next of [[k.a-.127,k.low+.157,v],[k.b,k.high+.154,v]] as XYZ[]){
        cap(s,previous,next,.143,.382,'#c0b5a5',EXPOSED)
        cap(s,[previous[0],previous[1]+.018,v],[next[0],next[1]+.018,v],.161,.044,'#dcd1bc')
        previous=next
      }
    }
  }
}

// The survey shows a red half-ring across the foot of the stairs. The
// band follows the fall in the apron, with short cross-joints in the arc.
function apron(s:Section,f:CourtGrade){
  // End before the sunken landing's edge. Even a few centimetres
  // past it raises a corner of this inlay to the top of the bed.
  const x=-5.262,v=(riserNorth+riserSouth)*.5
  const point=(t:number,r:number,h=.005):XYZ=>{
    const u=x-r*Math.sin(t),z=v-r*Math.cos(t)
    return [u,f.level(u,z)!+h,z]
  }
  const r=6.121,w=.559,n=64
  for(let i=0;i<n;i++){
    const a=i*Math.PI/n,b=(i+1)*Math.PI/n
    const inner=point(a,r-w),outer=point(a,r)
    s.g.quad(s.at(...inner),s.at(...outer),s.at(...point(b,r)),
      s.at(...point(b,r-w)),i%4?'#a5715a':'#ac7b61',EXPOSED)
    cap(s,point(a,r-w,.007),point(a,r,.007),.009,0,'#845b49',SANDED)
  }
  for(const z of [-80.157,riserNorth,-75.375,-72.53,-69.381,riserSouth,-62.102]){
    const end=Math.abs(z-v)>r?x-.05:x-Math.sqrt(r*r-(z-v)**2)
    const xs=[-14.847,-11.81,-8.763,-6.988].filter(u=>u<end)
    xs.push(end)
    const line=(u:number):XYZ=>[u,f.level(u,z)!+.005,z]
    for(let i=1;i<xs.length;i++)cap(s,line(xs[i-1]),line(xs[i]),.013,0,'#998f7d')
  }
  // Cap the two separate wall tops beside the lower stair. The
  // retaining wall drops away towards the last bicycle rack.
  for(const row of [[-87.052,-83.922,-80.157,riserNorth-.013],
      [riserSouth+.013,-65.48,-63.35,-61.843]]){
    const point=(v:number):XYZ=>{
      const x=lowerBedEdge(v)
      return [x+.057,f.level(x+.028,v)!+.069,v]
    }
    for(let i=1;i<row.length;i++)cap(s,point(row[i-1]),point(row[i]),.161,.157,'#c8bba6',EXPOSED)
  }
  const x0=-9.332,z0=-69.918,y=f.level(x0,z0)!
  s.post(x0,y-.024,z0,.291,.047,'#5e5548',18,.291,SANDED)
  s.post(x0,y+.018,z0,.252,.012,'#4c473e',18)
  for(let j=-2;j<=2;j++)s.box(x0+j*.066,y+.032,z0,.024,.009,.349,'#837969')
  const curb=(u:number,z:number):XYZ=>[u,f.level(u,z)!+.096,z]
  const tree=treeBed
  for(const u of [tree.x,tree.u])
    cap(s,curb(u,tree.a),curb(u,tree.b),.118,.178,'#b2a791',EXPOSED)
  for(const z of [tree.a,tree.b])
    cap(s,curb(tree.x,z),curb(tree.u,z),.124,.178,'#b2a791',EXPOSED)
  // Inverted-U stands along the wall below the new planting pocket.
  for(const u of stands)for(const z of standRows){
    const y=f.level(u,z)!,color='#626668'
    for(const d of [-1,1]){
      const X=u+d*.352,t=f.level(X,z)!
      s.post(X,t-.012,z,.083,.028,'#767778',8,.083,ALUMINUM)
      s.post(X,t+.011,z,.028,y+.69-t,color,8,.028,ALUMINUM)
      let p:XYZ=[X,y+.7,z]
      for(let j=1;j<=4;j++){
        const a=j*Math.PI/8
        const q:XYZ=[u+d*(.251+.101*Math.cos(a)),y+.7+.101*Math.sin(a),z]
        s.pipe(p,q,.027,color,6);p=q
      }
    }
    s.pipe([u-.251,y+.801,z],[u+.251,y+.801,z],.027,color,6)
  }
}

// Fine two-inch tiles are grouped in nine-by-nine panels. The darker
// movement joints line up with both sides of the square tree pockets.
function terrace(s:Section,f:CourtGrade){
  for(const {a,b,c} of tileFaces){
    s.g.tri(s.at(...a),s.at(...b),s.at(...c),'#c8bba9',CERAMIC)
    s.g.mapUV(...[a,b,c].flatMap(([x,,v])=>[(x-11.233)*1.513/.4572,(v+78.19)*1.478/.4572]))
  }
  const band=(x:number,z:number,X:number,Z:number,w=.288,h=.005,color='#878374')=>{
    const n=Math.ceil(Math.hypot(X-x,Z-z)/.739)
    const p=(i:number):XYZ=>{
      const u=x+(X-x)*i/n,v=z+(Z-z)*i/n
      const y=f.level(u,v)
      if(y===undefined)throw RangeError('Tile border beyond the court')
      return [u,y+h,v]
    }
    for(let i=1;i<=n;i++)cap(s,p(i-1),p(i),w,0,color,EXPOSED)
  }
  for(const u of [11.233,13.065,17.637,19.465,24.037,25.866,27.695,
    32.267,34.096,38.668,40.497,45.069,46.898,48.724]){
    const a=u<23.39?-87.03:-83.143,b=u<20.314?-54.55:roofBack-.18
    band(u,a,u,b)
  }
  for(const v of [-80.019,-78.19,-66.517,-64.688]){
    band(aisle+.01,v,49.956,v)
  }
  for(const v of [-85.88,-83.889,-59.01,-57.182]){
    band(aisle+.01,v,v< -72?23.341:20.173,v)
  }
  // Return the retaining edge from the red tile colonnade around
  // the two shoulders. Leave the upper stair landing clear.
  for(const [a,b] of [[-87.052,riserNorth],[riserSouth,-57.615]]){
    const wall=(v:number)=>v>=riserSouth?
      Math.max(8.22,aisle-(aisle-8.22)*(v-riserSouth)/1.22):aisle
    for(let j=0;j<6;j++){
      const p=(i:number):XYZ=>{
        const v=a+(b-a)*i/6,x=wall(v)
        return [x,f.level(x+.094,v)!+.085,v]
      }
      cap(s,p(j),p(j+1),.156,.429,'#b5a992',EXPOSED)
    }
  }
  const tint='#ad9f87'
  for(const [u,v] of treePits){
    const y=f.level(u,v)!+.021
    s.lid(u-.819,u+.819,v-.819,v+.819,y,'#675442',EXPOSED)
    for(const k of [-1,1]){
      s.box(u+k*.832,y,v,.092,.081,1.746,tint,SANDED)
      s.box(u,y,v+k*.832,1.593,.081,.092,tint,SANDED)
    }
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const k=i*8+j
      const x=u+(i-3.5)*.192+.04*Math.sin(k*2.89)
      const z=v+(j-3.5)*.192+.034*Math.sin(k*4.205)
      const r=.091+.024*Math.cos(k*1.44)
      if((x-u)**2+(z-v)**2<.085)continue
      const t=['#79604b','#645346','#9d8973','#887d68','#584e49','#7c6857','#948a79'][k%7]
      s.post(x,y-.015,z,r,.066+.023*Math.cos(k*2.03),t,5,r*.589,SANDED)
    }
  }
}

// Three cast arc seats on bent tubular steel frames. The narrower
// foot on the inside of each seat returns to the underside of the top.
function table(t:Section,y:number,tone:string){
  const legs='#484541',rim='#af9b87'
  t.post(0,y+.707,0,.461,.045,tone,24,.457,SANDED)
  t.post(0,y+.663,0,.195,.046,legs,10,.195,ALUMINUM)
  t.post(0,y+.536,0,.019,.133,legs,6,.019,ALUMINUM)
  for(let i=0;i<3;i++){
    const q=t.turn(0,0,i*2.094395)
    const at=(a:number,r:number,h:number)=>q.at(r*Math.sin(a),y+h,r*Math.cos(a))
    const seat=(j:number)=>{
      const a=Math.abs(j)
      const edge=Math.sign(j)*(a===5?.401:a===4?.391:a*.12)
      const round=a===5?.037:a===4?.012:0
      const inner=.684+round,outer=.976-round
      return [at(edge,inner,.46),at(edge,outer,.46),at(edge,outer,.418),at(edge,inner,.418)]
    }
    let p=seat(-5)
    q.g.quad(p[3],p[2],p[1],p[0],tone,SANDED)
    for(let j=-4;j<=5;j++){
      const v=seat(j)
      q.g.quad(p[0],p[1],v[1],v[0],tone,SANDED)
      q.g.quad(p[3],v[3],v[2],p[2],rim,SANDED)
      q.g.quad(p[2],v[2],v[1],p[1],tone,SANDED)
      q.g.quad(v[3],p[3],p[0],v[0],tone,SANDED)
      p=v
    }
    q.g.quad(p[2],p[3],p[0],p[1],tone,SANDED)
    for(const x of [-.209,.209])q.post(x,y-.022,.794,.015,.449,legs,6,.015,ALUMINUM)
    const arm:XYZ[]=[[0,y+.704,.211],[0,y+.66,.255],[0,y+.604,.286],
      [0,y+.36,.409],[0,y+.318,.448],[0,y+.299,.503],
      [0,y+.299,.72],[0,y+.316,.764],[0,y+.359,.788],[0,y+.423,.799]]
    for(let j=1;j<arm.length;j++)q.pipe(arm[j-1],arm[j],.022,legs,6)
  }
}

function parkWall(s:Section){
  const border=[[28.776,balconyLine(28.776)],...parkBank]
  const p=(i:number,h:number):XYZ=>{
    const [u,v]=border[i]
    return [u,parkBankY(u,v)+h,v]
  }
  for(let i=1;i<border.length;i++){
    cap(s,p(i-1,.065),p(i,.065),.163,2.126,'#b2a792',EXPOSED)
    cap(s,p(i-1,.125),p(i,.125),.207,.083,'#d0c4aa')
  }
}

export function bioTerrace(s:Section,f:CourtGrade,rail:Rail,film?:Section){
  stairs(s,f,rail)
  apron(s,f)
  terrace(s,f)
  tables.forEach(([x,z],i)=>table(s.turn(x,z,i===1?.043:i===2?-.149:.557*i),f.level(x,z)!,
    ['#cfb39d','#c9ab94','#b5a799','#e1c5ab','#caaaa0'][i%5]))
  for(const {a,b,c} of windowApron)
    s.g.tri(s.at(...a),s.at(...b),s.at(...c),'#c7beae',CONCRETE)
  parkWall(s)
  cavern(s,f,film)
}
