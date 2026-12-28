import type {Section} from './construction'
import {ALUMINUM,LIGHT,SANDED,type XYZ} from './mesh'
import type {XY} from './surveySites'
import {guard} from './contemporaryWall'
import {fingers,gardenLamps,gardenY,laneU,laneV,rowV} from './trevorCourtLawn'
import {gardenGrade} from './trevorCourtSite'
import {cap,stripe} from './trevorCourtPaving'
import {mix} from './trevorCourtPlan'

function edgeWall(s:Section){
  // Concrete retaining the planted terrace outside the theatre bridge.
  // The wall turns below the side stair, where the plinth is partly open.
  const zs=[11.4,13.03,14.59,16.93,19.31,21.93,laneV]
  const top=[-2.79,-2.69,-2.56,-2.62,-2.79,-2.86,-2.88]
  for(let i=1;i<zs.length;i++){
    const end=(k:number):XYZ=>[laneU(zs[k])-.041,top[k],zs[k]]
    const a=end(i-1),b=end(i)
    cap(s,a,b,.218,1.68,'#b2ab9e')
    cap(s,[a[0],a[1]+.033,a[2]],[b[0],b[1]+.033,b[2]],.248,.057,'#c6bdaf')
    if(i>1)cap(s,[a[0],a[1]-.01,a[2]-.008],[a[0],a[1]-.01,a[2]+.008],.23,1.58,'#8f8779')
  }
  const x=laneU(laneV)
  cap(s,[x-.145,-2.877,laneV],[x+.156,-2.877,laneV],.21,1.4,'#b2ab9e')
  // A smaller planting shelf returns to the landing of the upper gallery.
  cap(s,[-20.38,-1.61,13.55],[-20.38,-1.68,19.49],.195,.33,'#c9bcae')
  cap(s,[-22.63,-1.57,19.46],[-20.38,-1.68,19.46],.208,.38,'#c9bcae')
  s.block(-22.66,-21.85,-2,-.507,13.446,13.55,'#c2b6a5',SANDED)
  guard(s,[-21.75,13.45],[-22.58,13.45],-.50,true,-.50,1.07,false)
}

// The lamps on the lower cross walk have dark double heads. The higher
// entrance court instead has the campus disc standard with the silver rim.
function head(s:Section,y:number){
  const color='#383938',stem='#444543',h=4.30
  s.post(0,y-.14,0,.32,.18,'#bbb5ac',14,.311,SANDED)
  s.post(0,y+.04,0,.17,.044,stem,10,.151,ALUMINUM)
  s.post(0,y+.084,0,.085,.23,stem,9,.071,ALUMINUM)
  s.post(0,y+.314,0,.06,h-.424,stem,9,.046,ALUMINUM)
  s.box(0,y+h-.128,0,.116,.215,.544,color,ALUMINUM)
  for(const k of [-1,1]){
    s.box(0,y+h-.127,k*.226,.326,.255,.218,color,ALUMINUM)
    s.box(0,y+h-.262,k*.229,.225,.025,.147,'#fff2ca',LIGHT)
  }
}

function utilityCovers(s:Section){
  for(const [u,v] of gardenLamps)head(s.turn(u,v),gardenY(u,v))
  for(let j=0;j<5;j++){
    const x=-1.39+.52*j,z=32.05,y=gardenY(x,z)
    const w=j===0?.19:.339
    s.box(x,y-.009,z,w+.042,.052,.511,'#958e82',SANDED)
    s.lid(x-w/2,x+w/2,z-.229,z+.229,y+.019,'#c9c7bb',ALUMINUM)
    for(const k of [-1,1])s.lid(x-.032,x+.032,z+.15*k-.012,z+.15*k+.012,y+.021,'#7f7b70')
  }
  // Drainage slot at the low point along the gallery facade.
  for(const x of [-11.64,-2.67,6.26]){
    const a=x-.72,b=x+.72,z=16.51
    stripe(s,gardenGrade,[a,z],[b,z],.117,'#786e60',.007)
    for(let i=1;i<18;i++){
      const u=mix(a,b,i/18),y=gardenY(u,z)
      s.lid(u-.014,u+.014,z-.056,z+.056,y+.009,'#b9b3a4')
    }
  }
}

function panelJoints(s:Section){
  const joint=(a:XY,b:XY)=>stripe(s,gardenGrade,a,b,.012,'#9f9483',.006)
  const cuts=[-14.58,-11.60,-8.62,-5.63,-2.65,.33,3.32,6.3,9.28,12.27,15.25,18.23,21.21,24.30]
  for(const u of cuts){
    joint([u,u< -3.9?14.02:11.48],[u,16.66])
    joint([u,27.01],[u,31.42])
  }
  joint([-15.36,29.12],[26.06,29.12])
  joint([-15.36,16.68],[23.95,16.68])
  for(const [j,row] of fingers.entries()){
    const v=rowV(j)
    for(const [a,b] of row){
      joint([a+.016,v+.012],[b-.016,v+.012])
      for(let x=a+1.44;x<b-.42;x+=1.44)joint([x,v+.016],[x,rowV(j+1)-.015])
    }
  }
  for(const z of [17.88,20.17,22.45,24.76,26.97]){
    const x=2.95+Math.sqrt(18.42**2-(27.16-z)**2)
    joint([x+.08,z],[26,z])
  }
}

export function galleryGarden(s:Section){
  edgeWall(s)
  utilityCovers(s)
  panelJoints(s)
}
