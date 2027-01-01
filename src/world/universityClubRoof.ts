import type {Section} from './construction'
import {ALUMINUM, LIGHT, LOUVER, PANTILES, SANDED, shade} from './mesh'
import {
  eastHip,entryU,hallHip,ivory,light,linkEave,linkEdges,linkHalf,linkSoffit,
  soffit,steel,trim,westHip,type Hip,
} from './universityClubPlan'
import {clubPlant} from './universityClubPlant'

const shingle='#736b64',hipTile='#726960',gutter='#463e38'
const flank=['#726b66','#726962','#786f66','#6f6760']
const quarter=Math.PI/2

// The high lip casts a short, continuous shadow on the next course.
// Texture coordinates remain parallel to the eave as the strips narrow.
function tiles(t:Section,rx:number,rz:number,apex:number,eave:number,neck:number,
  notch:boolean,detail:boolean,color:string,clip?:{left:number,right:number,end:number}){
  const {at:p,g}=t
  const field=(start:number,end:number,cut:number)=>{
    const modules=Math.max(1,Math.round((end-start)*Math.hypot(rz,apex-eave)/.313))
    const n=detail?modules:1,lip=detail?.022:0
    const butt=shade(color,.733)
    for(let j=0;j<n;j++){
      const a=start+(end-start)*j/n,b=start+(end-start)*(j+1)/n
      const hi=apex+(eave-apex)*a-lip*.5,lo=apex+(eave-apex)*b+lip*.5
      const top=(n-j)*.356*modules/n,base=(n-j-1)*.356*modules/n
      const course=(x:number,y:number,l:number,r:number)=>{
        if(clip){
          x=Math.max(x,-clip.left)
          l=Math.max(l,-clip.left)
          y=Math.min(y,clip.right)
          r=Math.min(r,clip.right)
        }
        g.quad(p(x,hi,a*rz),p(l,lo,b*rz),p(r,lo,b*rz),p(y,hi,a*rz),color,PANTILES)
        g.mapUV(x,top,l,base,r,base,y,top)
        if(detail)t.face(l,r,lo-lip,lo,b*rz,butt)
      }
      if(cut){
        course(-a*rx,-cut,-b*rx,-cut)
        course(cut,a*rx,cut,b*rx)
      }else course(-a*rx,a*rx,-b*rx,b*rx)
    }
  }
  // The two air handlers interrupt only the north slope of the east hip.
  if(notch){
    const end=3.827/rz
    field(neck/rz,end,0)
    field(end,1,3.442)
  }else field(neck/rz,clip?clip.end/rz:1,0)
  const inner=neck/rz,limit=clip?Math.min(clip.end,clip.right)/rz:1
  t.pipe([rx*inner,apex+(eave-apex)*inner+.023,neck],[rx*limit,apex+(eave-apex)*limit+.023,rz*limit],
    rx<4?.051:.087,hipTile,detail?8:4)
}

// The white curb flares at its foot. Above the two banks of louvers is a
// much darker, steeper pyramidal rooflight with light metal glazing bars.
function lantern(s:Section,r:Hip,detail:boolean){
  const a=r.neck,b=a-.19,h=r.apex-r.pitch*a-.043,y=r.glass,cap=b+.037
  for(let i=0;i<4;i++){
    const t=s.turn(0,0,i*quarter),{at:p,g}=t
    g.quad(p(-a,h,a),p(a,h,a),p(b,y-.137,b),p(-b,y-.137,b),ivory,SANDED)
    t.face(-b,b,y-.141,y-.092,b,trim)
    t.face(-cap,cap,y-.092,y,cap,steel,ALUMINUM)
    t.lid(-cap,cap,cap,b,y-.092,steel,ALUMINUM)
    g.tri(p(-cap,y,cap),p(cap,y,cap),p(0,r.peak,0),'#34363b',ALUMINUM)
    t.pipe([cap,y+.009,cap],[0,r.peak+.011,0],.036,'#c2bfb6',detail?6:4)
    if(!detail)continue
    t.box(0,y-.156,b,2*b+.11,.068,.094,trim,ALUMINUM)
    t.box(0,h+.079,a-.014,2*a,.116,.078,gutter,ALUMINUM)
    const z=(level:number)=>a-(level-h)*(a-b)/(y-.137-h)
    const bottom=h+.096,head=y-.188,w=b*.685
    for(const u of [-w,.026]){
      const v=u+w-.026
      g.quad(p(u,bottom,z(bottom)+.009),p(v,bottom,z(bottom)+.009),
        p(v,head,z(head)+.009),p(u,head,z(head)+.009),'#bcb9b0',LOUVER)
    }
    for(let j=0;j<7;j++){
      const k=bottom+(head-bottom)*(j+.5)/7,d=z(k)
      g.quad(p(-w,k-.012,d+.064),p(w,k-.012,d+.064),p(w,k+.034,d+.01),p(-w,k+.034,d+.01),trim,ALUMINUM)
    }
    t.pipe([0,y+.009,cap],[0,r.peak+.008,0],.015,'#aea9a1',4)
  }
}

