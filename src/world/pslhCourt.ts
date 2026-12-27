import {Section} from './construction'
import {ALUMINUM,EXPOSED,LECTURE_PAVING,MULCH,SANDED,type Batch,type XYZ} from './mesh'
import {pslhGrid} from './surveySites'
import {beds,eastSteps,lowSteps,outerWalk,plates,sideWalk} from './pslhSite'
import {bronze} from './pslhCast'

function levels(s:Section){
  const g=s.g
  for(let j=0;j<plates.length;j++)for(let i=0;i<plates[j].length;i++){
    const q=plates[j][i]
    if(!q)continue
    const {a,b,c,d,north,east,south,west,ground}=q
    const A=s.at(a,north,c),B=s.at(b,east,c),C=s.at(b,south,d),D=s.at(a,west,d)
    const color=ground==='planting'?'#564436':ground==='step'?'#a79b83':ground==='court'?'#b9ab91':'#c6bca8'
    const mode=ground==='planting'?MULCH:ground==='slab'?LECTURE_PAVING:EXPOSED
    g.tri(A,D,B,color,mode)
    g.tri(B,D,C,color,mode)
    // One shared riser or skirt at each break in grade. There is no
    // geometry underneath coplanar tiles for the indirect light to hit.
    const edge=(p:XYZ,r:XYZ,low?:number,last?:number)=>{
      if(low!==undefined&&last!==undefined&&low>=p[1]-.001&&last>=r[1]-.001)return
      const l:XYZ=[p[0],Math.min(p[1]-.001,low??p[1]-.445),p[2]]
      const e:XYZ=[r[0],Math.min(r[1]-.001,last??r[1]-.445),r[2]]
      g.quad(l,p,r,e,'#a99a84',EXPOSED)
    }
    const L=plates[j][i-1],R=plates[j][i+1],U=plates[j-1]?.[i],V=plates[j+1]?.[i]
    edge(A,B,U?.west,U?.south)
    edge(B,C,R?.north,R?.west)
    edge(C,D,V?.east,V?.north)
    edge(D,A,L?.south,L?.east)
  }
}

function raisedBeds(s:Section){
  // Caps are continuous, but the kerb below them is cast in panels.
  for(const p of beds){
    const a=p.a+.091,b=p.b-.091,v=p.v+.091,d=p.d-.091
    for(const [x,z,w,r] of [[a,v,b-a,0],[b,d,b-a,Math.PI],[b,v,d-v,Math.PI/2],[a,d,d-v,-Math.PI/2]]){
      const t=s.turn(x,z,r)
      const ledge=r===0||r===Math.PI?.091:-.091
      t.block(-ledge,w+ledge,13.765,p.rim-.046,-.088,.088,'#b7ad96',EXPOSED)
      t.block(-ledge,w+ledge,p.rim-.046,p.rim,-.092,.092,'#d4c7b1',SANDED)
      const n=Math.ceil(w/2.57)
      for(let j=1;j<n;j++){
        t.box(w*j/n,p.rim-.261,-.091,.01,.437,.007,'#796f60')
        t.box(w*j/n,p.rim+.001,0,.008,.002,.18,'#948675')
      }
    }
  }
  // A slotted uplight appears in the middle bed at the edge of the shade.
  const y=beds[1].soil,u=26.07,v=-1.88
  s.post(u,y-.053,v,.471,.183,'#b5af9f',24,.422,EXPOSED)
  s.post(u,y+.126,v,.305,.017,'#483f3a',24,.305,ALUMINUM)
  for(let i=-4;i<=4;i++){
    const offset=i*.062
    s.box(u+offset,y+.147,v,.018,.034,2*Math.sqrt(.091-offset*offset),'#696458',ALUMINUM)
  }
}

function rails(s:Section){
  const rail=(t:Section,f:typeof lowSteps)=>{
    const h=f.height+.89,l=f.end+.89
    const pipe=(a:XYZ,b:XYZ)=>t.pipe(a,b,.026,bronze,9)
    pipe([-.421,h,.0],[.019,h,.0])
    pipe([.019,h,.0],[f.last-f.edge,l,.0])
    pipe([f.last-f.edge,l,.0],[f.last-f.edge+.342,l,.0])
    for(const [x,y] of [[-.421,h],[f.last-f.edge+.342,l]]){
      pipe([x,y-.9,.0],[x,y,.0])
      t.post(x,y-.901,.0,.064,.037,bronze,10)
    }
  }
  for(const x of [14.814,outerWalk-.163])rail(s.turn(x,lowSteps.edge,Math.PI/2),lowSteps)
  for(const z of [sideWalk[0]+.085,sideWalk[1]-.086])rail(s.turn(eastSteps.edge,z),eastSteps)
}

export function lectureCourt(g:Batch){
  const s=new Section(g,pslhGrid)
  levels(s)
  raisedBeds(s)
  rails(s)
}
