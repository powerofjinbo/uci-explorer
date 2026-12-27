import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE} from './mesh'
import {outlineAt,type XY} from './surveySites'
import {bookBrow,bookCorner,dockTurn,serviceStreet,hillX,hillThreshold,shopReturn,hillArc} from './studentMainPlan'

// The long roof rises to shallow ridges, then falls to broad drain
// channels. The fitted stations use 17,781 returns on the uninterrupted
// strip between the raised annex, the photovoltaic racks and the corner.
export const shopDrainage:XY[]=[
  [-36.173,4.2134],[-23.4941,3.9295],[-18.8968,3.9333],[-10.3149,4.1188],
  [-1.1574,3.9243],[2.5798,3.9192],[13.9635,4.1627],[16.76,4.1236],
  [26.2295,3.9441],[28.5169,3.9337],[32.8755,4.0332],[34.1128,4.0383],
  [38.0552,3.9331],[42.2526,3.9302],[51.8697,4.1249],[58.524,4.061],
]
export const shopJoint=41.86,cornerDeck=3.944
export function shopRoofY(v:number){
  for(let i=1;i<shopDrainage.length;i++){
    const [a,y]=shopDrainage[i-1],[b,h]=shopDrainage[i]
    if(v<=b)return y+(h-y)*Math.max(0,(v-a)/(b-a))
  }
  return shopDrainage.at(-1)![1]
}

export function trimV(outline:XY[],v:number,sign:number){
  const strip:XY[]=[]
  for(let i=0;i<outline.length;i++){
    const [x,z]=outline[i],[u,w]=outline[(i+1)%outline.length]
    if((z-v)*sign>=0)strip.push([x,z])
    if((z-v)*(w-v)<0)strip.push([x+(u-x)*(v-z)/(w-z),v])
  }
  return strip
}

const apron:XY[]=[
  ...dockTurn.slice(2),[bookCorner.start,bookCorner.stop],...serviceStreet,
  [55.371,49.012],[55.371,hillThreshold],[shopReturn,hillThreshold],
  [shopReturn,hillArc(shopReturn)],[shopJoint,hillArc(shopJoint)],[shopJoint,dockTurn[2][1]],
]
const corner:XY[]=[dockTurn.at(-1)!,...bookBrow,serviceStreet[0],[bookCorner.start,bookCorner.stop]]
const warm='#cec7b4',steel='#998f82',dark='#6d685f'
function membrane(t:Section){
  for(let j=1;j<shopDrainage.length;j++){
    const a=shopDrainage[j-1][0],b=shopDrainage[j][0]
    const piece=trimV(trimV(apron,a,1),b,-1)
    const faces=ShapeUtils.triangulateShape(piece.map(([x,z])=>new Vector2(x,z)),[])
    const points=piece.map(([x,z])=>t.at(x,shopRoofY(z),z))
    for(const [i,h,k] of faces)t.g.tri(points[k],points[h],points[i],warm,MEMBRANE)
  }
  t.g.cap(outlineAt(t.grid,corner),[],cornerDeck,'#d9cbb0',MEMBRANE)
  for(const [x,u,z,v] of [[bookCorner.start-.136,bookCorner.start+.12,-36.21,bookCorner.stop+.12],
      [bookCorner.start,hillX,bookCorner.stop-.12,bookCorner.stop+.12]]){
    t.block(x,u,3.729,4.347,z,v,steel)
    t.block(x-.034,u+.034,4.347,4.408,z-.024,v+.024,dark,ALUMINUM)
  }
  t.block(32.289,shopJoint,3.694,4.163,-10.621,-10.397,steel)
  t.block(32.243,shopJoint+.019,4.163,4.228,-10.653,-10.361,dark,ALUMINUM)
}

function repairWalk(t:Section){
  const pads=[
    [34.128,60.047,-34.037,-33.046],[40.698,41.683,-33.046,-20.916],
    [58.971,60.047,-33.046,-29.164],[58.971,65.178,-29.164,-28.147],
    [64.236,65.178,-28.147,-17.322],[40.698,64.236,-20.916,-19.959],
    [40.698,41.683,-19.959,-10.688],[40.675,65.141,-10.289,-9.418],
    [64.162,65.141,-17.322,-10.289],[57.691,58.612,-9.418,2.68],
    [44.246,65.231,2.681,3.62],[64.227,65.231,3.62,14.926],
    [44.246,64.227,13.986,14.926],
  ]
  for(const [a,b,z,v] of pads){
    const cuts=[z,...shopDrainage.map(([d])=>d).filter(d=>d>z&&d<v),v]
    for(let i=1;i<cuts.length;i++){
      const p=cuts[i-1],q=cuts[i]
      const y=shopRoofY(p)+.025,h=shopRoofY(q)+.025
      t.g.quad(t.at(a,y,p),t.at(a,h,q),t.at(b,h,q),t.at(b,y,p),'#8b887d',MEMBRANE,b-a,q-p)
    }
  }
  for(const [x,z,span] of [[62.453,-33.687,.914],[42.728,-22.117,.976],
      [45.883,-21.716,.672],[63.226,-19.217,.928],[59.161,-8.84,.556]]){
    const deck=z<bookCorner.stop&&x>bookCorner.start?cornerDeck:shopRoofY(z)
    t.box(x,deck+.116,z,span,.244,span*.851,steel,LOUVER)
    t.box(x,deck+.253,z,span+.048,.069,span*.851+.044,'#bcb4a1',ALUMINUM)
    t.post(x,deck+.287,z,span*.256,.074,dark,10)
  }
}

export function bookstoreRoof(t:Section,detail:boolean){
  membrane(t)
  if(detail)repairWalk(t)
}
