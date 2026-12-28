import {Section} from './construction'
import {sweep,tube} from './cohenTheatreRoof'
import {umbrella} from './terraceFurniture'
import {courtPaving} from './highBayPaving'
import {bioCafeGrid} from './surveySites'
import {type Batch,SANDED,EXPOSED,ALUMINUM,MULCH,MOWN,BRICK} from './mesh'
import {bioCafeGrade,cafeWall,cafeWallJoint,cafeWallStations,cafeStairLow,cafeStairHigh,
  cafeTables,cafeBin,cafeWells,cafeBreak,cafeApproach,cafeWallCuts} from './bioCafeSite'

const buff='#c9bca9',edge='#d6caba',metal='#b5b6b3'
function seat(s:Section){
  const {at,g}=s
  const stations=cafeWallStations
  for(let j=1;j<stations.length;j++){
    const a=stations[j-1],b=stations[j]
    const section=(u:number)=>{
      const v=cafeWall(u),half=.306*19.044/(13.142-v)
      const h=(a>=cafeWallJoint?7.969+.009*(u-cafeWallJoint):7.589+.0246*(u+9.54))
      return [at(u,7.095,v-half),at(u,h-.018,v-half),at(u,h,v-half+.018),
        at(u,h,v+half-.018),at(u,h-.018,v+half),at(u,7.095,v+half)]
    }
    const p=section(a),q=section(b)
    const joint=cafeWallCuts.some(u=>u>a&&u<b)
    for(let k=0;k<5;k++){
      const tint=joint?'#9c8f7d':k===2?edge:buff
      g.quad(p[k],p[k+1],q[k+1],q[k],tint,k===2?SANDED:EXPOSED)
    }
    if(j===1||a===cafeWallJoint){
      g.quad(p[5],p[4],p[1],p[0],buff,EXPOSED)
      g.quad(p[4],p[3],p[2],p[1],edge,SANDED)
    }
    if(j===stations.length-1){
      g.quad(q[0],q[1],q[4],q[5],buff,EXPOSED)
      g.quad(q[1],q[2],q[3],q[4],edge,SANDED)
    }
  }
}

function rails(s:Section){
  const low=cafeStairLow+.887,high=cafeStairHigh+.887
  for(const v of [-3.246,-1.398]){
    const path=sweep([[5.744,cafeStairLow,v],[5.744,low,v],[6.035,low,v],
      [7.149,high,v],[7.602,high,v],[7.602,cafeStairHigh-.039,v]],.081,3)
    tube(s,path,.026,metal,9)
    for(const [x,h] of [[5.744,cafeStairLow],[7.602,bioCafeGrade.level(7.602,v)!]])
      s.post(x,h-.022,v,.066,.041,metal,12,.062,ALUMINUM)
  }
  s.block(6.979,8.16,7.181,7.926,-1.271,-.95,buff,SANDED)
  s.block(8.16,9.62,7.163,7.946,-.577,-.395,buff,EXPOSED)
}

