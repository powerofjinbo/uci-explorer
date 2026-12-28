import type {Section} from './construction'
import {ARTS_PAVING,ASPHALT,CONCRETE,EXPOSED,MOWN,MULCH,SANDED,type XYZ} from './mesh'
import type {Finish} from './studentGradeField'
import type {MallGrade} from './humanitiesMallGrade'
import {fromKrieger} from './humanitiesMallPlan'

const paving:Record<Finish,[string,number]>={
  walk:['#c9bcaa',CONCRETE],stone:['#c5b7a5',EXPOSED],red:['#a67d70',ARTS_PAVING],
  curb:['#c2b59f',SANDED],road:['#859553',MOWN],stall:['#57565a',ASPHALT],
  earth:['#70543e',MULCH],gutter:['#a48e7b',EXPOSED],step:['#a59c91',CONCRETE],
}

type Band=[axis:0|2,position:number,width:number,color:string]
const limestone='#c9b8a1',clay='#a97c6d'
const origin=fromKrieger([-46.9392,2.062])
const plaza:Band[]=[],avenue:Band[]=[],panels:Band[]=[]
for(const axis of [0,2] as const){
  for(let i=-42;i<=31;i++)panels.push([axis,1.814*i,.018,'#7f6c5f'])
  for(let i=-30;i<=7;i++){
    const x=origin[axis/2]+3.6576*i
    for(const dx of [-.19,.19])plaza.push([axis,x+dx,.09,limestone])
  }
}
for(const u of [-5.09,-1.575,1.51,4.31])avenue.push([0,u,.164,limestone])
for(const v of [0,2.94,6.029,8.963,11.97,14.985,17.98,21.01,24.04,27.06,30.08,33.124,36.15,
  39.17,42.19,45.239]){
  avenue.push([2,v,v===0?.231:.088,limestone])
}
for(const u of [-2.005,1.959])avenue.push([0,u,.078,limestone])

// Clip each contrasting band to the triangle carrying it. On a crest the
// two halves then share a vertex exactly beneath the joint of the paving.
function clip(poly:XYZ[],axis:0|2,k:number,upper:boolean){
  const out:XYZ[]=[]
  for(let j=0;j<poly.length;j++){
    const a=poly[j],b=poly[(j+1)%poly.length]
    const m=a[axis]-k,n=b[axis]-k
    if(upper?m>=0:m<=0)out.push(a)
    if(m*n<0){
      const t=m/(m-n)
      out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t])
    }
  }
  return out
}
function joints(s:Section,a:XYZ,b:XYZ,c:XYZ,panel:boolean){
  const low=[Math.min(a[0],b[0],c[0]),0,Math.min(a[2],b[2],c[2])]
  const high=[Math.max(a[0],b[0],c[0]),0,Math.max(a[2],b[2],c[2])]
  for(const [axis,p,w,tint] of panel?panels:high[2]<46.1?avenue:plaza){
    if(p+w/2<=low[axis]||p-w/2>=high[axis])continue
    const poly=clip(clip([a,b,c],axis,p-w/2,true),axis,p+w/2,false)
    const at=([x,y,z]:XYZ)=>s.at(x,y+(axis===0?.004:.0052),z)
    for(let k=2;k<poly.length;k++){
      const [x,,z]=poly[0],[u,,v]=poly[k-1],[j,,h]=poly[k]
      if(Math.abs((u-x)*(h-z)-(v-z)*(j-x))>1e-7)
        s.g.tri(at(poly[0]),at(poly[k-1]),at(poly[k]),tint,EXPOSED)
    }
  }
}
const key=([u,h,v]:XYZ)=>Math.round(u*1e4)+','+Math.round(v*1e4)+','+Math.round(h*1e4)
export function surface(s:Section,f:MallGrade){
  const boundary=new Map<string,[XYZ,XYZ,Finish]>()
  const edge=(a:XYZ,b:XYZ,k:Finish)=>{
    const x=key(a),z=key(b)
    if(!boundary.delete(z+';'+x))boundary.set(x+';'+z,[a,b,k])
  }
  for(const {a,b,c,finish:k} of f.faces){
    if(k!=='step'){
      const [color,m]=paving[k]
      const high=Math.max(a[2],b[2],c[2])
      const tint=k==='red'&&high>=46.1?clay:k==='stone'&&high>72?'#b29983':color
      s.g.tri(s.at(...a),s.at(...b),s.at(...c),tint,m)
      if(k==='red'||k==='gutter')joints(s,a,b,c,k==='gutter')
    }
    edge(a,b,k)
    edge(b,c,k)
    edge(c,a,k)
  }
  const side=(a:XYZ,b:XYZ,d:number,finish:Finish)=>{
    const at=([x,y,z]:XYZ,h=0)=>s.at(x,y-h,z)
    const [tint,m]=paving[finish]
    s.g.quad(at(a),at(b),at(b,d),at(a,d),tint,m)
    s.g.quad(at(b),at(a),at(a,d),at(b,d),tint,m)
  }
  // Keep the two sides of a drop distinct. The terrain sits below the
  // lower flight even when its neighbour is a full storey higher.
  for(const [a,b,k] of boundary.values()){
    if(k==='step')continue
    const d=k==='earth'?1.42:k==='stall'||k==='road'?1.12:.83
    side(a,b,d,k==='road'||k==='earth'?'earth':'curb')
  }
  for(const {a,b,drop,finish} of f.edges)side(a,b,drop,finish)
}
