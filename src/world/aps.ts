import { LIGHT,type Batch } from './mesh'
import type { Inscriptions } from './craft'
import { Section } from './construction'
import { apsGrid } from './surveySites'
import { parkingFrame } from './apsFrame'
import { parkingStairs } from './apsStairs'
import { parkingRoof } from './apsRoof'
import { end,gridU,levels,lifts,slope,start,topY } from './apsPlan'

// Keep the view through each opening legible: the transverse lines carry
// through the cross aisles but terminate at the two ramp dividers.
function aisles(s:Section,text:Inscriptions){
  const p=s.at,g=s.g,ink='#d6d3c6',wall=s.turn(0,0,Math.PI/2)
  for(let i=0;i<6;i++){
    const h=levels[i],y=h+.012
    for(let j=0;j<45;j++){
      const u=-36.55+2.446*j,inside=u>start&&u<end
      s.lid(u-.058,u+.058,-51.87,inside?-46.55:-40.57,y,ink)
      if(!inside)s.lid(u-.058,u+.058,-33.14,-21.83,y,ink)
      else{
        const a=u-.058,b=u+.058,l=slope(i,a)+.012,r=slope(i,b)+.012
        g.quad(p(a,l,-27.07),p(a,l,-21.83),p(b,r,-21.83),p(b,r,-27.07),ink)
      }
    }
    for(let j=0;j<19;j++){
      const v=-58.82+2.435*j
      s.lid(-48.1,-44.12,v-.056,v+.056,y,ink)
      if(i!==2||v> -48.61)s.lid(78.99,82.51,v-.056,v+.056,y,ink)
    }
    for(let j=0;j<gridU.length-1;j+=2){
      const u=(gridU[j]+gridU[j+1])/2
      for(const v of [-55.52,-17.79]){
        const over=i===5?topY(u,v):v> -20&&u>start&&u<end?slope(i+1,u):levels[i+1]
        const y=over-.264
        g.quad(p(u-.08,y,v-.721),p(u+.08,y,v-.721),p(u+.08,y,v+.721),p(u-.08,y,v+.721),'#ebe8db',LIGHT)
      }
    }
    // Lift lobby number seen through the south court opening.
    const d=-lifts[0][0]+.011
    wall.face(-11.55,-10.74,h+1.028,h+2.084,d,'#254363')
    wall.face(-11.51,-10.78,h+1.212,h+1.246,d+.004,'#efbc50')
    text.put(wall.at(-11.145,h+1.65,d+.012),wall.grid.angle,String(i+1),.36,.46,'#f0f4f6')
  }
}

export function anteaterParking(g:Batch,text?:Inscriptions){
  const s=new Section(g,apsGrid)
  parkingFrame(s,!!text)
  parkingStairs(s,!!text)
  parkingRoof(s,!!text)
  if(text)aisles(s,text)
}
