import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,GLASS,LIGHT,LOUVER,PRECAST,SANDED,SMOKED_GLASS,type Batch} from './mesh'
import {groundRooms,lower,middle,roofRooms,terrace,upperRooms,type Area} from './humanitiesHallPlan'

type Door=[position:number,room:string,width?:number]
type Doors=Record<number,Door[]>
type Level=Record<number,Doors>
const cream='#e9ddc9',silver='#bdbdb4',ink='#373532',slate='#50616b'
// Sides in plan order starting at the plaza. Door positions are on
// the common building grid, so opposing jambs line up across a passage.
const first:Level={
  0:{0:[[-9.583,'108'],[-.038,'105'],[7.899,'100']],2:[[-9.62,'112'],[-5.427,'143'],[3.3,'143']],
    3:[[46.791,'112']]},
  1:{1:[[55.392,'']]},
  2:{0:[[26.018,'161',1.966]],1:[[41.984,'161'],[55.533,'']],3:[[42.376,'161',1.932]]},
  3:{1:[[62.587,'178',1.928]],2:[[20.143,'178',1.938],[26.28,'178',1.938]],3:[[62.47,'178',1.869]]},
  4:{1:[[62.762,'156']],2:[[10.046,'156']]},
  5:{0:[[2.858,'142']],3:[[63.138,'118']]},
  6:{1:[[73.197,'']]},
}
const second:Level={
  0:{2:[[23.941,'224']],3:[[41.94,'210']]},
  1:{3:[[49.48,'230'],[53.546,'232'],[60.924,'236'],[66.102,'242']]},
  2:{1:[[50.723,'231']],2:[[-4.341,''],[15.383,'']],3:[[49.592,''],[54.177,'']]},
  3:{0:[[-.562,'262'],[10.62,'262'],[18.471,'254']]},
  4:{0:[[-3.228,'']]},
  5:{0:[[24.334,'']]},
  6:{0:[[-12.693,'']]},
  7:{0:[[-7.531,'']]},
}
const third:Level={
  0:{3:[[41.327,''],[49.129,'']]},1:{2:[[1.029,'']]},2:{0:[[6.383,'']]},
  3:{3:[[54.133,''],[58.022,'']]},4:{3:[[63.531,'']]},5:{1:[[66.913,'']]},
  6:{3:[[63.751,'']]},7:{0:[[-9.343,'']]},
}

function opening(s:Section,y:number,w:number,name:string,text?:Inscriptions,film?:Batch){
  const edge=w*.5,top=y+2.206,n=w>1.5?2:1
  if(!text){s.face(-edge,edge,y,top,-.056,slate);return}
  const glazing=film?new Section(film,s.grid):s
  for(const x of [-edge,edge])s.box(x,y+1.1,-.083,.064,2.199,.205,ink)
  for(const h of [y+.014,top-.032])s.box(0,h,-.083,w,.055,.207,ink)
  for(let i=0;i<n;i++){
    const x=-edge+i*w/n+.032,e=x+w/n-.064
    const p=(x+e)/2-.103,a=p-.108,b=p+.108
    const panel=(l:number,r:number,h:number,k:number)=>s.block(l,r,h,k,-.154,-.082,slate,ALUMINUM)
    panel(x,a,y,top)
    panel(b,e,y,top)
    panel(a,b,y,y+1.15)
    panel(a,b,y+1.785,top)
    glazing.face(a,b,y+1.15,y+1.785,-.127,'#3e5458',film?SMOKED_GLASS:GLASS)
    s.face(a,b,y+1.15,y+1.785,-.24,'#2b2824')
    for(const c of [a,b])s.box(c,y+1.463,-.068,.027,.679,.034,ink)
    const handle=i?x+.099:e-.099
    s.box(handle,y+1.03,-.043,.036,.207,.098,silver,ALUMINUM)
    s.box(handle+(i?.048:-.048),y+1.045,.015,.137,.026,.046,silver,ALUMINUM)
  }
  if(n>1)s.box(0,y+1.078,-.09,.042,2.115,.119,ink)
  if(!name)return
  s.box(edge+.273,y+1.414,.034,.321,.158,.05,'#302f2d')
  text.put(s.at(edge+.273,y+1.407,.064),s.grid.angle,name,.227,.119,'#f7ead8')
  s.box(edge+.259,y+1.123,.041,.091,.129,.078,'#888782',ALUMINUM)
  if(name==='161'&&w>1.96){
    s.box(0,y+2.413,.104,3.299,.333,.23,'#574a3d')
    text.put(s.at(0,y+2.409,.224),s.grid.angle,'LITTLE THEATRE',2.74,.248,'#f6ebdc')
  }
}

