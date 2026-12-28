import type {Campus} from './campus'
import {axis} from './surveySites'
import {channelLetters} from './studentLetters'
import {verge,pathUV} from './jaoBridgeVerge'
import {trailingPlants} from './jaoBridgeGarden'
import {Section} from './construction'
import {ALUMINUM,ASPHALT,CYCLE_PATH,EXPOSED,FORMED,GROUND_COVER,LIGHT,MOWN,SANDED,type Batch,type XYZ} from './mesh'
import {divisions} from './studentGradeField'
import {bridgeLamps,jaoEdge,jaoGrid,mallWest,mouth,rim,signLamp,soffit,span,spring,stations,wallEast,wallTop} from './jaoBridgePlan'
import {upper,lower,overhang} from './jaoBridgeSite'

// Keep the surveyed ground triangles. In particular, a patch spanning the
// projected crown would cover the low bike lane from either approach.
function ground(s:Section){
  for(const field of [lower,upper]){
    for(const {a,b,c,finish} of field.faces){
      const low=field===lower
      const u=(a[0]+b[0]+c[0])/3,v=(a[2]+b[2]+c[2])/3
      const road=finish==='stall'
      const turf=low?Math.abs(v)<12?'#594e3d':v>12&&u>-.1?'#678134':'#76904a':
        v<0?'#5a7438':Math.abs(u)<6.45?'#637e41':u<0?'#607c38':'#577334'
      const color=road?low?(v< -14?'#716e69':'#5c5a5a'):'#59585b':
        finish==='red'?'#aa775e':finish==='stone'?'#c0b297':turf
      const lane=road&&low&&v>0,plant=finish==='road'&&v>0
      const material=lane?CYCLE_PATH:plant?GROUND_COVER:road?ASPHALT:finish==='road'?MOWN:EXPOSED
      s.g.tri(s.at(...a),s.at(...b),s.at(...c),color,material)
      if(lane||plant)s.g.mapUV(...pathUV(a),...pathUV(b),...pathUV(c))
    }
    for(const {a,b,drop} of field.edges){
      const v=(p:XYZ)=>s.at(p[0],p[1]-drop,p[2])
      const line=[s.at(...a),s.at(...b),v(b),v(a)]
      s.g.quad(line[0],line[1],line[2],line[3],'#71634f',FORMED)
      s.g.quad(line[3],line[2],line[1],line[0],'#71634f',FORMED)
    }
  }
}

