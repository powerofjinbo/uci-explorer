import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,SOLAR} from './mesh'
import {aluminium,steel} from './continuingGlass'
import {pvPosts,roof,terrace} from './continuingPlan'

const skin='#dbd9cd',trim='#a6a9a6'
function plant(s:Section,detail:boolean){
  const pads=[
    [-25.27,.16,2.88,1.674,33.446,1],[-25.245,4.11,1.72,2.87,33.405,2],
    [-16.452,-2.383,2.923,1.196,33.31,0],[-3.271,-5.241,5.401,1.553,33.036,3],
    [4.416,-9.332,4.467,1.794,33.55,0],[4.418,-6.341,4.451,1.831,33.258,0],
    [9.231,-9.692,1.71,2.84,33.551,1],[9.24,-6.054,1.668,2.896,33.196,2],
  ]
  for(const [u,v,w,d,h,n] of pads){
    s.block(u-w/2,u+w/2,roof,h-.097,v-d/2,v+d/2,'#87867d',LOUVER,1,18)
    s.box(u,h-.047,v,w+.095,.096,d+.099,'#b8b9b4',ALUMINUM)
    if(detail)for(let i=0;i<n;i++){
      const j=(i+.5)/n-.5
      s.post(u+(w>d?w*j:0),h,v+(w<d?d*j:0),.492,.062,'#47494a',9)
    }
  }
  if(!detail)return
  for(const [x,v,a,b] of [[-25.271,6.455,-21.352,6.455],[-21.352,6.455,-21.352,-13.835],
    [-21.352,-2.428,11.941,-2.428],[11.941,-2.428,11.941,-12.621],
    [-25.271,6.455,-25.271,-3.84],[-2.559,-2.428,-2.559,-4.317],[6.188,-2.428,6.188,-10.163]])
    s.run(x,v,a,b,31.752,.346,.096,'#9d9990')
}

// Twenty-two strips across the opening in the 2026 ortho. The
// alternating gaps are open all the way through to the court below.
function sunDeck(s:Section,detail:boolean){
  const p=s.at,start=-17.379,end=11.948,v=.058,edge=17.617
  for(const u of pvPosts){
    s.box(u,(terrace+30.383)/2,14.85,.366,30.383-terrace,.369,steel,ALUMINUM)
    if(detail)for(const x of [u-.2,u+.2])s.box(x,22.514,14.851,.063,15.648,.46,aluminium,ALUMINUM)
  }
  for(const u of [start,...pvPosts,end])s.box(u,30.395,8.84,.295,.523,17.713,steel,ALUMINUM)
  for(let j=0;j<=10;j++){
    const z=v+j*(edge-v)/10
    s.box((start+end)/2,30.738,z,end-start,.262,.134,aluminium,ALUMINUM)
  }
  const pitch=(end-start)/22
  for(let j=0;j<22;j++){
    const a=start+(j+.5)*pitch-.469,b=a+.94
    const panel=(x:number,u:number,y:number)=>s.g.quad(p(x,y,v),p(x,y,edge),p(u,y,edge),p(u,y,v),'#243449',SOLAR,1,10)
    panel(a,b,31.013)
    panel(b,a,30.948)
    if(detail){
      s.face(a,b,30.948,31.013,edge,trim,ALUMINUM)
      s.box(a,30.924,8.838,.046,.149,edge-v,trim,ALUMINUM)
    }
  }
  s.box((start+end)/2,30.855,edge+.067,end-start+.084,.203,.128,trim,ALUMINUM)
}

export function continuingRoof(s:Section,detail:boolean){
  // Three contiguous membrane fields around the clear-span photovoltaic
  // structure. The open south stair has a separate brise-soleil below.
  const n=-34.636,e=-16.396,b=29.515,a=11.948,f=-17.379
  s.block(n,b,30.966,roof,e,.058,skin,MEMBRANE)
  s.block(n,f,30.966,roof,.058,15.525,skin,MEMBRANE)
  s.block(a,b,30.966,roof,.058,23.553,skin,MEMBRANE)
  const perimeter=[[n,e],[b,e],[b,23.553],[a,23.553],[a,.058],[f,.058],[f,15.525],[n,15.525],[n,e]]
  for(let i=1;i<perimeter.length;i++){
    const [u,v]=perimeter[i-1],[x,z]=perimeter[i]
    s.run(u,v,x,z,31.76,.153,.131,trim,ALUMINUM)
  }
  s.block(-23.07,-20.989,roof,32.146,-16.183,-9.061,skin,MEMBRANE)
  s.block(-34.358,f,31.098,31.162,15.516,17.781,'#969b9a',LOUVER,1,76)
  for(let j=0;j<=13;j++)s.box(-34.279+j*1.294,30.972,16.53,.098,.254,2.44,steel,ALUMINUM)
  for(const v of [-15.599,-8.024,-.404,7.216,14.836,22.729])
    s.box(29.807,30.624,v,1.385,.189,.114,aluminium,ALUMINUM)
  s.block(29.089,30.568,30.741,30.804,-15.477,22.581,trim,LOUVER,1,173)
  s.box(30.553,30.728,3.552,.089,.161,38.061,trim,ALUMINUM)
  sunDeck(s,detail)
  plant(s,detail)
}