// The exposed ring has saw cuts, a pale joint around its
// buff centre and a darker band continuing towards the curved bench.
// Set every vertex on the crossfall. A level disk would float above the downslope edge.
function paving(s:Section,mark:ReturnType<typeof courtPaving>){
  const {at,g}=s
  const point=(u:number,v:number,h=.011)=>at(u,bioCafeGrade.level(u,v)!+h,v)
  const joint=(u:number,v:number,x:number,z:number)=>mark([u,v],[x,z],.013,'#9a9083',.004)
  for(let i=-11;i<=10;i++){
    const u=.41+i*1.092
    joint(u,cafeApproach(u)+.033,u,cafeBreak(u)-.082)
    if(u>-10.481&&u<6.18)joint(u,cafeBreak(u)+.091,u,u< -7.4?2.365:-1.062)
    if(u>8.23)joint(u,cafeBreak(u),u,-.716)
  }
  for(let i=0;i<8;i++){
    const v=-6.104-i*1.175
    joint(-13.46,v,Math.min(11.606,(v+18.44)/.44985),v)
  }
  for(const v of [-5.119,-4.204,-3.289,-2.374,-1.459]){
    const w=Math.sqrt(19.044**2-(13.252-v)**2)
    joint(Math.max(-10.45,-1.359-w),v,Math.min(6.154,w-1.359),v)
  }
  joint(-10.45,-.544,-7.416,-.544)
  joint(-10.45,.371,-7.416,.371)
  joint(-10.45,1.286,-7.416,1.286)
  for(const v of [-5.055,-4.006,-2.957,-1.908]){
    const start=v< -3.43?Math.sqrt(19.044**2-(13.023-v)**2)-1.359:7.161
    joint(start,v,11.607,v)
  }
  const c=Math.cos(.296),t=Math.sin(.296)
  const ov=(x:number,z:number)=>point(6.962+c*x-t*z,-9.986+c*z+t*x)
  const rim=(theta:number,inset:number)=>ov(Math.cos(theta)*(2.524-inset),Math.sin(theta)*(3.432-inset))
  const ring='#a79281'
  const layers=[0,.031,.612,.635,1.08,1.528,1.978,2.345]
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24,b=(i+1)*Math.PI/24
    const fill='#c4a783'
    for(let j=1;j<layers.length;j++){
      const f=layers[j-1],k=layers[j]
      g.quad(rim(a,f),rim(a,k),rim(b,k),rim(b,f),j===1||j===3?'#d0beab':j===2?ring:fill,EXPOSED)
    }
    g.tri(ov(0,0),rim(b,2.345),rim(a,2.345),fill,EXPOSED)
  }
  for(const sign of [-1,1]){
    const length=sign>0?.947:1.033
    for(let j=0;j<4;j++){
      const section=(index:number,x:number)=>{
        const from=3.432*Math.sqrt(1-(x/2.524)**2)
        return ov(sign*x,sign*(from+length*index/4))
      }
      g.quad(section(j,-.318),section(j+1,-.318),section(j+1,.318),section(j,.318),ring,EXPOSED)
    }
  }
  // The oblique brick walk just clips the high end of the forecourt.
  const border=(v:number)=>10.272-.264*v
  const low=-5.045
  for(let i=0;i<14;i++){
    const a=low+i*.316,b=a+.316
    g.quad(point(border(a),a),point(border(b),b),point(11.619,b),point(11.619,a),'#ab8167',BRICK)
    g.quad(point(border(a)-.229,a),point(border(b)-.229,b),point(border(b),b),point(border(a),a),ring,EXPOSED)
  }
}

// Side service landing and the planter returns at each end of the walk.
function edges(s:Section){
  s.block(-10.494,-10.367,6.831,7.362,-1.876,2.443,buff,SANDED)
  s.block(-10.367,-7.352,6.831,7.374,2.31,2.443,buff,SANDED)
  s.run(-13.502,-3.718,-10.421,-1.844,7.199,.253,.862,buff,EXPOSED)
  s.run(-13.502,-3.718,-10.421,-1.844,7.649,.259,.042,edge,SANDED)
  const stops=[[9.61,-.488,7.946],[9.886,-.492,8.338],[10.427,-.631,8.401],[11.62,-1.105,8.468]]
  for(let i=1;i<stops.length;i++){
    const [u,v,h]=stops[i-1],[x,z,k]=stops[i],a=(h+k)/2
    s.run(u,v,x,z,a-.449,.221,.899,buff,EXPOSED)
    s.run(u,v,x,z,a+.018,.232,.038,edge,SANDED)
  }
}

