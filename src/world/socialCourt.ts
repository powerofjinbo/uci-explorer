import {socialMall} from './socialMall'
import {socialGarden} from './socialGarden'
import {socialShelter} from './socialShelter'
import {Section} from './construction'
import {socialGrid} from './surveySites'
import {ALUMINUM,CONCRETE,FORMED,MULCH,SANDSTONE,TILES,type Batch} from './mesh'
import {bins} from './fixtures'
import {shadeTable} from './patio'
import {incline,socialDeck} from './socialDeck'
import {field,apron,foot,orchard,treeWells,pepperBase,walk,back,descent,trench,trenchInner,trenchHeight,
  underpass,underFlights,stairBelow} from './socialSite'
import {cream,floor,fog,grey,grout,hallV,iron,navy,pavement,plusMinus,white,zinc} from './socialPlan'

const stone='#bdb4a2',darkSteel='#514742',loam='#785e43'
function panel(s:Section,a:number,b:number,z:number,v:number,y=pavement,tint=stone,mode=CONCRETE){
  // Continuous joints even when a panel has been split around a ramp.
  const {at,g}=s
  const verts=[at(a,y,z),at(a,y,v),at(b,y,v),at(b,y,z)]
  for(let i=0;i<4;i++){
    const [x,,q]=verts[i],[u,,w]=verts[(i+1)%4]
    g.wall(u,w,x,q,y-1.607,y,tint,mode)
  }
  s.lid(a,b,z,v,y,tint,mode)
  s.g.mapUV(a,z,a,v,b,v,b,z)
}

function treeCourt(s:Section){
  const [a,b,c,d]=orchard
  const brick='#ac6450'
  s.block(a,b,pavement-.527,pavement-.051,c,d,loam,MULCH)
  const r=2.241
  const courses=(x:number,y:number,z:number,v:number)=>{
    if(y<=x)return
    s.lid(x,y,z,v,pavement,brick,TILES)
    s.g.mapUV(z,-x,v,-x,v,-y,z,-y)
  }
  let z=c
  for(const v of [treeWells[0][1],treeWells[3][1]]){
    courses(a,b,z,v-r)
    let start=a
    for(const [i,[x,w]] of treeWells.entries()){
      if(w!==v)continue
      courses(start,x-r,v-r,v+r)
      start=x+r
      const q=s.turn(x,v)
      const y=pepperBase[i]
      q.block(-r+.103,r-.103,pavement-.118,y,-r+.103,r-.103,loam,MULCH)
      for(let j=0;j<4;j++){
        const p=q.turn(0,0,j*Math.PI/2)
        p.block(-r+.082,r-.082,pavement-.083,y-.064,r-.178,r-.082,'#79574c',FORMED)
        p.box(0,y+.012,r-.08,r*2,.141,.227,'#bea488',SANDSTONE)
        p.box(0,y+.085,r-.077,r*2+.006,.021,.234,'#cbb499')
        p.box(0,pavement-.019,r-.016,r*2,.046,.144,'#934e3e',TILES)
      }
      q.post(0,y-.014,0,.47,.049,'#57402a',11,.32,MULCH)
    }
    z=v+r
  }
  courses(a,b,z,d)
  for(const sign of plusMinus){
    s.box((a+b)/2,pavement+.006,sign===-1?c:d,b-a+.236,.021,.148,'#974d40',TILES)
    s.box(sign===-1?a:b,pavement+.006,(c+d)/2,.148,.021,d-c-.15,'#974d40',TILES)
  }
}

function entrance(s:Section,sign:number){
  const z=hallV+sign*trench,v=hallV+sign*trenchInner
  const a=Math.min(z,v),b=Math.max(z,v)
  panel(s,.225,3.812,a,b)
  panel(s,23.384,field[1],a,b)
  for(const [u,end,y,h,n] of descent){
    if(n===0){
      incline(s,u,end,a,b,y,h,1.174,stone,CONCRETE)
    }else{
      const rise=(h-y)/n,tread=(end-u)/n
      for(let i=0;i<n;i++){
        const f=u+i*tread,l=f+tread,top=y+rise*(rise>0?i+1:i)
        s.block(f,l,top-1.058,top,a,b,stone,CONCRETE)
        s.box(rise>0?f+.049:l-.049,top+.004,(a+b)*.5,.059,.012,b-a-.103,'#524c46')
      }
    }
  }
  // At each end of the lecture hall the ramp and the stair meet at
  // the low door. The street-side wall is retained up to the upper walk.
  const r=s.turn(0,z)
  r.block(3.751,23.451,4.217,pavement+.069,-.103,.103,cream,SANDSTONE)
  r.box(13.603,pavement+.073,0,19.765,.08,.253,fog)
  const zs=-.177*sign
  for(let i=0;i<39;i++){
    const u=3.792+i*.504
    const y=trenchHeight(u)
    r.box(u,pavement+.569,0,i%3===0?.072:.036,1.059,.046,darkSteel,ALUMINUM)
    if(i%3===0){
      r.box(u,pavement+.121,0,.131,.044,.122,zinc)
      r.box(u,y+.324,zs,.063,.741,.058,darkSteel)
    }
  }
  r.box(13.381,pavement+1.049,0,19.375,.105,.108,darkSteel,ALUMINUM)
  r.box(13.381,pavement+.219,0,19.365,.039,.049,darkSteel)
  for(const [f,l,y,h] of descent){
    incline(r,f,l,zs-.042,zs+.042,y+.882,h+.882,.084,darkSteel,ALUMINUM)
  }
  r.block(3.651,7.379,4.589,pavement+.035,v-z-.078,v-z+.128,cream,FORMED)
  const edge=s.turn(0,v-.087*sign)
  for(const [f,l,y,h] of descent.slice(0,2)){
    incline(edge,f,l,-.043,.043,y+.918,h+.918,.091,darkSteel,ALUMINUM)
    for(const x of [f,(f+l)*.5]){
      edge.box(x,(y+h)*.5+.359,0,.049,1.221,.058,darkSteel)
    }
  }
  for(const x of [8.771,11.411]){
    s.box(x,5.026,(a+b)*.5,.156,.023,b-a-.189,grout)
    for(let j=0;j<23;j++)s.box(x,5.04,a+.174+.145*j,.116,.012,.069,iron)
  }
}

