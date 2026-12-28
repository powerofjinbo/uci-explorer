import type {Section} from './construction'
import {AGED_BRONZE,ALUMINUM,EXPOSED,LIGHT,PERFORATED_STEEL,SANDED,type XYZ} from './mesh'
import type {XY} from './surveySites'
import {deckEdge,hallDoors,hallLine} from './merageOnePlan'
import {fromOne,interpolate,oneAngle} from './merageCampusPlan'
import {floor,lip} from './merageCampusPaving'

const bronze='#554238',reveal='#3b312c',brass='#91765c'
const bedX=9.783
export const tablets:XY[]=Array.from({length:7},(_,i)=>[bedX,-20.123+1.201*i])

function memorial(s:Section){
  // The central plaque has a recessed monochrome panel. The fine relief
  // and lines convey its layout without inventing names or quotations.
  for(const [i,[x,z]] of tablets.entries()){
    const y=floor(x,z),h=8.669
    const t=s.turn(x,z,Math.PI/2+[.041,-.235,.108,-.172,-.031,.199,-.086][i])
    const width=i===4?.962:i%2?.762:.846
    t.box(0,y+.131,0,width-.15,.178,.12,reveal)
    t.block(-width/2,width/2,y+.059,h,-.064,.064,i===4?'#705341':bronze,AGED_BRONZE)
    t.box(0,h-.009,0,width+.012,.027,.14,brass,AGED_BRONZE)
    const line=(u:number,Y:number,w:number,v:number,color:string,h=.018)=>t.box(u,Y,v,w,h,.011,color,AGED_BRONZE)
    if(i===4){
      const top=h-.066
      t.block(-.407,.407,top-.586,top,.061,.079,reveal)
      t.face(-.378,.378,top-.557,top-.025,.082,'#99958e',SANDED)
      // Small inset relief on the bronze, with two overlapping profiles.
      for(const [u,k] of [[-.116,.79],[.115,1]]){
        const off=top-.527
        const point=(x:number,d:number)=>t.at(u+x*k,off+d*k,.086+u*.006)
        const ring=[[-.191,.004],[-.178,.104],[-.067,.176],[-.117,.294],
          [-.096,.402],[.016,.451],[.108,.403],[.118,.303],[.067,.175],[.184,.119],[.203,.004]]
        for(let j=0;j<ring.length;j++){
          const [a,b]=ring[j],[c,d]=ring[(j+1)%ring.length]
          t.g.tri(point(0,.158),point(c,d),point(a,b),u<0?'#67635c':'#45413d')
        }
      }
      for(let i=0;i<3;i++)line(0,top-.682-i*.064,.621-i*.075,.069,reveal,i===0?.035:.022)
      for(let i=0;i<7;i++){
        const w=[.363,.402,.323,.456,.231,.325,.244][i]
        line(.338-w/2,top-.955-i*.063,w,.069,reveal)
      }
    }else{
      for(let k=0;k<4;k++)line(0,h-.67-k*.085,width*(.68-.056*((i+k)%4)),-.068,brass,.013)
    }
    const q=bedX-.447
    s.post(q,y+.037,z,.078,.032,'#575752',8,.085,ALUMINUM)
    s.post(q,y+.068,z,.061,.014,'#ffe2ae',8,.059,LIGHT)
  }
  const a=tablets[0][1]-.601,b=tablets[6][1]+.601
  for(const k of [-1,1]){
    const x=bedX+k*.586
    lip(s,[x,floor(x,a)+.031,a],[x,floor(x,b)+.031,b],.047,.087,reveal,ALUMINUM,true)
  }
  const tones=['#787165','#8d8273','#74695c','#8c857c','#5a5654']
  for(let j=0;j<39;j++){
    const v=interpolate(a,b,j/39),w=interpolate(a,b,(j+1)/39)
    lip(s,[bedX,floor(bedX,v)+.016,v],[bedX,floor(bedX,w)+.016,w],1.131,.036,'#655e56',EXPOSED)
    for(let i=0;i<3;i++){
      const x=bedX-.376+i*.377+.099*Math.sin(i*4.469+j*11.672)
      const z=v+.109+.058*Math.cos(i*3.17+j*17.94),r=.061+.028*Math.cos(i+j*3.816)
      s.post(x,floor(x,z)+.015,z,r,.033+i*.007,tones[(i+j*3)%5],5,r*.681,EXPOSED)
    }
  }
}
function hallMats(s:Section){
  for(const [u,v] of hallDoors){
    const x=(u+v)/2,[a,b]=fromOne(x,hallLine(x)),t=s.turn(a,b,oneAngle+Math.atan2(hallLine(v)-hallLine(u),v-u))
    const y=floor(a,b+.588)
    t.box(0,y-.002,.593,1.891,.029,1.119,'#625d54',ALUMINUM)
    t.box(0,y+.014,.594,1.834,.009,1.068,'#44403a',PERFORATED_STEEL)
    for(let j=-6;j<=6;j++)t.box(0,y+.019,.594+.075*j,1.768,.005,.009,'#747069',ALUMINUM)
  }
}

