import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {pier} from './craft'
import {ALUMINUM,GLASS,LIGHT,LOUVER,SANDED} from './mesh'
import {channelLetters} from './studentLetters'
import {icsPassage} from './surveySites'
import {plinth,stairAxis} from './engineeringSite'
import {classrooms,corner,palette,shell} from './informaticsPlan'
import {coffers,stem} from './informaticsRooms'

const wall='#ceb99d',light='#e2d6bf',bronze='#574f44'
const outer=2*classrooms.bay,inner=12.164
const passage=icsPassage
const title='COMPUTER SCIENCE'
const letters=(s:Section,x:number,y:number,v:number,w:number,h:number)=>{
  channelLetters(s.turn(x),title,w,y,h,v,'#443c32','#342e26','#201d19',.021,0,false,21)
}

// Three dark cabinets occupy the recess beside the sign wall in the
// east elevation. Shallow shelves and narrow cladding strips catch light.
function machines(s:Section){
  const y=plinth
  for(let j=0;j<3;j++){
    const x=-7.548+j*.975
    const t=s.turn(x,outer-.071)
    t.block(-.456,.456,y+.024,y+1.899,-.804,0,j===1?'#36312d':'#303234',ALUMINUM)
    t.box(0,y+1.831,.012,.858,.043,.031,'#8c8c7a')
    t.face(-.398,.216,y+.477,y+1.769,.012,'#21282d',GLASS)
    for(let k=0;k<5;k++){
      const h=y+.612+.228*k
      t.box(-.098,h,.022,.586,.027,.025,'#676561',ALUMINUM)
      for(let i=0;i<4;i++){
        const tint=['#6b7770','#3a586e','#8b6653','#8f8866','#493e34'][(j+k+2*i)%5]
        t.face(-.367+.14*i,-.271+.14*i,h+.011,h+.132,.024,tint)
      }
    }
    t.box(.33,y+1.119,.039,.135,.341,.064,'#535350',ALUMINUM)
    t.face(.287,.371,y+1.177,y+1.237,.073,'#8dadaf')
    t.face(-.341,.145,y+.208,y+.357,.012,'#191c20')
    t.box(-.1,y+.354,.029,.511,.028,.053,'#787265',ALUMINUM)
  }
}

// No glazing behind the through route. The paired cores turn into the
// transverse passage; the existing ground-wall polygons are unchanged.
function core(s:Section,k:number,detail:boolean,east:boolean){
  const a=k<0?-classrooms.inside:passage,b=k<0?-passage:classrooms.inside
  const base=plinth,head=classrooms.header
  s.block(a,b,2.231,shell.soffit,inner,outer-1.058,wall,SANDED)
  const recess=east&&k<0
  if(recess){
    s.block(-8.169,-4.73,base,head,outer-1.068,outer-1.039,'#50463a')
    s.block(-4.73,-passage,base,head,outer-1.066,outer+.004,wall,SANDED)
    if(detail)machines(s)
  }else s.block(a,b,base,head,outer-1.061,outer+.004,wall,SANDED)
  const start=k<0?-13.589:8.166,end=k<0?-8.16:13.587
  s.block(start,end,base,head,outer-.637,outer+.04,light,SANDED)
  s.block(k<0?-13.55:4.55,k<0?-4.55:13.55,head,shell.soffit,
    outer-.681,outer+.29,wall,SANDED)
  for(const x of [classrooms.bay*.5,classrooms.front])stem(s,k*x,outer,corner.u,detail)
  if(!detail)return
  s.box((start+end)/2,base+.077,outer+.05,end-start,.154,.036,'#917a65',SANDED)
  if(recess)letters(s,-10.648,9.122,outer+.044,2.748,.158)
  if(k>0){
    s.box(6.663,9.416,outer+.041,1.925,.431,.092,bronze,ALUMINUM)
    s.face(5.76,7.568,9.232,9.598,outer+.089,'#635f54',LOUVER,10)
  }
  // Local positive v of this section faces the open passage.
  const t=s.turn(k*passage,(outer+inner)/2,k*Math.PI/2)
  t.block(-4.405,4.405,head,shell.soffit,-.073,.174,wall,SANDED)
  t.box(0,base+.08,.014,8.81,.16,.03,'#917b65')
  const v=k>0?-.838:1.275
  t.box(v,base+1.167,.034,1.228,2.334,.061,bronze,ALUMINUM)
  t.box(v,base+1.152,.071,1.115,2.292,.02,'#807565',ALUMINUM)
  t.face(v-.254,v+.254,base+1.249,base+2.106,.084,'#333b3d',GLASS)
  t.box(v+.417,base+1.039,.119,.044,.415,.077,'#aea28e',ALUMINUM)
  t.box(v-.83,base+1.462,.034,.256,.319,.059,'#344b59')
  t.face(v-.911,v-.749,base+1.464,base+1.482,.065,'#c2caca')
}

export function informaticsArcade(s:Section,east:boolean,text?:Inscriptions){
  const detail=!!text
  for(const k of [-1,1])core(s,k,detail,east)
  if(!detail)return
  coffers(s,classrooms.front+.282,outer+.282,corner.u,24,4)
  coffers(s,passage,inner-.063,outer+.282,5,7)
  for(const k of [-1,1]){
    s.block(k*1.246-.073,k*1.246+.073,shell.soffit-.221,shell.soffit+.009,
      inner-.061,corner.u-.218,palette.soffit,SANDED)
  }
  for(const d of [12.951,16.979,20.947]){
    s.box(0,shell.soffit-.197,d,.864,.063,.301,'#6a6256')
    s.box(0,shell.soffit-.237,d,.738,.024,.227,'#f1e7cf',LIGHT)
  }
}

// Engineering Plaza already supplies the complete north parapet. Work
// on its existing casting pitch, adding only the tapered noses and letters
// along the ICS run. The last post abuts the head of the park stair.
export function informaticsSign(s:Section){
  const t=s.turn(0,0,Math.PI)
  const first=-(stairAxis-8.194),length=106.74-first
  const n=Math.round(length/1.63),step=length/n
  const v=23.295+.086,h=plinth
  letters(t,-23.533,h+.175,v+.108,2.959,.174)
  t.box(first-77.11+length/2,h-.082,v+.016,length,.129,.206,'#d9cfbe',SANDED)
  for(let i=0;i<n;i++){
    const x=first-77.11+i*step
    pier(t.g,t.at,x,[
      [h+.417,.118,v+.102,v+.142],[h+.642,.185,v+.102,v+.142],
      [h+.814,.304,v+.102,v+.137],[h+.897,.436,v+.102,v+.132],
    ],'#ebe4d7')
    const u=x+.5*step
    t.face(u-.007,u+.007,h+.005,h+.569,v+.107,'#ac9e88')
    t.face(u-.007,u+.007,h-.597,h-.153,v+.127,'#aa9f91')
  }
}
