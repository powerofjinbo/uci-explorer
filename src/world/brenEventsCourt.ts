import {Section} from './construction'
import {ALUMINUM,EXPOSED,SANDED,type Batch,type XYZ} from './mesh'
import {brenEventsGrid} from './surveySites'
import {courtPaving} from './highBayPaving'
import {brink,eventsCourt,headwall,wallCap,wallPosts} from './brenEventsSite'

const warm='#c9bfaa',cap='#d7ccbb',seam='#7e7566',overcast='#aaa797',steel='#717a80'
const at=(u:number,v:number)=>eventsCourt.level(u,v)!

// One wall runs from the rounded ticket corner to the return path.
// Its coping falls roughly 1.2 metres. The full, exposed lawn elevation
// is completely different from the low parapet seen from the booth.
function retaining(t:Section){
  const p=t.at
  for(let i=1;i<wallPosts.length;i++){
    const v=wallPosts[i-1],d=wallPosts[i]
    const y=wallCap(v),h=wallCap(d)
    for(const k of [-1,1]){
      const u=brink+k*.15,x=brink+k*.175
      const face=(a:XYZ,b:XYZ,c:XYZ,e:XYZ,m:string)=>{
        if(k===1)t.g.quad(a,b,c,e,m,EXPOSED)
        else t.g.quad(e,c,b,a,m,EXPOSED)
      }
      face(p(u,-9.344,v),p(u,y-.074,v),p(u,h-.074,d),p(u,-9.344,d),warm)
      face(p(x,y-.074,v),p(x,y,v),p(x,h,d),p(x,h-.074,d),overcast)
      if(i>1)t.box(u,(y-9.3)/2,v,.027,9.173+y,.023,seam,SANDED)
    }
    t.g.quad(p(brink-.175,y,v),p(brink-.175,h,d),p(brink+.175,h,d),p(brink+.175,y,v),cap,EXPOSED)
    if(i===wallPosts.length-1){
      t.face(brink-.15,brink+.15,-9.3,h,d,warm,EXPOSED)
      t.box(brink,h-.036,d,.35,.072,.022,overcast,SANDED)
    }
  }
  t.block(6.786,brink+.172,-9.347,-1.062,headwall-.162,headwall+.132,warm,EXPOSED)
}

// Short cast seats at each side of the northeast doors and at the
// corner of the east lawn. The upper block is set back from the base.
function seat(t:Section,u:number,v:number,a:number,w:number){
  const s=t.turn(u,v,a),y=at(u,v)
  s.box(0,y+.111,0,w-.247,.443,.515,'#a79e8c',EXPOSED)
  s.box(0,y+.381,0,w,.169,.737,warm,EXPOSED)
  s.box(0,y+.651,-.251,w-.072,.377,.224,'#c8bca5',SANDED)
  s.box(0,y+.842,-.251,w-.069,.033,.235,cap,EXPOSED)
}
export function brenEventsCourt(g:Batch){
  const s=new Section(g,brenEventsGrid)
  const mark=courtPaving(s,eventsCourt,(u,v)=>v>32&&u<brink)
  retaining(s)
  seat(s,42.327,20.986,0,1.102)
  seat(s,42.207,27.941,Math.PI,1.154)
  seat(s,29.345,50.629,Math.PI/2,1.846)
  // Larger apron pours follow the fall to the turning circle.
  for(const v of [49.596,52.563,55.434,58.578,61.571])mark([7.249,v],[v<55?30.51:50.88,v],.018)
  for(const u of [10.31,13.428,16.558,19.668,22.797,25.924,29.043])mark([u,u>18&&u<28?46.585:49.623],[u,61.536])
  for(const v of [-52.217,-48.405])mark([3.531,v],[9.094,v])
  for(const u of [40.929,43.804,46.682]){
    mark([u,20.655],[u,28.351])
    mark([u,-34.85],[u,-23.55])
  }
  for(const u of [4.25,8.42]){
    const y=at(u,-47.569)
    s.post(u,y-.069,-47.569,.1,.119,overcast)
    s.post(u,y,-47.569,.072,.842,steel,9,.074,ALUMINUM)
  }
}
