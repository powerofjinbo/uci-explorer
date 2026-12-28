import type {Section} from './construction'
import {ALUMINUM,CERAMIC,SANDED} from './mesh'
import {stairSize,towers} from './engineeringGatewayPlan'

const rail='#c5c4bc',side='#cfcbc0',tile='#b8b1a6',rim='#eee9db',steel='#978e80'
const r=stairSize/2,end=1.092,outer=2.698

// Stainless wire infill follows the sloping top rail. Keep the openings
// through the grille clear so the stair flights cast separate shadows.
function gauze(t:Section,a:number,b:number,y:number,h:number,z:number){
  const n=Math.round((b-a)/.085)
  const at=(u:number,d:number,v=z)=>t.at(u,y+(h-y)*(u-a)/(b-a)+d,v)
  for(let j=1;j<n;j++){
    const x=a+(b-a)*j/n
    t.g.quad(at(x-.004,.157),at(x-.004,1.043),at(x+.004,1.043),at(x+.004,.157),rail,ALUMINUM)
  }
  for(let j=1;j<11;j++){
    const f=.147+.081*j
    t.g.quad(at(a,f-.004,z-.004),at(a,f+.004,z-.004),at(b,f+.004,z-.004),at(b,f-.004,z-.004),rail,ALUMINUM)
  }
}

function flight(t:Section,bottom:number,top:number,near:boolean){
  const p=t.at,x=-end,b=end,n=Math.round((top-bottom)/.163),run=(b-x)/n
  const z=-outer,d=-end,rise=(top-bottom)/n
  if(near){
    for(let i=0;i<n;i++){
      const a=x+run*i,h=bottom+(i+1)*rise
      t.lid(a,a+run,z,d,h,'#b7ae9f',SANDED)
      t.g.quad(p(a,h-rise,z),p(a,h-rise,d),p(a,h,d),p(a,h,z),side)
    }
  }else t.g.quad(p(x,bottom,z),p(x,bottom,d),p(b,top,d),p(b,top,z),side)
  t.g.quad(p(x,bottom-.197,d),p(x,bottom-.197,z),p(b,top-.197,z),p(b,top-.197,d),steel)
  for(const v of [z,d]){
    const a=v===z?x:b,c=-a,h=v===z?bottom:top,y=v===z?top:bottom
    t.g.quad(p(a,h-.207,v),p(a,h+.156,v),p(c,y+.156,v),p(c,y-.207,v),side)
    if(!near)continue
    const back=v===z?v+.036:v-.036
    for(const lift of [.15,1.052])t.pipe([x,bottom+lift,back],[b,top+lift,back],.031,rail)
    for(const u of [x,0,b])t.box(u,(u===x?bottom:u===b?top:(top+bottom)/2)+.602,back,.04,.924,.042,rail)
  }
  t.block(b,outer,top-.194,top,z,d,side)
  if(near){
    gauze(t,x,b,bottom,top,z+.036)
    gauze(t,b,outer-.036,top,top,z+.036)
    gauze(t.turn(outer-.036,z,Math.PI/2),.036,d-z,top,top,0)
    t.pipe([b,top+1.052,z+.036],[outer-.036,top+1.052,z+.036],.028,rail)
    t.pipe([outer-.036,top+1.052,z+.036],[outer-.036,top+1.052,d],.028,rail)
    t.box(outer-.036,top+.51,z+.036,.042,1.028,.042,rail)
  }
}

export function gatewayStairs(s:Section,near:boolean){
  for(const [n,tower] of towers.entries()){
    const {x,z,base,cap}=tower
    const e=s.turn(x+r,z+r)
    const levels=[17.177,19.463,21.749,23.774,25.692,27.701].filter(y=>y>base+.2&&y<cap-.4)
    const col=.341,centers=[-r+col/2,-.958,.958,r-col/2]
    e.block(-r,r,10.482,base,-r,r,'#cdc6ba',SANDED)
    for(const x of centers)for(const v of centers){
      if(Math.max(Math.abs(x),Math.abs(v))<2)continue
      e.box(x,(base+cap)/2,v,col,cap-base,col,tile,CERAMIC,col,cap-base)
    }
    for(let i=0;i<4;i++){
      const t=e.turn(0,0,i*Math.PI/2)
      for(const y of [...levels,cap]){
        const h=y===cap?.263:.312
        t.block(-r+col,r-col,y-h,y,r-col,r,tile,CERAMIC,stairSize,h)
        if(near){
          for(const a of [y-.032,y-h+.031])t.face(-r,r,a-.017,a+.017,r+.009,rim)
          t.face(-r,r,y-h,y-h+.027,r+.012,steel)
        }
      }
      if(near){
        for(const u of centers)for(const offset of [-.134,.134]){
          t.face(u+offset-.013,u+offset+.013,base,cap,r+.013,rim)
        }
      }
      // Keep the square skywell open through all four roof slabs.
      t.block(-r,.981,cap-.164,cap,.981,r,'#beb2a0',CERAMIC,4.03,1.96)
      t.box(0,cap+.041,.991,2.021,.09,.064,rail,ALUMINUM)
    }
    const rest=[base,...levels]
    // The downhill first storey is twice the height of the turns above.
    // Landings alternate at the two walls with doors into the laboratory.
    let turn=n%2===0?0:2
    for(let i=1;i<rest.length;i++){
      const a=rest[i-1],b=rest[i],parts=Math.max(1,Math.round((b-a)/1.143))
      for(let j=0;j<parts;j++,turn++){
        const t=e.turn(0,0,turn*Math.PI/2)
        flight(t,a+(b-a)*j/parts,a+(b-a)*(j+1)/parts,near)
      }
    }
  }
}
