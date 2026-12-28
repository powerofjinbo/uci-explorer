import type {Section} from './construction'
import {ALUMINUM,GLASS,GRANITE,LIGHT,SANDSTONE} from './mesh'
import type {XY} from './surveySites'
import {cream,halfPi,heights,ink,ivory,lime,nose,plum,shoulder,slate,slot,stone,tile} from './sciencePlan'
import {aisle,aisleWall,downlight,facet,ledge,soffitLine} from './scienceLibraryPlan'

const base=1.583,change=15.8,pane='#3e545c',ceiling='#d7d0bd'

// Pink end walls frame the open ground floor of both towers.
function front(s:Section,side:number,detail:boolean){
  const f=side>0?facet(s,[nose,slot],[nose,shoulder]):facet(s,[nose,-shoulder],[nose,-slot])
  const pier=side>0?0:f.w-(shoulder-aisle.front),end=side>0?shoulder-aisle.front:f.w
  f.q.face(0,f.w,soffitLine,change,0,stone,SANDSTONE)
  f.q.face(pier,end,base,soffitLine,0,stone,SANDSTONE)
  if(!detail)return
  f.q.face(0,f.w,heights[2]-.01,heights[2]+.01,.006,'#935d49')
  f.q.face(pier,end,heights[1]-.01,heights[1]+.01,.006,'#935d49')
  f.q.face(0,f.w,soffitLine,soffitLine+.06,.008,'#b7795f')
  for(let j=1;j<4;j++){
    const x=f.w*j/4
    f.q.face(x-.006,x+.006,soffitLine,ledge.foot,.005,'#a9705a')
  }
}

// The enclosed rooms converge on the passage. Their five tall windows step
// inwards like the teeth of a saw above a plain wall. Each facet has a solid
// panel under the glass and a fin at its projecting end.
function rooms(s:Section,side:number,detail:boolean){
  const {sill,under,first,pitch,step,fin}=aisle,glass=.08
  // Run between two plan points in the order that faces the passage.
  const wall=(east:XY,west:XY)=>side>0?facet(s,west,east):facet(s,east,west)
  const on=(u:number,out=0):XY=>[u,side*(aisleWall(u)-out)]
  const plain=(east:number,west:number,top:number)=>{
    const {q,w}=wall(on(east),on(west))
    q.face(0,w,base,top,0,ivory,SANDSTONE)
    q.face(0,w,base,4.62,.02,plum,GRANITE)
  }
  const last=first-5*pitch
  plain(nose,first,soffitLine)
  plain(first,last,under)
  plain(last,aisle.end,soffitLine)
  if(detail){
    // The joint in the splayed wall follows the level of the sills.
    const {q,w}=wall(on(nose),on(first))
    q.face(0,w,sill-.01,sill+.01,.006,'#9c8d78')
  }
  for(let i=0;i<5;i++){
    const u=first-i*pitch,east=on(u),west=on(u-pitch,step),{q,w}=wall(east,west)
    // The fin stands at the western end, whichever way the panel is read.
    const [solid,open]=side<0?[[0,fin],[fin,w]]:[[w-fin,w],[0,w-fin]]
    const [x,end]=open,mid=(x+end)/2
    q.face(0,w,under,sill,0,cream,SANDSTONE)
    q.face(solid[0],solid[1],sill,soffitLine,0,ivory,SANDSTONE)
    q.face(x,end,sill,soffitLine,-glass,pane,GLASS,detail?2:1)
    q.lid(x,end,-glass,0,sill,cream,SANDSTONE)
    // Reveals close the recess, beside the fin and against the next facet.
    for(const [h,back,near] of [[x,-glass,0],[end,0,-glass]]){
      const p=(y:number,v:number)=>q.at(h,y,v)
      s.g.quad(p(sill,back),p(soffitLine,back),p(soffitLine,near),p(sill,near),ivory,SANDSTONE)
    }
    // Behind the fin the wall returns to its own line. Its underside is open.
    const face=on(u-pitch),t=(y:number,[a,b]:XY)=>s.at(a,y,b)
    const [m,n]=side>0?[west,face]:[face,west]
    s.g.quad(t(under,n),t(soffitLine,n),t(soffitLine,m),t(under,m),ivory,SANDSTONE)
    const tri=side>0?[east,face,west]:[east,west,face]
    s.g.tri(t(under,tri[0]),t(under,tri[1]),t(under,tri[2]),'#b8a78e',SANDSTONE)
    if(!detail)continue
    for(const h of [sill+.03,sill+.8,sill+1.36,soffitLine-.03])q.box(mid,h,-glass+.034,end-x,.05,.06,slate,ALUMINUM)
    q.face(x,end,sill+.05,sill+.78,-glass+.008,ink)
    for(const h of [x+.025,end-.025])q.box(h,(sill+soffitLine)/2,-glass+.034,.05,soffitLine-sill,.06,slate,ALUMINUM)
    // Lamps under the projecting ends throw the scallops on the wall below.
    const [a,b]=on(u-pitch+.23,.17)
    downlight(s,a,under-.008,b,.09,'#ffe2b0',LIGHT,12)
    // One soffit lamp stands in front of every fin.
    const [c,d]=on(u-pitch-.25,step+.25)
    downlight(s,c,soffitLine-.006,d,.13,slate,0,12)
    downlight(s,c,soffitLine-.012,d,.095,'#ffebc6',LIGHT,12)
  }
}

function aisles(s:Section,side:number,detail:boolean){
  front(s,side,detail)
  rooms(s,side,detail)
  // The back wall meets the lower drum beside the public passage.
  const back=aisleWall(aisle.end),w=back-3.302
  const rear=s.turn(aisle.end,side*(side>0?back:3.302),-halfPi)
  rear.face(0,w,base,soffitLine,0,stone,SANDSTONE)
  if(detail)rear.face(0,w,base,4.62,.01,plum,GRANITE)
  // One continuous soffit follows the sloping room wall, over the windows.
  const p=(u:number,v:number)=>s.at(u,soffitLine,side*v),over=.2
  const pts=[p(aisle.end,slot),p(nose,slot),p(nose,aisle.front+over),p(aisle.end,back+over)] as const
  if(side>0)s.g.quad(pts[0],pts[1],pts[2],pts[3],ceiling,SANDSTONE)
  else s.g.quad(pts[3],pts[2],pts[1],pts[0],ceiling,SANDSTONE)
  for(let i=0;i<5;i++){
    const x=45.133-i*3.77,v=side*4.05
    s.post(x,3.101,v,.348,soffitLine-3.101,ivory,detail?22:9,.348,SANDSTONE)
    if(!detail)continue
    s.post(x,soffitLine-.13,v,.36,.13,lime,22,.36,SANDSTONE)
    const u=x+1.885,wall=aisleWall(u)-aisle.step
    if(i)s.box(u,soffitLine-.004,side*(slot+wall)/2,.016,.01,wall-slot,tile)
  }
}

export function scienceLibraryAisles(s:Section,detail:boolean){
  for(const side of [1,-1])aisles(s,side,detail)
}
