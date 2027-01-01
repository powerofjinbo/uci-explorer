import {Section} from './construction'
import type {Inscriptions} from './craft'
import {courtPaving} from './highBayPaving'
import {ALUMINUM,BUFF_BLOCK,GLASS,LIGHT,SANDED,type Batch} from './mesh'
import {healthTwoGrid} from './surveySites'
import {healthTwoRoof} from './healthTwoRoof'
import {arcade,pavement} from './healthTwoSite'
import {a,b,back,columns,d,door,east,north,porch,recess,soffit,south,west} from './healthTwoPlan'
import {curtain,side} from './continuingGlass'

const stone='#b9a078',stucco='#edeae2',sill='#dbdad3',rust='#a75138',glass='#55737a'
type Slot=[number,number,number,number,number?]
// The opening centres are rectified from the two long elevations in
// Eric Owen Moss Architects' UCI Central Housing Office photographs.
// The building is now SHC II. No 1988 use or address signs are fitted.
function wall(s:Section,f:Section|undefined,start:number,end:number,h:(u:number)=>number,
  split:number,list:Slot[]){
  let left=start
  const panel=(x:number,u:number,y:number,top:number)=>{
    if(u-x<.001)return
    if(y<split)s.face(x,u,y,Math.min(split,top),0,stone,BUFF_BLOCK)
    if(top>split)s.face(x,u,Math.max(y,split),top,0,stucco,SANDED)
  }
  // Leave the sloped head independent of the level window sills.
  const full=(x:number,u:number,lo:number)=>{
    if(u-x<.001)return
    const p=s.at
    if(lo<split)panel(x,u,lo,split)
    const base=Math.max(lo,split),tint=stucco
    if(base<Math.min(h(x),h(u)))s.g.quad(p(x,base,0),p(u,base,0),p(u,h(u),0),p(x,h(x),0),tint,SANDED)
  }
  for(const [x,u,y,top,kind=0] of list){
    full(left,x,3.461)
    panel(x,u,3.461,y)
    if(kind===2){
      const at=(v:number,z:number)=>s.at(v,z,v===(x+u)*.5?-.533:-.026)
      for(const [r,t] of [[x,(x+u)/2],[(x+u)/2,u]]){
        s.g.quad(at(r,y),at(t,y),at(t,top),at(r,top),glass,GLASS,2)
      }
      s.box((x+u)/2,(top+y)/2,-.493,.076,top-y,.114,sill,ALUMINUM)
      s.lid(x,u,-.544,0,y,sill,ALUMINUM)
      s.lid(u,x,-.544,0,top,sill,ALUMINUM)
    }else{
      const door=kind===1,n=door?2:Math.max(1,Math.round((u-x)/1.119))
      curtain(s,f,x,u,y,top,n,{inset:.111,depth:1.283,doors:door?[0]:[],hue:glass,
        splits:door?[y+2.415]:top-y>1.3?[y+.213]:[]})
      if(!door)s.block(x-.042,u+.042,y-.098,y,-.089,.092,sill,ALUMINUM)
    }
    if(kind===3){
      const e=top+.987
      panel(x,u,top,e)
      const r=(x+u)*.5
      panel(x,r-.426,e,e+.226);panel(r+.426,u,e,e+.226)
      curtain(s,f,r-.426,r+.426,e,e+.226,1,{inset:.106,depth:.562})
      full(x,u,e+.226)
    }else full(x,u,top)
    left=u
  }
  full(left,end,3.461)
}

function front(s:Section,f:Section|undefined){
  const face=(v:number)=>s.turn(0,v),film=(v:number)=>f?.turn(0,v)
  wall(face(recess),film(recess),north,porch,soffit,6.309,[
    [-26.61,-24.52,5.666,7.496],[-23.337,-22.23,5.763,7.487],
    [-20.663,-16.742,5.939,7.738],[-14.62,-12.472,6.176,7.951],
    [-10.344,-7.631,6.338,8.247],[-6.779,-4.114,6.414,8.523],
  ])
  wall(face(west),film(west),porch,21.524,soffit,7.833,[
    [-.741,.494,7.252,8.742],[1.991,3.196,7.251,8.745],
    [door[0],door[1],6.549,9.072,1],[7.443,9.134,7.346,8.906],
    [10.452,11.894,7.365,8.94],[13.492,15.06,7.509,9.044],
    [18.951,20.574,7.526,9.07],
  ])
  s.turn(porch,0,side).face(recess,west,4.881,soffit(porch),0,stone,BUFF_BLOCK)
  const p=s.at
  s.g.quad(p(21.524,5.075,west),p(south,5.075,west),p(south,soffit(south),west),
    p(21.524,soffit(21.524),west),stone,BUFF_BLOCK)
  // The canopy stands on three pairs of rust-coloured pipe columns.
  // Its northernmost support leans away from the masonry end wall.
  columns.forEach(([x,z],i)=>{
    const h=soffit(x),y=arcade(x)-.086,u=i===0?x-.614:x
    s.pipe([u,y,z],[x,h,z],.192,rust,10)
    for(const t of [.244,.789]){
      const p=u+(x-u)*t,w=y+(h-y)*t
      s.post(p,w,z,.216,.048,'#93412f',10)
    }
    if(f)s.lid(x+.392,x+.227,z-.097,z+.097,h-.031,'#fff5dc',LIGHT)
  })
  s.box(4.795,9.077,west+.132,2.087,.066,.388,sill,ALUMINUM)
}

