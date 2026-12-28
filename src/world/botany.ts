import * as T from 'three'
import { random, TAU, clamp, lerp } from './campus'
import { pygmyDate } from './pygmyDate'
import { fineBranches } from './fineBranches'
import { standardMyrtle } from './myrtle'
import { Habit,species } from './species'
import { Geometry, at, along } from './branch'

type V=T.Vector3
type Range=(min:number,max:number)=>number
function stream(seed:number):Range {
  const rng=random(seed)
  return (min,max)=>min+(max-min)*rng()
}

const phi=TAU*.38196601125
// The middle of every branch has a slight dogleg. Sample the same spine
// in all the meshes, so a distant fork grows into the detailed scaffold.
function joint(start:V,end:V,fraction:number,a:number,x:number,y:number) {
  return start.clone().lerp(end,fraction).add(at(a,x,y))
}

export function treeTemplate(form:Habit,lod:number) {
  const seed=5117+form*541
  const r=stream(seed), detail=stream(seed+41), surface=stream(seed+94)
  const {base,radius,leaf,twig,distant,trunk:bark}=species[form]
  const trunk=new T.Color(bark)
  const canopy=new Geometry(base)
  const wood=new Geometry(base)
  const near=lod===0,medium=lod===1,outer=lod===2
  const palm=form===Habit.Palm,stone=form===Habit.StonePine,torrey=form===Habit.TorreyPine
  const column=form===Habit.Column,whorls=form===Habit.Araucaria,canary=form===Habit.CanaryPine
  const cone=column||canary||whorls||form===Habit.AfghanPine
  const gum=form===Habit.Gum||form===Habit.Ironbark
  const carob=form===Habit.Carob,fig=form===Habit.Fig,oak=form===Habit.LiveOak
  const weeping=gum||form===Habit.Pepper
  const plane=form===Habit.Sycamore
  const airy=weeping||plane||form===Habit.Jacaranda||form===Habit.Redbud
  const spacing=plane?.674:weeping?.759:fig?.978:airy?.741:oak?.896:carob?.887:.821
  const flowers=leaf===4||leaf===5
  const table=stone||torrey
  const low=table ? (stone?.179:.236) : fig?.167 : carob?.217:gum ? base*.704:base*.731
  const top=palm?.85:cone?.969:table?.824:gum?.831:.777
  const axis=r(0,TAU), bend=r(.021,.057)*(cone?.469:gum?1.37:1)
  const center=(h:number)=>at(axis+.58*Math.sin(h*8),h*bend*(1+.41*Math.sin(14*h)),h)
  const tone=(scale=1)=>new T.Color(
     surface(.896,1.079),surface(.92,1.06),surface(.869,1.083)
  ).multiplyScalar(scale)
  const limb=(line:V[],thickness:number[],sides:number,scale=1)=>{
    wood.limb(line,thickness,sides,trunk.clone().multiplyScalar(scale*surface(.854,1.101)),surface(0,.93))
  }
  const trunkRadius=(h:number)=>{
    const taper=palm?(.951-.111*h+.185*Math.abs(h-.327)**2):1.038-.834*clamp((h-.084)/(top-.051))**1.069
    const root=Math.max(0,1-h*12.3)
    if(fig&&lod<=1)return radius*(.531*taper+.898*Math.min(1,root*root))
    return radius*(taper+(fig?1.058:palm?.278:.584)*Math.min(1,root*root))
  }
  const stem=(ys:number[],sides:number)=>{
    limb(ys.map(center),ys.map(trunkRadius),sides)
  }
  if(lod===3) {
    stem([-.047,Math.min(top,base+.249)],3)
    // Interlocking crown sections read correctly from both street and air.
    for(let i=0;i<3;i++){
      const a=axis+i*Math.PI/3
      const offset=at(a,.118*Math.cos(i*2.22),0)
      canopy.spray(center(base-.035).sub(offset),center(1.027).add(offset),1.093,0,distant,tone(1.055),1,0)
    }
    if(!cone){
      const y=(1+base)*.5
      canopy.spray(along(center(y),axis,-.499,-.031),along(center(y),axis,.5,.016),1.059,.091,distant,tone(1.06),1,0)
    }
    return {wood:wood.finish(),leaves:canopy.finish()}
  }
  if(form===Habit.PygmyDate){
    pygmyDate(wood,canopy,lod,trunk)
    return {wood:wood.finish(),leaves:canopy.finish()}
  }
  if(form===Habit.FineLeaf){
    fineBranches(wood,canopy,lod,trunk)
    return {wood:wood.finish(),leaves:canopy.finish()}
  }
  if(form===Habit.CrapeMyrtle){
    standardMyrtle(wood,canopy,lod,trunk)
    return {wood:wood.finish(),leaves:canopy.finish()}
  }
  const levels=near?[-.075,0,.019,.043,.081,.127,low,lerp(low,top,.143),lerp(low,top,.291),
     lerp(low,top,.445),lerp(low,top,.556),lerp(low,top,.734),lerp(low,top,.893),top]:
     medium?[-.056,.016,.089,low,lerp(low,top,.319),lerp(low,top,.666),top]:[-.063,low,top]
  levels.sort((a,b)=>a-b)
  stem(levels.filter((a,i)=>!i||a-levels[i-1]>.0044),near?15:medium?7:4)
  if(near&&!palm){
    // Buttresses end below the soil close to the stem. A long flare can
    // otherwise pass through the low coping around mature ficus trees.
    const count=fig?10:cone?5:8
    for(let i=0;i<count;i++){
      const a=i*TAU/count+axis+detail(-.173,.173)
      const l=radius*detail(fig?2.31:2.813,fig?4.06:4.912)
      const h=detail(.042,fig?.129:.093)
      const s=radius*detail(.48,.789)
      limb([center(h),along(center(h*.42),a,radius*.898,h*-.048),at(a,l*.46,.012),at(a+.128,l*.763,.001),at(a+.215,l,-.023)],
       [s*.295,s,s*.79,s*.411,s*.11],7,.848)
    }
  }
  if(palm){
    const shoot=center(top),blade=random(330188)
    const count=near?39:medium?26:13
    for(let i=0;i<count;i++){
      const a=i*phi+r(-.168,.168)
      const up=(i+.657)/count
      const dy=lerp(-.137,.158,up)
      const w=(.163+.326*Math.sin(up*2.798+.382))*r(.827,1.115)
      const foot=along(shoot,a,.015,dy*.174)
      const tip=along(shoot,a,w,dy)
      if(near){
        const collar=joint(foot,tip,.178,a,.008,.057)
        const node=joint(foot,tip,.579,a,.004,.079)
        limb([foot,collar,node,tip],[.011,.0065,.003,.00063],5,1.375)
      }
      const width=r(.213,.294)*(outer?1.35:1),roll=r(-.486,.486),tint=tone(.706+.625*up)
      if(near){
        canopy.feather(t=>{
          const p=foot.clone().lerp(tip,t)
          p.y+=.314*t*(1-t)
          return p
        },a,width*.941,31,tint,blade)
      }else canopy.spray(foot,tip,width,roll,leaf,tint,medium?3:2,.082)
    }
    if(!outer){
      // Remnants of senescent fronds at the base of the living crown.
      for(let i=0;i<17;i++){
        const a=i*phi
        const p=center(top-.039)
        const q=along(p,a,detail(.038,.092),detail(-.088,-.043))
        const c=new T.Color(.972,.587,.319).multiplyScalar(detail(.471,1.04))
        canopy.spray(p,q,.078,detail(-1.19,1.07),7,c,2,.017)
      }
    }
  }else if(cone) {
    const ranks=column?14:whorls?12:canary?9:11
    const count=whorls?6:canary?7:8
    for(let j=0;j<ranks;j++){
      const f=j/(ranks-1)
      const height=lerp(base-.016,.948,f)
      const span=.034+.414*(column?(1-f)**.714:canary?(1-f**1.919)**.715:1-f)
      for(let i=0;i<count;i++){
        const a=axis+j*(whorls?.432:phi)+TAU*i/count+r(-.88,.88)*(whorls?.092:.347)
        const h=height+r(-.022,.022)*(whorls?.181:1)
        const from=center(h)
        const spread=span*r(whorls?.922:.675,1.164)
        const tilt=(whorls?.008:canary?.047:.026)+r(-.046,.051)*(1-f)
        const to=along(from,a,spread,tilt)
        if(outer&&(i%2||j%2))continue
        if(medium&&i===3&&!whorls)continue
        const elbow=joint(from,to,.539,a+.8,detail(-.023,.023),whorls?-.017:detail(-.047,.013))
        const end=elbow.clone().lerp(to,.852)
        const v=radius*(.258-.158*f)
        if(near){
          limb([from,elbow,end],[v,.65*v,.142*v],4)
        }else if(medium&&j<3)limb([from,end],[v,v*.177],3)
        const width=(.045+span*(whorls?.551:canary?.734:.769))*(outer?1.428:1)
        if(outer){
          const mid=joint(from,to,.612,a+1.,.013,.041)
          const radial=whorls?.326:.557
          canopy.spray(along(mid,a,-spread*.431,-.086),along(mid,a,spread*.415,.049),
            span*.992+.057,detail(-1.059,.65),32,tone(1.15),1,0)
          canopy.spray(along(mid,a,-spread*.45,-.037),along(mid,a,spread*.534,.033),
            span*radial+.036,detail(.893,2.264),32,tone(1.09),1,0)
          continue
        }
        const roll=detail(-.687,.658)
        const scale=1.136+.204*f
        const live=from.clone().lerp(elbow,whorls?.161:.437)
        canopy.spray(live,to,width,roll,leaf,tone(scale),medium?1:2,whorls?-.02:-.038)
        if(!whorls)canopy.spray(live,along(to,a,.021,.022),width*.741,roll+1.567,leaf,tone(scale),near?2:1,-.009)
        if(near)for (let k=0;k<5;k++){
          const p=k===0?end:elbow.clone().lerp(end,detail(-.468,.847))
          const d=a+(k===0?0:(k%2?1:-1)*detail(.654,1.383))
          const length=(k===0?.238:.429)*span+.021
          const q=along(p,d,length,detail(whorls?-.011:-.051,.05))
          if(q.y>.992)q.y=.992
          const joint=p.clone().lerp(q,.61)
          joint.y-=.012
          limb([p,joint,q],[v*.477,v*.248,v*.044],3)
          canopy.spray(p,q,length*1.094,detail(-1.087,1.154),k<3?twig:twig+8,tone(1.192),k<3?2:1,.012)
          if(k===0||k===3){
            for(const side of [-1,1]){
              const tuft=along(joint,d+side*.851,length*.57,detail(-.011,.039))
              canopy.spray(joint,tuft,length*.655,detail(-.871,2.954),twig+8,tone(1.154),1,.011)
            }
          }
        }
      }
    }
    for(let k=0;k<4;k++)canopy.spray(center(.803),along(center(.998),k*1.62,.04,0),.178,k*1.41,leaf,tone(1.296),near?2:1,0)
  }else {

    const leaders=carob?5:stone?6:gum||plane?5:7
    const total=leaders*2+1
    const shoulders:V[]=[]
    // Paired beams share a shoulder rather than all radiating from the
    // same point. Preserve the main silhouette between the four meshes.
    for(let i=0;i<total;i++){
      const cap=i===total-1
      const j=i%leaders
      const high=i>=leaders
      const t=(i+.149)/total
      const turn=axis+phi*j+r(-.271,.27)
      const a=turn+(high?r(.598,1.047):0)
      const fork=cap?top:low+Math.sqrt(j/leaders)*(stone?.236:gum?.283:.172)
      const foot=center(fork)
      const pivot=along(foot,turn,stone?.124:.091,(stone?.179:gum?.174:.118)*(1-.277*j/leaders))
      const h=cap?.823:base+(1-base)*((stone?.254:plane?.222:.179)+.621*t+r(-.123,.107))
      const w=cap?.043:(.333-.139*t*t)*r(.673,1.128)
      const tip=at(a,w,h)
      const ankle=joint(foot,pivot,.338,turn+1.581,r(-.018,.016),r(-.014,.026))
      const knuckle=joint(pivot,tip,.593,a+1.486,r(-.047,.042),r(-.052,.019))
      const thick=radius*(.655-.305*t)*(carob?1.08:gum?.876:plane?.878:1)
      // Locate the secondary beam precisely on its older sister.
      if(!high)shoulders[j]=pivot
      const join=high&&!cap?shoulders[j]:pivot
      const elbow=high?joint(join,tip,.53,a+1.429,r(-.037,.043),r(-.05,.013)):knuckle
      if(!cap){
        if(fig&&!high&&!outer){
          // The old ficus at the science steps split much lower than
          // oaks. Several fused stems grow out of one buttressed foot,
          // weaving past the central leader into the measured shoulders.
          const twist=Math.sin(j*2.671)
          const spur=(h:number,d:number,b:number)=>along(center(h),turn+twist*b,d*radius,0)
          const base=spur(-.037,1.263,.794),heel=spur(.009,.985,.638)
          const knurled=spur(.049,.926,.478),splay=spur(fork*.61,1.417,-.231)
          const inner=spur(fork*.867,1.963,-.267)
          const bridge=joint(inner,join,.53,turn+1.571,.007*twist,.003)
          if(near){
            const spline=new T.CatmullRomCurve3([base,heel,knurled,splay,inner,bridge,join,elbow,tip])
            const widths=[1.324,1.443,1.097,1.027,.939,.897,.797,.449,.174]
            const path=spline.getPoints(16)
            limb(path,path.map((_,k)=>thick*(widths[k>>1]+widths[(k+1)>>1])*.5),9,.976+.081*twist)
          }else limb([base,knurled,splay,inner,join,elbow,tip],
            [thick*1.381,thick*1.092,thick,thick*.945,thick*.817,thick*.474,thick*.175],5)
        }else if(near){
          if(!high){
            const crook=joint(ankle,join,.58,turn-.32,.006,-.006)
            limb([foot,ankle,crook,join,elbow,tip],
                [thick*1.113,thick,thick*.893,thick*.787,thick*.437,thick*.178],9)
          }else{
            const crotch=joint(join,elbow,.37,a+1.13,.017,-.01)
            limb([join,crotch,elbow,tip],[thick*.945,thick*.767,thick*.474,thick*.156],7)
          }
        }else if(medium){
          if(!high)limb([foot,join,elbow,tip],[thick,thick*.84,thick*.531,.0014],5)
          else limb([join,elbow,tip],[thick*.773,thick*.48,.0021],4)
        }else if(!high)limb([foot,tip],[thick,thick*.262],3)
      }else if(!outer)limb([foot,tip],[radius*.31,radius*.068],4)

      const endHeight=(end:V)=>{
        const d=Math.hypot(end.x,end.z)
        if(d>.531){
          const k=.531/d
          end.x*=k
          end.z*=k
        }
        const ceiling=1.019-Math.min(.262,d*d)*(table?.849:weeping?.807:1.097)
        end.y=clamp(end.y,base-(weeping?.067:.036),ceiling)
        return end
      }
      if(outer){
        const start=along(tip,a,-.134,-.118)
        const end=endHeight(along(tip,a,.151,.168))
        for(let k=0;k<2;k++)
          canopy.spray(start,end,(k?.359:.426)*spacing,k*1.534+detail(-.353,.354),k?leaf:distant,tone(1.128),1,0)
        const rising=endHeight(along(tip,a+.8,.037,.215))
        canopy.spray(along(tip,a-.421,-.061,-.112),rising,.313*spacing,detail(-1.012,1.292),leaf,tone(1.076),1,0)
        continue
      }

      const shoots=table?6:oak||fig||carob?5:weeping?6:5
      const gain=(weeping?1.131:table?1.216:1.127)+.116*t
      for(let k=0;k<shoots;k++){
        const side=k%2?1:-1
        const tipShoot=k===0
        const b=a+(tipShoot?detail(-.31,.32):side*(k<3?detail(.821,1.619):detail(.243,1.097)))
        const attachment=tipShoot||cap?tip:elbow.clone().lerp(tip,(k<3?0:.596)+detail(.026,.374))
        const lowShoot=k===3||k===4
        const len=detail(.059,.128)*(tipShoot?.702:1)
        const rise=lowShoot?detail(-.039,.078):detail(.06,.137)
        const end=endHeight(along(attachment,b,len,rise))
        const endJoint=joint(attachment,end,.525,b+1.436,detail(-.024,.026),detail(-.018,.022))
        if(near){
          const rr=thick*(tipShoot?.294:k<3?.398:.324)
          limb([attachment,endJoint,end],[rr,rr*.674,rr*.269],5,.92)
        }else if(k===0||k===1)limb([attachment,end],[thick*.339,.0016],3)
        if(medium){
          // Unevenly spaced tips and opposing sub-branches leave gaps in
          // the middle of a crown. A dense tile at every node merged the
          // sycamores into large opaque circles and hid the forks.
          const p=attachment.clone().lerp(end,.31)
          const q=along(p,b,-.013,-.031)
          const target=endHeight(along(end,b,.103,lowShoot&&weeping?-.089:.129))
          const coverage=(weeping?.227:.239)*spacing
          canopy.spray(q,target,coverage,detail(-1.638,1.904),k===3?twig:leaf,tone(gain),1,0)
          const branch=endHeight(along(end,b+side*1.258,.109,detail(-.073,.111)))
          canopy.spray(endJoint,branch,.189*spacing,detail(-1.818,1.949),k%2?twig:leaf,tone(gain*1.09),1,0)
          if(k===0||!airy&&k===3){
            const fork=endHeight(along(end,b-1.778,.147,detail(-.101,.133)))
            canopy.spray(endJoint,fork,coverage,detail(-1.81,1.825),leaf,tone(gain*1.101),1,0)
          }
          continue
        }
        // Small shoots spring from successive nodes on the woody twig.
        // Pair a branching silhouette with individual leaflets around its rim.
        const branches=fig||table?9:carob||gum?7:8
        for(let n=0;n<branches;n++){
          const bearing=b+phi*n+detail(-.448,.462)
          const point=n===0||n===1?end:(n%3?endJoint.clone().lerp(end,detail(.089,.974)):
            attachment.clone().lerp(endJoint,detail(.215,.846)))
          const sparse=n>=branches-2
          const outermost=n===0||n===1||sparse
          const reach=detail(.073,outermost?.159:.148)*(sparse?.739:1)
          const down=(weeping&&(n===1||n===4||n===5))||lowShoot&&(n===1||n===3||n===7)
          const up=down?detail(-.142,-.033):(n%3===0?detail(.067,.162):detail(.012,.122))
          const target=endHeight(along(point,bearing,reach,up))
          const len=Math.max(.084,point.distanceTo(target))
          const broad=!sparse&&(n===0||n===2||n===5&&(!gum&&!carob))
          const tile=sparse?twig+8:broad?leaf:twig
          const width=clamp(len*detail(1.098,1.535),.091,broad?.249:.203)
          const widthGain=spacing*(flowers&&broad?.867:table&&broad?1.061:carob?.966:.972)
          const curve=weeping?.024:detail(-.019,.029)
          canopy.spray(point,target,width*widthGain,detail(-1.587,1.609),tile,
            tone(gain*(sparse?1.275:broad?.943:1.131)),sparse?1:2,curve)
          if(broad&&!table){
            // A woody tip and quieter offshoot originate at the same bud.
            // Avoid exact overlaps with the main blade of the spray.
            const foot=point.clone().lerp(target,.51)
            foot.y+=curve
            const branch=endHeight(along(foot,bearing+1.24,.052,detail(-.049,.054)))
            const inner=thick*(k===0?.15:.118)
            limb([point,foot,branch],[inner,.617*inner,.141*inner],3,.969)
            canopy.spray(foot,branch,.091*spacing,detail(-1.11,2.281),twig+8,tone(1.219),1,.008)
          }
        }
      }
    }
  }
  return {wood:wood.finish(),leaves:canopy.finish()}
}
