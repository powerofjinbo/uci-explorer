import {lockSeams} from './plazaSeams'
import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,BOND,LIGHT,MEMBRANE,STANDING_SEAM,TILE_BASE,type Batch} from './mesh'
import {brick,buff,chocolate,clay,coal,denim,flashing,graphite,halfSide as side,lectureBase as base,
  lectureDesk as lobbyTop,lectureLobby,lectureOutline,lectureSeat as face,metal,moduleWidth as unit,
  pierWidth,posts,putty,signs,sill,soffit,soldier,turn,whiteSteel} from './plazaPlan'
import {brickPier} from './plazaWindows'
import {outlineAt,socialLectureGrid} from './surveySites'

const flat=10.57,cap=11.035
const spring=-12.215,back=-25.539
const arch=(x:number,front:boolean)=>{
  const r=front?25.474:23.631
  return (front?13.744:13.756)-r+Math.sqrt(r*r-x*x)
}

// Two barrel sections with different chords and slightly different
// radii. Only the narrower vault continues to the recessed entrance.
function roof(s:Section,front:boolean,detail:boolean){
  const {at,g}=s
  const edge=front?side:11.626
  const radius=front?25.474:23.631
  const count=detail?(front?24:46):12
  const angle=Math.asin(edge/radius)
  const z=front?spring:back,v=front?0:spring
  const start=front?z+.151:z+.359,end=front?v-.342:v-.151
  for(let i=0;i<count;i++){
    const a=(2*i/count-1)*angle,b=a+2*angle/count
    const x=radius*Math.sin(a),p=radius*Math.sin(b)
    const y=arch(x,front),h=arch(p,front)
    g.quad(at(x,y,start),at(x,y,end),at(p,h,end),at(p,h,start),clay,STANDING_SEAM)
    g.mapUV(start,radius*a,end,radius*a,end,radius*b,start,radius*b)
    if(detail)lockSeams(s,x,p,y,h,start,end)
    for(const d of signs){
      if(d<0&&front)continue
      const side=d===1?v:z
      const u=d===1?p:x,k=d===1?h:y,w=d===1?x:p,t=d===1?y:h
      const under=front?cap-.077:flat-.052
      const lip=front?.254:d===1?.166:.27
      const lo=d===1?end:z,hi=d===1?front?v:v+.153:start
      g.quad(at(u,under,side),at(u,k+lip,side),at(w,t+lip,side),
        at(w,under,side),buff,BOND)
      g.quad(at(x,y+lip,lo),at(x,y+lip,hi),at(p,h+lip,hi),at(p,h+lip,lo),sill,ALUMINUM)
      g.quad(at(u,k+lip-.086,side+d*.018),at(u,k+lip+.008,side+d*.018),
        at(w,t+lip+.008,side+d*.018),at(w,t+lip-.086,side+d*.018),flashing,ALUMINUM)
      if(!detail)continue
      const r=d===1?lo:hi
      g.quad(at(w,t-.083,r),at(w,t+lip,r),at(u,k+lip,r),at(u,k-.083,r),putty,ALUMINUM)
    }
  }
  for(const sign of signs){
    const t=s.turn(sign*edge,0,-sign*turn)
    const a=sign===1?-v:z,b=sign===1?-z:v
    const y=arch(edge,front)
    t.face(a,b,flat-.117,y+.174,0,brick,BOND)
    t.box((a+b)*.5,y+.198,-.048,b-a,.077,.164,putty,ALUMINUM)
    if(!front){
      t.box((a+b)/2,flat+.022,.411,b-a,.113,.947,graphite,MEMBRANE)
      if(detail)for(const x of [a+.726,b-.726])t.box(x,flat+.112,.327,.311,.129,.372,metal)
    }
  }
  if(!detail||front)return
  // Two offset lines of roof anchors straddle the crown.
  for(const line of signs)for(let k=-6;k<=6;k++){
    const x=k*.951,z=spring-6.609+line*2.162
    const h=arch(x,false)
    s.box(x,h+.061,z,.149,.173,.235,graphite,ALUMINUM)
    s.post(x,h+.083,z,.049,.146,metal,6,.028)
  }
}