// The wire network is visible in the dusk photographs but too thin for
// the laser footprint. The ends meet the fascia and the north beam of 221.
const cable='#423f3c'
export const wireEnds=Array.from({length:7},(_,i)=>{
  const u=-14.481+5.317*i,[x,z]=fromOne(u,deckEdge(u))
  const start:XYZ=[x,16.167,z+.063]
  const end:XYZ=[x+.025,14.574,-10.204]
  return {start,end}
})
function bulb(s:Section,u:number,y:number,v:number,r:number){
  const p=(i:number)=>s.at(u+r*Math.cos(i*2*Math.PI/3),y,v+r*Math.sin(i*2*Math.PI/3))
  const high=s.at(u,y+r*1.26,v),low=s.at(u,y-r*1.57,v)
  for(let i=0;i<3;i++){
    s.g.tri(high,p(i+1),p(i),'#fff5da',LIGHT)
    s.g.tri(low,p(i),p(i+1),'#ffe9b8',LIGHT)
  }
}
function lighting(s:Section){
  function strand(a:XYZ,b:XYZ){
    const d=Math.hypot(b[0]-a[0],b[2]-a[2]),m=Math.ceil(d/.324)
    const at=(t:number):XYZ=>[interpolate(a[0],b[0],t),interpolate(a[1],b[1],t)-4*t*(1-t)*.745,interpolate(a[2],b[2],t)]
    for(let i=0;i<14;i++)s.pipe(at(i/14),at((i+1)/14),.0095,cable,4)
    for(let i=1;i<m;i++){
      const [x,y,v]=at(i/m)
      bulb(s,x,y-.018,v,.033)
      if(i%14!==7)continue
      s.pipe([x,y,v],[x,y-.217,v],.007,cable,4)
      s.post(x,y-.247,v,.029,.057,cable,5)
      bulb(s,x,y-.274,v,.051)
    }
  }
  for(let i=0;i<wireEnds.length;i++){
    const {start,end}=wireEnds[i]
    for(const [x,y,z] of [start,end]){
      s.box(x,y,z,.107,.128,.087,'#57554f',ALUMINUM)
      s.pipe([x-.134,y,z],[x+.134,y,z],.022,'#524f4c',5)
    }
    s.box(start[0],start[1],start[2]-.055,.085,.097,.167,'#676663',ALUMINUM)
    s.box(end[0],end[1],-10.083,.077,.096,.263,'#69635c',ALUMINUM)
    if(i===0)continue
    strand(wireEnds[i-1].start,end)
    strand(start,wireEnds[i-1].end)
  }
}

export function merageDetails(s:Section){
  hallMats(s)
  memorial(s)
  lighting(s)
}