// The two portal curves are skew to the barrel. Carry the tangent
// normals right around the soffit so the grazing light does not step
// from bay to bay. Clip the cast seams to each of the curved mouths.
function vault(s:Section){
  const {c,s:t}=s.grid
  const normal=(u:number,v:number):XYZ=>{
    const du=(soffit(u+.002,v)-soffit(u-.002,v))/.004
    const dv=(soffit(u,v+.002)-soffit(u,v-.002))/.004
    const l=Math.hypot(du,1,dv)
    return [(c*du-t*dv)/l,-1/l,(t*du+c*dv)/l]
  }
  const sections=(u:number)=>[mouth(u,-1),-10.383,-7.63,-4.884,-2.137,.61,3.357,6.104,8.851,11.598,mouth(u,1)]
  // The daylight atlas already resolves the deep shadow at midspan.
  // Keep the cast concrete pale so reflected light reaches the path.
  const edge=(u:number,v:number)=>s.at(u,soffit(u,v),v)
  for(let j=1;j<stations.length;j++){
    const a=stations[j-1],b=stations[j]
    const l=sections(a),r=sections(b)
    for(let i=1;i<l.length;i++){
      const p=[edge(a,l[i-1]),edge(b,r[i-1]),edge(b,r[i]),edge(a,l[i])]
      const n=[normal(a,l[i-1]),normal(b,r[i-1]),normal(b,r[i]),normal(a,l[i])]
      s.g.smoothPanel(p,n,'#b2a998',FORMED,l[i-1],a,l[i]-l[i-1],b-a)
      if(i===l.length-1)continue
      const at=(u:number,d:number)=>s.at(u,soffit(u,l[i])-.007,l[i]+d)
      s.g.quad(at(a,-.008),at(b,-.008),at(b,.008),at(a,.008),'#433d35')
    }
    for(const side of [-1,1]){
      const line=(u:number,h=rim(u,side))=>{
        const v=mouth(u,side),bottom=soffit(u,v)+h-rim(u,side)
        return [s.at(u,bottom,v),s.at(u,h-.072,v),s.at(u,h-.059,v+.022*side),
          s.at(u,h-.024,v+.022*side),s.at(u,h,v-.009*side),
          s.at(u,h+.008,v-overhang*side),s.at(u,h-.209,v-overhang*side)]
      }
      const cast=(p:XYZ[],q:XYZ[])=>{
        for(let i=1;i<p.length;i++){
          const color=i===1?'#e0d3b9':i===2?'#988672':i===5?'#ded2b9':'#d8c8b1'
          s.g.quad(p[i-1],q[i-1],q[i],p[i],color,i===1?FORMED:SANDED)
        }
      }
      cast(line(side>0?a:b),line(side>0?b:a))
      if(side<0&&j===stations.length-1){
        // Beyond the open vault the northeast rim dives into the bank.
        // Bright returns at u=6.47 and 6.55 are on its rear lip.
        let q=line(b),foot=s.at(b,-8.71,mouth(b,side))
        for(const [u,h] of [[6.468,-7.545],[6.5,-7.697],[6.55,-8.022],[6.69,-8.399]]){
          const p=line(u,h),base=s.at(u,-8.99,mouth(u,side))
          cast(p,q)
          s.g.quad(base,foot,q[0],p[0],'#877561',FORMED)
          q=p;foot=base
        }
      }
      if(j%6===0&&j<stations.length){
        const v=mouth(b,side)
        s.pipe([b,soffit(b,v),v+side*.004],[b,rim(b,side)-.066,v+side*.004],.007,'#ad9b80',4)
      }
    }
  }
  // The floor rises at the haunches. Close the short side returns well
  // below turf, including the small residual gap on the northwest bank.
  for(const u of [-span,span]){
    const l=sections(u)
    for(const side of [-1,1]){
      const v=mouth(u,side),b=v-side*overhang,h=rim(u,side)
      const p=[s.at(u,h,v),s.at(u,h+.008,b),s.at(u,h-.346,b),
        s.at(u,Math.min(h-.58,spring(u,side)-.04),v)]
      if(u*side>0)p.reverse()
      s.g.quad(p[0],p[1],p[2],p[3],'#d8c8b1',SANDED)
    }
    for(let i=1;i<l.length;i++){
      const a=l[u>0?i:i-1],b=l[u>0?i-1:i]
      s.g.quad(edge(u,a),edge(u,b),s.at(u,-9.03,b),s.at(u,-9.03,a),'#877561',FORMED)
    }
  }
}

// A continuous solid guard, a horizontal reveal under the lighter cap
// and screened recessed lights facing the pedestrian deck.
function parapet(s:Section,side:number){
  const xs=divisions(mallWest,wallEast(side),3.15)
  const line=(u:number)=>{
    const v=jaoEdge(u,side),y=wallTop(u)+(side<0?0:-.046)
    const p=(d:number,h:number)=>s.at(u,y+h,v+d)
    return [p(.284,-1.975),p(.284,-.286),p(.259,-.286),p(.259,-.248),p(.314,-.248),
      p(.314,-.025),p(.291,0),p(-.291,0),p(-.314,-.025),p(-.314,-.248),
      p(-.259,-.248),p(-.259,-.286),p(-.284,-.286),p(-.284,-1.975)]
  }
  for(let i=1;i<xs.length;i++){
    const a=xs[i-1],b=xs[i],p=line(a),q=line(b)
    for(let j=1;j<p.length;j++){
      const body=j===1||j===13,cut=j===3||j===11
      s.g.quad(p[j-1],q[j-1],q[j],p[j],body?'#bfaf99':cut?'#726559':'#cfc2ac',body?FORMED:SANDED)
    }
    if(i+1<xs.length)for(const k of [-1,1]){
      const v=jaoEdge(b,side)+k*.285,y=wallTop(b)+(side<0?0:-.046)
      s.pipe([b,y-.981,v],[b,y-.286,v],.006,'#978b79',4)
      s.pipe([b,y-.246,v+k*.03],[b,y-.025,v+k*.03],.006,'#aca08c',4)
    }
    const u=(a+b)*.5,y=wallTop(u)-.486+(side<0?0:-.046)
    const e=s.turn(u,jaoEdge(u,side),Math.atan2(jaoEdge(b,side)-jaoEdge(a,side),b-a)+(side>0?Math.PI:0))
    e.box(0,y,.285,.329,.235,.033,'#a19d91',ALUMINUM)
    e.face(-.146,.146,y-.093,y+.093,.304,'#4b4942')
    for(const k of [-.062,-.021,.021,.062])e.box(0,y+k,.312,.287,.013,.019,'#aaa497',ALUMINUM)
  }
  for(const end of [mallWest,wallEast(side)]){
    const p=line(end)
    for(let j=1;j<=6;j++){
      const k=13-j
      if(end===mallWest)s.g.quad(p[j-1],p[j],p[k],p[k+1],'#c4b69c',SANDED)
      else s.g.quad(p[k+1],p[k],p[j],p[j-1],'#c4b69c',SANDED)
    }
  }
}