function envelope(s:Section,detail:boolean){
  s.g.cap(outlineAt(s.grid,lectureOutline),[],flat,'#8f8272',MEMBRANE)
  s.edges(lectureOutline,(t,i,w)=>{
    const high=i===0?cap-.077:cap
    t.face(0,w,lobbyTop,high,0,buff,BOND)
    if(i===0||i===1||i===lectureOutline.length-1)return
    t.box(w/2,cap+.016,-.103,w+.019,.079,.283,putty,ALUMINUM)
    if(i>=2&&i<=5||i>=15&&i<=17){
      const depth=i===2||i===17?1.379:.849
      t.block(0,w,lobbyTop+.015,lobbyTop+.174,-depth,-.019,soffit)
    }
    t.box(w/2,(cap+flat)/2,-.118,w,cap-flat,.22,brick,BOND)
    if(detail){
      for(let x=1.51;x<w;x+=unit){
        t.face(x-.082,x+.082,cap-.782,cap-.613,.009,'#7c5842',BOND)
      }
    }
  })
  s.edges(lectureLobby,(t,i,w)=>{
    const level=i===0?base:Math.max(4.245,base-.515)
    t.face(0,w,level-2.521,level+1.132,0,i===0?denim:chocolate,TILE_BASE)
    t.face(0,w,level+1.132,lobbyTop+.033,0,buff,BOND)
    if(!detail)return
    if(i===0){
      for(const d of signs){
        const x=10.221+d*7.723
        t.face(x-1.197,x+1.197,base,base+2.521,.027,coal)
        for(const k of signs){
          const mid=x+k*.565
          t.box(mid,base+1.191,.083,1.094,2.382,.068,whiteSteel,ALUMINUM)
          const handle=x+k*.163
          t.box(x+k*.109,base+1.174,.126,.118,.183,.019,'#7e7c73',ALUMINUM)
          for(const f of signs)t.box(handle+f*.103,base+1.17,.158,.029,.038,.083,metal,ALUMINUM)
          t.box(handle,base+1.17,.204,.248,.034,.029,'#393c3c',ALUMINUM)
          t.box(mid,base+.159,.123,1.044,.257,.013,'#a59f90',ALUMINUM)
          t.box(mid,base+2.287,.139,.513,.107,.048,'#b2afa6',ALUMINUM)
          t.pipe([mid,base+2.341,.145],[x+k*.979,base+2.419,.103],.013,sill,6)
          t.box(x+k*.207,base+1.482,.125,.279,.162,.013,'#243e58')
          for(const b of [.014,-.011])t.face(x+k*.207-.083,x+k*.207+.083,
            base+1.482+b,base+1.491+b,.133,'#d9e0e7')
        }
      }
    }else if(w>5){
      const mid=w/2
      t.face(mid-1.06,mid+1.06,level-.65,level+2.343,.017,putty,ALUMINUM)
      t.face(mid-.024,mid+.024,level-.65,level+2.34,.024,graphite)
      t.box(mid,level+2.451,.178,2.326,.087,.398,sill,ALUMINUM)
    }
  })
}

function entry(s:Section,text?:Inscriptions){
  for(const x of posts)brickPier(s,x,0,pierWidth,pierWidth,base,lobbyTop)
  for(const d of signs)brickPier(s,d*9.171,-1.145,pierWidth,pierWidth,base,lobbyTop)
  s.block(-side,side,lobbyTop,lobbyTop+.136,face,-.006,soffit)
  for(const d of signs){
    s.box(d*8.192,lobbyTop+.063,-1.84,3.09,.126,1.361,soffit)
    const t=s.turn(d*9.722,-1.146,d>0?-turn*.5:turn*.5)
    t.box(d*.112,lobbyTop+.173,-.318,.567,.346,.664,soffit)
    const q=s.turn(d*11.306,-3.22,d>0?-turn:turn)
    brickPier(q,0,.116,1.104,1.139,base,lobbyTop)
  }
  if(!text)return
  for(let k=-1;k<=1;k++){
    const x=unit*k
    const y=12.611-.181*Math.abs(k)
    s.face(x-.11,x+.11,y-.498,y+.483,.007,soldier,BOND)
    s.face(x-.073,x+.073,y-.492,y+.456,.017,'#6b5141',BOND)
  }
  for(const d of signs)s.face(d*6.046-.105,d*6.046+.105,12.247,12.452,.011,coal)
  text.put(s.at(0,9.632,.04),s.grid.angle,'SOCIAL  SCIENCE  LECTURE  HALL',4.032,.247,'#3b302d')
  for(const x of [-1.5,-.5,.5,1.5]){
    s.post(x*unit,lobbyTop-.061,-1.442,.15,.069,metal,10)
    s.post(x*unit,lobbyTop-.074,-1.442,.117,.027,'#f1dec6',10,.117,LIGHT)
  }
}

export function socialLecture(g:Batch,text?:Inscriptions){
  const s=new Section(g,socialLectureGrid)
  envelope(s,!!text)
  entry(s,text)
  roof(s,false,!!text)
  roof(s,true,!!text)
}