function rooms(s:Section,areas:Area[],faces:Level,y:number,top:number,text?:Inscriptions,film?:Batch){
  const exposed=y===middle
  const shade=exposed?'#ac9782':y===terrace?'#796855':cream,mat=exposed?PRECAST:SANDED
  for(const [i,[x,z,a,b]] of areas.entries()){
    if(!text){
      s.block(x,a,y-.023,top,z,b,shade,mat)
      continue
    }
    const edges:[Section,number,number,number][]=[
      [s.turn(a,z,Math.PI),a-x,a,-1],[s.turn(a,b,-Math.PI/2),b-z,b,-1],
      [s.turn(x,b),a-x,x,1],[s.turn(x,z,Math.PI/2),b-z,z,1],
    ]
    for(const [side,[t,width,p,sign]] of edges.entries()){
      const wall=(l:number,r:number,h:number)=>{
        if(r-l<.008)return
        t.block(l,r,h,top,-.158,0,shade,mat)
        if(!exposed&&h<=y)t.box((l+r)/2,y+.057,.01,r-l,.136,.043,'#745c46')
      }
      const doors=(faces[i]?.[side]??[]).slice().sort(([a],[b])=>sign*(a-b))
      let prev=0
      for(const [position,room,w=1.056] of doors){
        const at=(position-p)*sign
        const l=at-w/2,r=at+w/2
        if(l<prev||r>width)throw RangeError('Door outside Humanities Hall bay '+[i,side,position])
        wall(prev,l,y-.022)
        wall(l,r,y+2.201)
        opening(t.turn(at),y,w,room,text,film)
        prev=r
      }
      wall(prev,width,y-.022)
    }
  }
}

export function humanitiesRooms(s:Section,text?:Inscriptions,film?:Batch){
  rooms(s,groundRooms,first,lower,1.84,text,film)
  rooms(s,upperRooms,second,middle,5.971,text,film)
  rooms(s,roofRooms,third,terrace,10.386,text,film)
  if(!text)return
  // Framed notices along the first-floor corridor and on the open
  // upper promenade. The pair of grey cabinets faces the main stair.
  const notice=(t:Section,y:number)=>{
    t.box(0,y+1.562,.045,.621,.899,.091,ink)
    t.face(-.284,.284,y+1.153,y+1.977,.094,'#c7c1aa')
    for(const x of [-.164,.116])t.box(x,y+1.516,.097,.206,.361,.01,'#dfd7bf')
  }
  for(const z of [44.223,45.129,48.933])notice(s.turn(groundRooms[0][0],z,Math.PI/2),lower)
  notice(s.turn(upperRooms[0][0],38.762,Math.PI/2),middle)
  for(const z of [46.093,47.114]){
    const t=s.turn(upperRooms[2][0],z,Math.PI/2)
    t.block(-.496,.496,middle,middle+1.943,0,.794,'#474848',ALUMINUM)
    t.face(-.428,.428,middle+.58,middle+1.626,.802,'#282b2a',LOUVER,4,2)
    t.face(-.422,.422,middle+1.676,middle+1.868,.805,'#e1d6b9',LIGHT)
  }
}