function lantern(e:Section,y:number){
  e.post(0,y-.09,0,.146,.37,'#ada58f',12,.138,EXPOSED)
  e.post(0,y+.273,0,.088,2.663,'#ada897',12,.068,EXPOSED)
  e.post(0,y+2.904,0,.073,.085,'#323030',10,.143,ALUMINUM)
  e.post(0,y+2.983,0,.149,.754,'#f2ecd9',8,.149,LIGHT)
  for(let j=0;j<8;j++){
    const a=j*Math.PI*.25
    e.post(.151*Math.sin(a),y+2.98,.151*Math.cos(a),.014,.764,'#29282a',6)
  }
  e.post(0,y+3.735,0,.177,.069,'#343331',8,.171,ALUMINUM)
  e.post(0,y+3.802,0,.138,.043,'#403e3d',8,.033,ALUMINUM)
  e.post(0,y+2.964,0,.169,.047,'#343331',8,.168,ALUMINUM)
}

function sharedPath(e:Section,y:number){
  const gold='#f3b526',ink='#302d29',panel='#232426'
  lantern(e,y)
  for(const h of [.522,2.101,2.559])e.post(0,y+h,0,.093,.028,'#d7d2bb',12,.093,ALUMINUM)
  e.box(0,y+2.345,.103,.354,.544,.021,ink,ALUMINUM)
  e.face(-.169,.169,y+2.083,y+2.609,.115,gold)
  e.face(-.162,.162,y+2.339,y+2.602,.117,panel)
  for(const [word,h,width] of [['SHARED',2.469,.297],['PATH',2.362,.205]] as const)
    channelLetters(e,word,width,y+h,.082,.119,gold,gold,gold,.002)
  const line=(a:number,b:number,c:number,d:number,w=.006)=>
    e.pipe([a,y+2.153+b,.122],[c,y+2.153+d,.122],w,ink,5)
  const circle=(x:number,h:number,r:number)=>{
    for(let j=0;j<11;j++){
      const a=j*Math.PI*2/11,b=(j+1)*Math.PI*2/11
      line(x+r*Math.cos(a),h+r*Math.sin(a),x+r*Math.cos(b),h+r*Math.sin(b),.003)
    }
  }
  for(const x of [-.124,-.032])circle(x,0,.033)
  line(-.124,0,-.064,.052);line(-.064,.052,-.033,.003)
  line(-.064,.052,-.113,.054);line(-.113,.054,-.077,.012)
  line(-.077,.012,-.124,0);line(-.077,.012,-.063,.051)
  line(.062,-.043,.098,.036,.009);line(.098,.036,.144,-.04,.009)
  line(.098,.036,.107,.105,.012);line(.107,.093,.046,.042)
  line(.107,.087,.145,.047);circle(.111,.13,.013)
}

export function jaoBridge(g:Batch,world?:Campus){
  const s=new Section(g,jaoGrid)
  ground(s)
  vault(s)
  parapet(s,-1)
  parapet(s,1)
  for(const [x,z] of bridgeLamps)lantern(s.turn(x,z,.1),lower.level(x,z)!)
  if(world){
    verge(s,world)
    trailingPlants(s,world)
    const {x,z}=signLamp
    sharedPath(new Section(g,axis(x,z,-.277)),world.ground(x,z))
  }
}