function centralAccess(s:Section){
  const [a,b,z,v]=underpass
  for(const [x,e,y,h,n]of underFlights){
    if(n===0)incline(s,x,e,z,v,y,h,1.174,stone,CONCRETE)
    else{
      const step=(e-x)/n,rise=(h-y)/n
      for(let i=0;i<n;i++){
        const top=y+rise*(i+1),u=x+step*i
        s.block(u,u+step,top-1.41,top,z,v,'#c1b9a9',CONCRETE)
        s.box(u+.053,top+.004,hallV,.058,.01,v-z-.188,'#5e564b')
      }
    }
    for(const k of [z+.19,hallV,v-.19]){
      const mid=(y+h)*.5,dx=(x+e)*.5
      if(e-x>.73&&x>32){
        for(const u of [x,dx]){
          const low=stairBelow(u)
          s.box(u,low+.451,k,.066,.939,.071,darkSteel)
          s.box(u,low+.019,k,.141,.048,.148,grey)
        }
        incline(s,x,e,k-.041,k+.041,y+1.031,h+1.031,.082,darkSteel,ALUMINUM)
        s.pipe([x,y+.619,k],[e,h+.619,k],.017,grey)
        if(k!==hallV)s.pipe([x,y+.209,k],[e,h+.209,k],.016,grey)
        s.box(dx,mid+.946,k,.077,.156,.093,darkSteel)
      }
    }
  }
  for(const k of [z+.19,hallV,v-.19]){
    for(const [x,y,sign]of [[34.113,pavement,-1],[43.724,foot,1]]){
      const u=x+.322*sign
      s.box((x+u)*.5,y+.99,k,.377,.091,.081,darkSteel)
      s.box(u,y+.497,k,.058,1.004,.069,darkSteel)
    }
  }
  for(const q of [z-.031,v+.031]){
    const t=s.turn(0,q)
    incline(t,a,36.75,-.14,.14,7.048,8.606,2.155,cream,FORMED)
    incline(t,36.75,41.767,-.14,.14,8.606,9.719,1.996,cream,FORMED)
    t.block(41.767,b,7.713,9.719,-.14,.14,cream,FORMED)
  }
}

function grade(s:Section){
  const [a,b,c,d]=field,[x,u,z,v]=orchard
  const mid=.225
  panel(s,a,mid,c,z)
  panel(s,a,x,z,v)
  treeCourt(s)
  panel(s,u,mid,z,v)
  panel(s,a,mid,v,d)
  panel(s,mid,b,c,hallV-trench)
  panel(s,mid,b,hallV-trenchInner,hallV+trenchInner)
  panel(s,mid,b,hallV+trench,d)
  for(const sign of plusMinus)entrance(s,sign)
  panel(s,walk,3.406,d,back)
  const [u0,u1,v0,v1]=apron,[,e,left,right]=underpass
  panel(s,u0,u1,v0,left,foot,'#c4baa8')
  panel(s,u0,u1,right,v1,foot,'#c4baa8')
  panel(s,e,u1,left,right,foot,'#c4baa8')
  centralAccess(s)
  for(const [l,r]of [[c,left],[right,d]])s.block(b-.036,b+.289,5.06,pavement+.252,l,r,cream,FORMED)
  for(const [l,r]of [[11.041,12.39],[18.219,left],[right,36.756],[42.599,44.533]]){
    s.block(42.311,42.611,7.84,foot+.179,l,r,cream,FORMED)
    s.box(42.461,foot+.215,.5*(l+r),.362,.079,r-l+.027,'#d2c7ab')
  }
}
function furniture(s:Section){
  // Blue umbrellas on the west-facing terrace are visible in the orthophoto.
  for(const [k,v]of [54.162,57.841,69.76,73.427].entries()){
    const [x,y,z]=s.at(-2.792,floor,v)
    shadeTable(s.g,x,z,s.grid.angle,k+13,y)
  }
  for(const [u,v,rot]of [[5.364,28.209,Math.PI*.5],[25.626,27.34,-Math.PI*.5]]){
    const t=s.turn(u,v,rot)
    bins(t.g,t.at(0,pavement,0),t.grid.angle)
    t.post(1.172,pavement,0,.125,1.297,'#1d5483')
    t.box(1.172,pavement+1.339,0,.27,.121,.238,navy)
    t.box(1.172,pavement+1.48,-.087,.218,.267,.055,'#cdd2cf')
    t.box(1.172,pavement+.885,.129,.287,.079,.318,zinc,ALUMINUM)
    t.box(1.172,pavement+.91,.193,.236,.038,.21,'#666361')
    t.post(1.268,pavement+.903,.082,.037,.124,white)
  }
}
export function socialCourt(g:Batch){
  const s=new Section(g,socialGrid)
  grade(s)
  socialDeck(s)
  socialShelter(s)
  socialGarden(s)
  socialMall(s)
  furniture(s)
}
