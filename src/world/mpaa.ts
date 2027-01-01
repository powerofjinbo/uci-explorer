import type {Inscriptions} from './craft'
import {Section} from './construction'
import {ALUMINUM,BOND,LOUVER,type Batch} from './mesh'
import {mpaaGrid} from './surveySites'
import {back,bar,east,elbow,end,entrance,first,firstFront,floor,last,lastFront,
  lowRim,middle,opening,rearRim,rim,threshold,west} from './mpaaPlan'
import {canopy,eastShade,vestibule,vestibuleHead} from './mpaaEntrance'
import {mpaaRoof} from './mpaaRoof'
import {base,clay,mauve,trim,windowBay,type Style} from './mpaaWindows'

const footing=3.34,band=8.88
function brick(s:Section,a:number,b:number,y:number,h:number){
  if(b-a<.001)return
  if(y<band)s.face(a,b,y,Math.min(h,band),0,base,BOND)
  if(h>band)s.face(a,b,Math.max(y,band),h,0,clay,BOND)
}

type Bay=[start:number,end:number,style:Style,roomDepth:number]

function facade(s:Section,film:Section|undefined,detail:boolean,a:number,b:number,h:number,
  bays:Bay[],door=false){
  // A wide glazed entry replaces just the bottom of the window stack.
  if(door){
    brick(s,a,threshold[0],footing,opening[1][0])
    brick(s,threshold[1],b,footing,opening[1][0])
    brick(s,threshold[0],threshold[1],footing,floor)
    brick(s,threshold[0],threshold[1],vestibuleHead,opening[1][0])
    vestibule(s,film,detail)
  }
  let left=a
  for(const [x,end,style,depth] of bays){
    brick(s,left,x,door?opening[1][0]:footing,h-.046)
    left=end
    if(!door)brick(s,x,end,footing,opening[0][0])
    for(let k=door?1:0;k<opening.length;k++){
      const hi=opening[k][1],next=opening[k+1]?.[0]??h-.046
      windowBay(s,film,x,end,k,style,depth,detail)
      if(k===0||k===2&&style!=='brick'){
        s.face(x,end,hi,next,0,mauve,BOND)
        if(detail){
          const n=Math.max(2,Math.round((end-x)/.79))
          for(let i=1;i<n;i++){
            const u=x+(end-x)*i/n
            s.face(u-.009,u+.009,hi,next,.006,'#90786f')
          }
          s.face(x,end,hi,hi+.064,.007,trim,ALUMINUM)
        }
      }else brick(s,x,end,hi,next)
    }
  }
  brick(s,left,b,door?opening[1][0]:footing,h-.046)
}

// 20 ft centres on the two long elevations. The west-end photograph
// resolves the 15 ft openings and the paired, divided upper lights.
function row(start:number,depth:number):Bay[]{
  return Array.from({length:4},(_,i)=>{
    const x=start+i*6.096
    return [x,x+4.572,'brick',depth]
  })
}

export function mpaa(g:Batch,text?:Inscriptions,glass?:Batch){
  const s=new Section(g,mpaaGrid),film=glass&&new Section(glass,mpaaGrid)
  const detail=!!(text||glass),side=Math.PI/2
  const run=(u:number,v:number,turn:number,a:number,b:number,h:number,bays:Bay[],door=false)=>
    facade(s.turn(u,v,turn),film?.turn(u,v,turn),detail,a,b,h,bays,door)

  run(0,bar,0,west,first,rim,row(-33.405,2.237))
  for(const [a,b,z,v] of [[first,middle,firstFront,bar],[middle,last,entrance,firstFront],
    [last,elbow,lastFront,entrance]]){
    run(0,z,0,a,b,lowRim,[[a+1.535,b-1.518,'panel',2.816]],a===middle)
    run(a,0,side,v,z,lowRim,[[v+.026,z-1.068,'short',1.37]])
  }
  run(elbow,0,side,lastFront,end,rim,[])
  run(0,end,0,elbow,east,rim,[[19.006,25.108,'panel',1.343]])
  run(east,0,-side,-end,-back,rim,row(-14.498,1.847))
  run(west,0,side,-6.33,bar,rim,[[-4.04,.532,'panel',1.332]])
  // Dark vertical strip where the parking decks meet the western end.
  const strip=s.turn(west,0,side)
  strip.face(back,-6.33,footing,rim-.046,0,'#53565a',LOUVER,1,86)
  if(detail)for(const x of [-8.71,-6.365])strip.box(x,14.01,.031,.092,21.28,.084,'#8b8d88',ALUMINUM)
  s.turn(0,back,Math.PI).face(-east,-west,footing,rearRim-.046,0,'#a7917c')
  canopy(s,detail)
  eastShade(s)
  mpaaRoof(s,detail)
}