// The wells are a joined pair. Each radiused coping terminates at its
// common chord, so the two cuts through the concrete stay open.
function wells(s:Section){
  const {at,g}=s
  const head=7.928
  for(const index of [0,1]){
    const [x,z,r]=cafeWells[index],[u,v,r2]=cafeWells[1-index]
    const d=Math.hypot(u-x,v-z),angle=Math.atan2(v-z,u-x)
    const arc=(t:number,inset:number,height:number)=>{
      const a=r-inset,b=r2-inset,cut=Math.acos((a*a+d*d-b*b)/(2*d*a))
      const q=angle+cut+t*(Math.PI*2-2*cut)
      return at(x+a*Math.cos(q),height,z+a*Math.sin(q))
    }
    const rim=(t:number)=>[arc(t,0,7.133),arc(t,0,head-.021),arc(t,.019,head),
      arc(t,.263,head),arc(t,.277,head-.016),arc(t,.277,head-.076)]
    const base=at(x,head-.076,z)
    const count=36
    let p=rim(0)
    for(let i=1;i<=count;i++){
      const q=rim(i/count)
      for(let k=0;k<5;k++)g.quad(p[k],p[k+1],q[k+1],q[k],k===2?edge:buff,k===0?EXPOSED:SANDED)
      g.tri(base,q[5],p[5],'#785b41',MULCH)
      p=q
    }
    g.tri(base,rim(0)[5],p[5],'#785b41',MULCH)
    // Thin domed groundcover inside the stone seat, below the tree crowns.
    const radius=r-.305
    const round=(a:number,d:number,h:number)=>at(x+Math.cos(a)*d,h,z+Math.sin(a)*d)
    for(let j=0;j<24;j++){
      const a=j*Math.PI/12,b=(j+1)*Math.PI/12
      const h=8.037-index*.023
      const l=round(a,radius*.91,h),m=round(b,radius*.91,h)
      g.quad(round(a,radius,head-.065),l,m,round(b,radius,head-.065),'#69773f',MOWN)
      g.tri(at(x,h+.134,z),m,l,'#8a934f',MOWN)
    }
  }
}

function tables(s:Section){
  const frame='#383b34',wicker='#51483a',brim='#5a554b'
  const level=(u:number,v:number)=>bioCafeGrade.level(u,v)!
  for(const [i,[u,v,yaw]] of cafeTables.entries()){
    const y=level(u,v)
    umbrella(s,u,y,v,1.119,yaw+.34,i%3?'#194e45':'#1d534c',0,false,2.518)
    s.post(u,y-.022,v,.184,.075,frame,10,.123)
    s.post(u,y+.051,v,.059,.622,frame,8)
    s.post(u,y+.671,v,.092,.047,frame,8,.168)
    s.post(u,y+.714,v,.428,.044,brim,16)
    s.post(u,y+.758,v,.409,.008,wicker,16)
    s.post(u,y+.765,v,.071,.017,frame,8)
    const n=i%3===0?4:3
    for(let j=0;j<n;j++){
      const a=yaw+j*(2*Math.PI/n)+.038*(j-1)
      const c=Math.cos(a),t=Math.sin(a)
      const x=u-.644*t,z=v+.644*c,h=level(x,z)
      const chair=s.turn(x,z,a)
      // Every foot follows the local crossfall, including on the medallion.
      for(const side of [-1,1]){
        const X=.204*side,P=.189*side
        for(const end of [-1,1]){
          const Z=.186*end
          const bottom=level(x+X*c-Z*t,z+X*t+Z*c)
          chair.pipe([X,bottom-.011,Z],[P,h+.418,.158*end],.017,frame,4)
        }
        chair.pipe([P,h+.415,.161],[P,h+.817,.227],.017,frame,5)
      }
      chair.box(0,h+.441,0,.418,.042,.388,wicker)
      for(const side of [-1,1]){
        const p=chair.turn(.096*side,.237,-.173*side)
        p.box(0,h+.686,-.008,.194,.151,.032,wicker)
        p.box(0,h+.797,0,.198,.049,.034,frame)
      }
    }
  }
  const [u,v,r]=cafeBin
  const y=level(u,v)
  s.post(u,y-.012,v,r-.024,.087,frame,18)
  s.post(u,y+.071,v,r-.007,.727,metal,20,r-.007,ALUMINUM)
  s.post(u,y+.797,v,r,.044,'#d1d4cf',20,r,ALUMINUM)
  s.post(u,y+.841,v,r-.022,.004,'#393733',20)
}

export function bioCafePatio(g:Batch){
  const s=new Section(g,bioCafeGrid)
  paving(s,courtPaving(s,bioCafeGrade))
  edges(s)
  seat(s)
  rails(s)
  wells(s)
  tables(s)
}
