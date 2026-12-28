import type {Section} from './construction'
import {ALUMINUM,EXPOSED,LOUVER,MEMBRANE,SANDED,TIED_PANEL,shade} from './mesh'
import {GatewayLine,GatewayShell,gatewayPlate} from './gatewayHumanitiesShell'
import {courtFloor,dock,floors,fourthPlate,hallCourt,hallOutline,mainRoof,plazaFace,longFace,northFace,roofLip,roofs,secondPlate,
  soffits,thirdPlate,wellNorth,wellSouth,type GatewayPoint} from './gatewayHumanitiesPlan'
import {gatewayPane,rooms,white,frame} from './gatewayHumanitiesStone'
import {slab,under} from './gatewayHumanitiesGlass'

type P=GatewayPoint
const membrane='#e9e8e2',screen='#dcdcd7',tan='#c6bfae'

// Slabs. Each upper surface is the finished roof; interior floors lie just
// above it, so balconies and terraces need no separate pieces.
function plates(s:Section){
  const wells=[wellNorth,wellSouth]
  gatewayPlate(s,secondPlate,[],soffits[0],under,SANDED,false)
  gatewayPlate(s,secondPlate,wells,floors[1]-.03,'#8c867b',EXPOSED)
  gatewayPlate(s,thirdPlate,wells,soffits[1],under,SANDED,false)
  gatewayPlate(s,thirdPlate,wells,roofs.third,membrane,MEMBRANE)
  gatewayPlate(s,fourthPlate,wells,soffits[2],under,SANDED,false)
  gatewayPlate(s,fourthPlate,wells,roofs.fourth,membrane,MEMBRANE)
  gatewayPlate(s,mainRoof,wells,soffits[3],under,SANDED,false)
  gatewayPlate(s,mainRoof,wells,roofs.main,membrane,MEMBRANE)
  gatewayPlate(s,hallOutline,[hallCourt],roofs.hall,membrane,MEMBRANE)
  gatewayPlate(s,dock,[],roofs.dock,'#d9d2bf',MEMBRANE)
}

const ring=(path:P[])=>[...path,path[0]]

// Two triangular courts light the corridors. Straight sides are cast
// concrete; the curved corridor side is glazed on every storey.
function well(s:Section,film:Section|undefined,path:P[],curved:[number,number],detail:boolean,seed:number){
  const l=new GatewayLine(ring(path)),e=new GatewayShell(s,l,detail),f=film&&new GatewayShell(film,l,true)
  const floor=4.3,concrete='#a7a196',[a,b]=[l.s[curved[0]],l.s[curved[1]]]
  gatewayPlate(s,path,[],floor,'#d8d5cc',MEMBRANE)
  const solid=(x:number,y:number,lo:number,hi:number)=>e.face(x,y,lo,hi,0,concrete,TIED_PANEL,1.25,Math.max(1,Math.round((hi-lo)/1.8)))
  for(const [x,y] of [[0,a],[b,l.length]]){
    if(y-x<.01)continue
    solid(x,y,floor,roofs.main+.2)
  }
  for(const level of [1,2,3]){
    const lo=floors[level]+.45,hi=soffits[level]-.1,n=Math.max(3,Math.round((b-a)/1.35)),w=(b-a)/n
    solid(a,b,level===1?floor:soffits[level-1],lo)
    solid(a,b,hi,level===3?roofs.main+.2:soffits[level])
    for(let i=0;i<n;i++){
      const x=a+w*i
      if((i+seed)%3===2)e.face(x,x+w,lo,hi,-.03,white,ALUMINUM)
      else gatewayPane(e,f,x,x+w,lo,hi,-.05,seed+level*9+i,i%4===1)
      if(detail)e.stud(x,.055,lo,hi,-.1,.04,frame,ALUMINUM)
    }
    if(!detail)continue
    e.bar(a,b,lo-.03,lo+.05,-.12,.05,frame,ALUMINUM,false)
    e.bar(a,b,hi-.05,hi+.03,-.12,.05,frame,ALUMINUM,false)
    rooms(e,a+.05,b-.05,level,2.2,[],seed+level,-.13)
    // Recessed corridor lights on the long straight side.
    for(let x=1.4;x<Math.min(a,7);x+=2.2){
      e.face(x-.5,x+.5,floors[level]+.9,floors[level]+2.5,.006,'#4f6d6b',ALUMINUM)
      e.stud(x,.05,floors[level]+.9,floors[level]+2.5,0,.05,frame,ALUMINUM)
    }
  }
  e.bar(0,l.length,roofs.main-.02,roofs.main+.24,-.26,.03,'#d9d5cb',SANDED,false)
  upstandOut(e,roofs.main+.24)
}
function upstandOut(e:GatewayShell,top:number){
  const x=e.line.cuts(0,e.line.length,1.2)
  for(let i=1;i<x.length;i++)e.s.g.quad(e.at(x[i],roofs.main,-.26),e.at(x[i],top,-.26),e.at(x[i-1],top,-.26),e.at(x[i-1],roofs.main,-.26),'#d9d5cb')
}

function prism(s:Section,path:P[],lo:number,hi:number,c:string,m:number,top=hi){
  // Walls face outwards for the clockwise rings used below.
  const l=new GatewayLine(ring(path)),e=new GatewayShell(s,l,false)
  e.face(0,l.length,lo,hi,0,c,m)
  if(top<hi){
    for(let i=1;i<l.s.length;i++)e.s.g.quad(e.at(l.s[i-1],top,-.18),e.at(l.s[i-1],hi,-.18),e.at(l.s[i],hi,-.18),e.at(l.s[i],top,-.18),shade(c,.9),m)
    e.deck(0,l.length,-.18,0,hi,c)
  }
  gatewayPlate(s,path,[],top,membrane,MEMBRANE)
}

