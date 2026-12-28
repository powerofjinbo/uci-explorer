import {Section} from './construction'
import {umbrella} from './terraceFurniture'
import {courtPaving} from './highBayPaving'
import {bioCafeGrid} from './surveySites'
import {type Batch,SANDED,EXPOSED,ALUMINUM,MULCH,MOWN} from './mesh'
import {bioCafeGrade,cafeWall,cafeWallJoint,cafeWallStations,cafeStairLow,cafeStairHigh,cafeTables,cafeBin,cafeWells} from './bioCafeSite'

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
    for(let k=0;k<5;k++){
      const tint=k===2?edge:buff
      g.quad(p[k],p[k+1],q[k+1],q[k],tint,k===2?SANDED:EXPOSED)
    }
    if(j===1||a===cafeWallJoint)g.quad(p[5],p[4],p[1],p[0],buff,EXPOSED)
    if(j===stations.length-1||b===cafeWallJoint)g.quad(q[0],q[1],q[4],q[5],buff,EXPOSED)
  }
}

function rails(s:Section){
  const low=cafeStairLow+.887,high=cafeStairHigh+.887
  for(const v of [-3.246,-1.398]){
    const path=[[5.744,cafeStairLow],[5.744,low-.081],[5.768,low-.024],[5.825,low],
      [6.035,low],[7.149,high],[7.521,high],[7.578,high-.024],[7.602,high-.081],[7.602,cafeStairHigh-.039]]
    for(let i=1;i<path.length;i++){
      const [x,y]=path[i-1],[u,h]=path[i]
      s.g.rod(s.at(x,y,v),s.at(u,h,v),.026,metal,9)
    }
    for(const [x,h] of [[5.744,cafeStairLow],[7.602,bioCafeGrade.level(7.602,v)!]])
      s.post(x,h-.022,v,.066,.041,metal,12,.062,ALUMINUM)
  }
  s.block(6.979,8.16,7.181,7.926,-1.271,-.95,buff,SANDED)
  s.block(8.16,9.62,7.163,7.946,-.577,-.395,buff,EXPOSED)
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
  courtPaving(s,bioCafeGrade)
  seat(s)
  rails(s)
  wells(s)
  tables(s)
}