function parking(s:Section,f:Section|undefined){
  const t=s.turn(0,east,Math.PI),g=f?.turn(0,east,Math.PI)
  const h=(x:number)=>Math.min(a(-x,east),b(-x,east)),hip=(x:number)=>d(-x,east)
  wall(t,g,-south,-24.95,h,8.129,[])
  wall(t,g,-24.95,-21.494,hip,8.129,[[-24.102,-21.978,9.069,11.081]])
  wall(t,g,-21.494,-2.693,h,7.968,[
    [-21.037,-19.989,7.408,8.808,3],[-18.064,-16.698,7.301,8.693,3],
    [-14.848,-13.439,7.169,8.571,3],[-11.572,-10.284,7.035,8.478,3],
    [-8.942,-7.746,6.959,8.398,3],
  ])
  wall(t,g,-1.036,20.206,h,7.54,[
    [2.672,3.906,7.031,8.482,3],[5.64,6.945,6.995,8.423],
    [8.643,9.913,6.868,8.35],[10.623,13.566,9.075,11.378,2],
    [14.213,15.522,6.792,8.297],[17.13,18.395,6.77,8.167,3],
  ])
  wall(t,g,20.206,26.637,hip,7.408,[[25.015,26.247,6.423,7.938]])
  wall(t,g,26.637,-north,h,7.381,[[27.693,28.83,6.37,7.842,3]])
  wall(s.turn(0,back,Math.PI),f?.turn(0,back,Math.PI),-2.693,-1.036,x=>d(-x,back),
    7.864,[[-2.655,-1.065,6.555,9.008,1]])
  for(const [x,sign] of [[1.036,-1],[2.693,1]]){
    const q=s.turn(x,0,sign*side)
    q.face(sign===1?east:-back,sign===1?back:-east,5.76,9.184,0,stucco,SANDED)
  }
  // Low returns in front of the recessed east door describe a newer
  // hood extending beyond the 1988 facade.
  s.block(-.726,4.528,8.892,9.039,-9.132,east,stucco,ALUMINUM)
  for(const x of [-.651,4.452])s.box(x,7.78,-9.034,.079,2.357,.079,sill,ALUMINUM)
}

function ends(s:Section){
  const p=s.at
  const slope=(x:number,z:number,v:number,y:number,h:number)=>{
    const u=x===north?z:v,w=x===north?v:z
    s.g.quad(p(x,3.286,u),p(x,3.286,w),
      p(x,x===north?h:y,w),p(x,x===north?y:h,u),stone,BUFF_BLOCK)
  }
  slope(north,east,recess,a(north,east),a(north,recess))
  const ridge=(3.677-.08446*south)/(-.65909)
  slope(south,east,ridge,b(south,east),b(south,ridge))
  slope(south,ridge,west,a(south,ridge),a(south,west))
  const t=s.turn(north,0,side)
  t.face(-3.419,-2.221,6.035,8.893,.025,glass,GLASS)
  t.box(-2.821,7.004,.068,1.241,.058,.063,sill)
}
export function healthTwo(g:Batch,text?:Inscriptions,glass?:Batch){
  const s=new Section(g,healthTwoGrid),f=glass&&new Section(glass,healthTwoGrid)
  healthTwoRoof(s,!!(text||glass))
  front(s,f)
  parking(s,f)
  ends(s)
}

export function healthTwoCourt(g:Batch){
  const s=new Section(g,healthTwoGrid)
  const stripe=courtPaving(s,pavement,()=>true)
  for(const u of [-26.977,-24.323,-21.625,-18.934,-16.182,-13.531,-10.847,-8.12,-5.41,
    -2.718,-.873,1.612,4.05,6.594,9.146,11.693,14.223,16.788,19.301]){
    stripe([u,-14.201],[u,-9.593],.076,'#d7cfb3',.015)
  }
  for(const u of [-2.58,-2.068,-1.556]){
    for(const v of [-14.13,-12.629,-11.11])stripe([u,v],[u+.53,v+.499],.083,'#e4e0c5',.019)
  }
  for(const v of [3.637,5.746]){
    for(let j=0;j<6;j++){
      const u=-11.098+j*1.487,y=pavement.level(u,v)!
      s.box(u,y+.454,v,.048,.932,.048,'#959392',ALUMINUM)
      if(j===5)continue
      const h=pavement.level(u+1.487,v)!
      for(const t of [.459,.897])s.pipe([u,y+t,v],[u+1.487,h+t,v],.028,'#afb1ae',4)
    }
  }
}