// Stair and lift housings and the screened plant enclosure.
export const plant={north:17.29,middle:17.3,rim:18.17,deck:17.93,pit:16.6}
function rooftop(s:Section,detail:boolean){
  const base=roofs.main-.02
  prism(s,[[4.13,-17.33],[8.11,-17.02],[8.38,-17.7],[6.05,-22.27],[4.44,-22.34]],base,plant.north,screen,SANDED,plant.north)
  prism(s,[[9.2,-6.83],[11.89,-4.41],[15.5,-9.18],[13.63,-10.82]],base,plant.middle,screen,SANDED,plant.middle)
  // The large enclosure is open over its southern corner.
  const outer:P[]=[[10.99,-2.09],[15.64,1.94],[21.59,-4.05],[16.1,-8.31]]
  const pit:P[]=[[12.4,-1.15],[13.45,-1.75],[17,-.05],[15.55,1.4]]
  const l=new GatewayLine(ring(outer)),e=new GatewayShell(s,l,detail)
  e.face(0,l.length,base,plant.rim,0,screen,SANDED)
  e.deck(0,l.length,-.22,0,plant.rim,screen)
  for(let i=1;i<l.s.length;i++)e.s.g.quad(e.at(l.s[i-1],plant.pit,-.22),e.at(l.s[i-1],plant.rim,-.22),e.at(l.s[i],plant.rim,-.22),e.at(l.s[i],plant.pit,-.22),shade(screen,.88))
  gatewayPlate(s,outer.map(([u,v])=>[16.2+(u-16.2)*.965,-3.1+(v+3.1)*.965]),[pit],plant.deck,membrane,MEMBRANE)
  const q=new GatewayLine(ring(pit)),r=new GatewayShell(s,q,detail)
  r.face(0,q.length,plant.pit,plant.deck,0,tan,LOUVER)
  gatewayPlate(s,pit,[],plant.pit,'#6c6d6b',MEMBRANE)
  const t=s.turn(14.55,-.1,.45)
  t.box(0,plant.pit+.3,0,2.5,.6,.95,'#8d9191',ALUMINUM)
  t.box(-.6,plant.pit+.64,0,.8,.1,.7,'#5d6261',LOUVER)
  t.box(.6,plant.pit+.64,0,.8,.1,.7,'#5d6261',LOUVER)
  if(!detail)return
  // Service doors and louvres on the housings, small vents in the sheets.
  const door=(u:number,v:number,a:number)=>{
    const k=s.turn(u,v,a)
    k.box(0,base+1.02,.02,.95,2.04,.05,'#b9bab6',ALUMINUM)
    k.box(.36,base+1,.06,.03,.16,.05,'#6d6f6e',ALUMINUM)
  }
  door(5.6,-17.21,.078)
  door(10.35,-5.79,.733)
  const f=new GatewayLine([[10.99,-2.09],[15.64,1.94]]),g=new GatewayShell(s,f,true)
  g.face(.7,2.9,base+.35,plant.rim-.5,.012,'#a7a9a4',LOUVER)
  for(const [u,v] of [[-12.7,-20.5],[-5.6,-19.3],[2.6,-12.8],[12.4,-20.2],[21.9,-9.8],[17.8,6.8],[25.2,14.2],[29.3,-1.3],[-13.4,-3.2]]){
    s.box(u,roofs.main+.08,v,.5,.16,.5,'#cdcbc3',SANDED)
    s.post(u,roofs.main+.14,v,.12,.34,'#a9aaa6',10,.12,ALUMINUM)
  }
  for(const [u,v] of [[-29,-7.2],[-34.9,-7.6],[27.5,28.1],[19.4,27.2],[-27.4,9.2],[-41.3,-5.6]]){
    const y=u<-33&&u>-38.5?roofs.third:u<-40||v>9&&u<0?roofs.hall:roofs.fourth
    s.post(u,y,v,.1,.4,'#a9aaa6',10,.1,ALUMINUM)
  }
  // Grey line three metres inside every parapet, visible in both aerials.
  const band=(path:P[],a:number,b:number,off:number,y:number)=>{
    const k=new GatewayLine(path),h=new GatewayShell(s,k,true)
    h.deck(a,Math.min(b,k.length-3),off-.1,off,y+.012,'#a3a096')
  }
  band(plazaFace,3.4,1e3,-2.95,roofs.main)
  band(northFace,2.9,1e3,-2.95,roofs.main)
  band(longFace,9.6,1e3,-2.95,roofs.main)
  band(roofLip,7.4,55,-3,roofs.main)
}

export function gatewayRoof(s:Section,film:Section|undefined,detail:boolean){
  plates(s)
  well(s,film,wellNorth,[2,9],detail,4)
  well(s,film,wellSouth,[2,9],detail,6)
  rooftop(s,detail)
  // Third court, inside the lecture hall block and open to the sky.
  const l=new GatewayLine(ring(hallCourt)),e=new GatewayShell(s,l,detail)
  e.face(0,l.length,courtFloor-.15,roofs.hall,0,'#b69a78',SANDED)
  e.bar(0,l.length,roofs.hall-.02,roofs.hall+.3,-.28,.02,slab,EXPOSED,false)
}