export function downlight(s:Section,x:number,z:number,y:number,r=.086){
  const {g,at:p}=s
  // A dark bezel separates the warm lens from the illuminated soffit.
  for(const k of [0,1]){
    const a=k?r*1.08:r*1.429,h=k?y-.019:y-.009
    const at=(i:number)=>p(x+a*Math.cos(i*Math.PI/4),h,z+a*Math.sin(i*Math.PI/4))
    for(let j=1;j<7;j++)g.tri(at(0),at(j),at(j+1),k?light:'#776c5d',k?LIGHT:ALUMINUM)
  }
}

function roomRoof(s:Section,r:Hip,detail:boolean){
  const center=s.turn(r.u,r.v),w=r.r,h=r.apex-r.pitch*w
  for(let i=0;i<4;i++){
    const t=center.turn(0,0,i*quarter),{at:p,g}=t
    const open=r===eastHip&&i===2
    // The tiled fields stop at a taller flashing where the ballroom meets
    // the kitchen membrane. The garden sides retain their full overhang.
    const edge=r===hallHip?[8.789,9.206,9.119,8.787]:[w,w,w,w]
    const limit={left:edge[(i+1)%4],right:edge[(i+3)%4],end:edge[i]}
    tiles(t,w,w,r.apex,h,r.neck,open,detail,flank[i],limit)
    const skip=open||r===westHip&&i===3||r===hallHip&&i===0
    const d=r.soffit
    const line=limit.end,eave=r.apex-r.pitch*line
    const l=-limit.left,a=limit.right
    if(open){
      t.face(l,-3.442,d,eave+.016,line,gutter,ALUMINUM)
      t.face(3.442,a,d,eave+.016,line,gutter,ALUMINUM)
    }else{
      t.face(l,a,d,eave+.016,line,gutter,ALUMINUM)
      if(r===hallHip&&i===0)t.face(l,a,17.211,d,line-.038,ivory,SANDED)
      if(r===hallHip&&i===3)t.face(l,.065,17.211,d,line-.038,ivory,SANDED)
      if(r===hallHip&&i===1)t.face(4.137,a,17.211,d,line-.038,ivory,SANDED)
    }
    // Leave the vault open in the centre, including in the shadow mesh.
    g.quad(p(l,d,line),p(-w+1.7,d,w-1.7),p(w-1.7,d,w-1.7),p(a,d,line),soffit,SANDED)
    if(!detail||skip)continue
    t.box((l+a)/2,eave-.023,line+.013,a-l+.089,.082,.098,steel,ALUMINUM)
    t.box((l+a)/2,d+.019,line-.004,a-l+.036,.045,.046,'#81776b',ALUMINUM)
    if(r===eastHip)continue
    const count=r===westHip?10:12
    for(let j=0;j<count;j++)downlight(t,(2*j+1-count)*(w-.56)/count,w-.57,d)
  }
  lantern(center,r,detail)
}

function entranceRoof(s:Section,detail:boolean){
  const w=linkHalf,y=linkSoffit
  for(let k=0;k<3;k++){
    const a=linkEdges[k],b=linkEdges[k+1],d=(b-a)/2
    const t=s.turn(entryU,(a+b)/2)
    const width=k===2?w:2.985
    for(let j=0;j<4;j++){
      const e=t.turn(0,0,j*quarter),x=j%2?d:width,z=j%2?width:d
      tiles(e,x,z,19.518,k===1?18.142:k===0?18.105:linkEave,.025,false,detail,shingle)
      const end=(j===0&&k===2)||(j===2&&k===0)||j%2
      if(!end)continue
      e.face(-x,x,y,k===2?linkEave:18.152,z,trim,SANDED)
      e.face(-x,x,linkEave-.092,linkEave+.007,z+.011,steel,ALUMINUM)
      e.block(-x,x,y,y+.057,z-.84,z+.006,ivory,SANDED)
      if(detail){
        e.box(0,linkEave-.015,z+.026,2*x+.053,.047,.064,gutter,ALUMINUM)
        if(j===0||j===2)for(const l of [-1.71,1.71])downlight(e,l,z-.42,y)
      }
    }
    t.box(0,19.508,0,.156,.076,.156,hipTile)
    // Solid returns rise from the lower roofs to the white link fascia.
    if(k<2)for(const x of [-width+.082,width-.082])t.box(x,17.429,0,.145,.48,d*2,ivory,SANDED)
    t.block(-w+.806,w-.806,y+.286,y+.339,-d,d,soffit,SANDED)
    for(const x of [-w+.844,w-.844])t.box(x,y+.15,0,.076,.321,d*2,ivory,SANDED)
    if(k===2||k===0)t.box(0,y+.15,(k-1)*(d-.835),w*2-1.65,.321,.074,ivory,SANDED)
  }
  // Both saddles have a short cross-ridge. They do not drain all the way
  // down to the eaves between the three peaks.
  for(const z of [linkEdges[1],linkEdges[2]]){
    const p=s.turn(entryU,z).at
    for(const k of [-1,1]){
      const a=2.746*k,b=.812
      s.g.quad(p(0,18.408,-k*b),p(0,18.408,k*b),p(a,18.254,k*b),p(a,18.254,-k*b),shingle,PANTILES)
      s.g.mapUV(-b,2.744,b,2.744,b,0,-b,0)
    }
  }
}

export function clubRoof(s:Section,detail:boolean){
  roomRoof(s,westHip,detail)
  roomRoof(s,eastHip,detail)
  roomRoof(s,hallHip,detail)
  entranceRoof(s,detail)
  clubPlant(s,detail)
}
