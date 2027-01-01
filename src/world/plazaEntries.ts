import type {Section} from './construction'
import {ALUMINUM,BOND,EXPOSED,GLASS,GLAZED_TILE,LIGHT,SANDED} from './mesh'
import {doorPair} from './socialLectureEntry'
import {door,grade} from './socialLecturePlan'
import {soldiers,stuccoTint,umber} from './socialLectureBrick'
import {buff,classroom,classroomDoor,halfSide,head,linkV,pierWidth,posts,rect,
  seminar,signs,stoneSeats,turn} from './plazaPlan'
import {pavers,upperLevel} from './plazaSite'

const navy='#192443',metal='#b4b3aa',iron='#57564f',sash='#cdcac0'
const low=3.91,top=head+.036

// Dark running bond up to the vertical ochre course. Only the inner
// arcade carries the square navy tile.
export function arcadePier(s:Section,x:number,v:number,level:number,high:number){
  const half=pierWidth/2,band=level+1.067
  s.edges(rect(x-half,v-pierWidth,x+half,v),(t,_i,w)=>{
    t.face(0,w,level-2.13,band,0,umber,BOND)
    soldiers(t,0,w,band,band+.2032,0)
    t.face(0,w,band+.2032,high,0,buff,BOND)
  })
}

// The inside edge of the arcade is unpainted render over eight-inch
// glazed tile. In the stair recess the same tile continues twelve courses
// higher than the skirting of the two vestibules.
export function arcadePanel(t:Section,a:number,b:number,tile:number,y=low){
  if(y<tile){
    t.face(a,b,y,tile,0,navy,GLAZED_TILE)
    const start=32+a/.2032,end=32+b/.2032,bottom=32-(tile-y)/.2032
    t.g.mapUV(end,bottom,end,32,start,32,start,bottom)
  }
  t.face(a,b,Math.max(y,tile),top,0,stuccoTint,SANDED)
}

function plaque(t:Section,x:number,y:number){
  t.box(x,y,.016,.244,.17,.037,'#594e44')
  t.face(x-.083,x+.076,y-.009,y+.022,.036,'#ddceb2')
}

export function arcadeLeaf(t:Section,x:number,y:number,detail:boolean){
  const a=x-.478,b=x+.478,h=y+2.593
  t.block(a,b,y-.026,h,-.175,.008,metal,ALUMINUM)
  t.face(a+.042,b-.042,y+.016,h-.026,.012,'#dbd8ce')
  if(!detail)return
  t.face(a+.044,b-.044,y+2.08,y+2.124,.019,metal,ALUMINUM)
  t.box(a+.132,y+.996,.027,.076,.306,.024,iron,ALUMINUM)
  t.box(a+.132,y+1.012,.076,.033,.033,.081,metal,ALUMINUM)
  t.box(a+.198,y+1.012,.116,.159,.024,.024,iron,ALUMINUM)
}

// One recessed pair of aluminium leaves with a transom and an optional
// full-height sidelight. A return, sill and jambs seal the actual opening.
export function glazedPair(t:Section,a:number,y:number,width:number,side:number,detail:boolean){
  const end=a+width,b=end+side,h=y+3.022,head=y+2.171,depth=.16
  t.turn(a,0,-turn).face(0,depth,y,h,0,metal,ALUMINUM)
  t.turn(b,0,turn).face(-depth,0,y,h,0,metal,ALUMINUM)
  t.lid(b,a,-depth,0,h,metal,ALUMINUM)
  t.lid(a,b,-depth,.023,y+.012,metal,ALUMINUM)
  t.face(a,b,y,h,-depth,'#243743',GLASS,side?3:2)
  const bar=(x:number,w:number,base:number,height:number,front=-.035)=>
    t.block(x-w/2,x+w/2,base,height,-depth-.004,front,sash,ALUMINUM)
  const mid=(a+end)/2
  for(const x of [a+.032,end-.032])bar(x,.064,y,h)
  bar(mid,.089,y,head)
  bar(mid,width,head-.042,head+.027)
  bar((a+b)/2,b-a,h-.062,h)
  bar((a+b)/2,b-a,y,y+.106)
  if(side){
    bar(b-.032,.064,y,h)
    bar(end+side/2,side,y+1.524,y+1.567)
  }
  if(!detail)return
  bar(mid,width,y+.935,y+1.085,-.051)
  for(const d of signs){
    const x=mid+d*.11
    for(const k of [.97,1.196])t.box(x,y+k,-.016,.024,.024,.104,metal,ALUMINUM)
    t.box(x,y+1.083,.043,.025,.252,.026,iron,ALUMINUM)
    t.face(mid+d*.005-.003,mid+d*.005+.003,y+.012,head,-.027,iron)
  }
  const x=mid+.32
  t.face(x-.116,x+.116,y+1.254,y+1.666,-depth+.011,'#ded6c5')
  t.face(x-.098,x+.098,y+1.257,y+1.49,-depth+.014,'#243a71')
  t.face(x-.062,x+.073,y+1.576,y+1.603,-depth+.014,'#746555')
}

// Facing Ring Mall, the entrance starts directly beside the last pier.
// The small flush door nearer the stairs is separate from the glazed pair.
function lowerDoors(s:Section,detail:boolean){
  const t=s.turn(-halfSide,linkV,turn),a=pierWidth/2,b=a+1.843+.934
  const tile=pavers+2.4384,service=b+.794
  glazedPair(t,a,pavers,1.843,.934,detail)
  arcadePanel(t,a,b,tile,pavers+3.022)
  arcadePanel(t,b,service-.478,tile)
  arcadeLeaf(t,service,pavers,detail)
  arcadePanel(t,service-.478,service+.478,tile,pavers+2.593)
  arcadePanel(t,service+.478,19.014-linkV,tile)
  if(detail){
    plaque(t,service+.644,pavers+1.362)
    for(const x of [service+.316,service+2.014])
      t.face(x-.006,x+.006,tile+.156,head,.005,'#987e66')
  }
}

// The two leaf pairs of 1100 face down the outer aisles. Neither the
// centre projection nor the seats between the piers contain glazing.
function upperDoors(t:Section,width:number,x:number,detail:boolean){
  const a=x-door.half,b=x+door.half,skirt=upperLevel+.2032
  arcadePanel(t,0,a,skirt)
  arcadePanel(t,a,b,skirt,upperLevel+door.head-grade)
  arcadePanel(t,b,width,skirt)
  doorPair(t,x,upperLevel,detail)
  if(detail)plaque(t,b+.214,upperLevel+1.444)
}

function seats(s:Section,detail:boolean){
  for(const [[a,v],,[b,end]] of stoneSeats){
    const y=upperLevel+.49
    s.block(a,b,upperLevel-.119,detail?y-.016:y,v,end,'#bba996',EXPOSED)
    if(detail)s.block(a+.006,b-.006,y-.021,y,v+.006,end-.006,'#d1c3ae',EXPOSED)
  }
}

function seminarRooms(s:Section,detail:boolean){
  const base=pavers+.9144
  s.edges(seminar,(t,i,len)=>{
    if(i===7||i===0){
      // Room 1165 opens onto the western arcade at both ends. Other
      // entrances turn the corner onto the covered passage.
      const centres=i===7?[1.592,7.412]:[-4.22,1.977,6.916].map(u=>u-seminar[0][0])
      let start=0
      for(const x of centres){
        arcadePanel(t,start,x-.478,base)
        arcadeLeaf(t,x,pavers,detail)
        arcadePanel(t,x-.478,x+.478,base,pavers+2.593)
        if(detail&&i===7)plaque(t,x+.716,pavers+1.465)
        start=x+.478
      }
      arcadePanel(t,start,len,base)
    }else if(i===4){
      const a=len/2-.94,b=a+1.88
      arcadePanel(t,0,a,base)
      glazedPair(t,a,pavers,1.88,0,detail)
      arcadePanel(t,a,b,base,pavers+3.022)
      arcadePanel(t,b,len,base)
    }else arcadePanel(t,0,len,base)
    if(detail&&len>4)for(let x=2.057;x<len-.079;x+=3.048)
      t.face(x-.006,x+.006,Math.max(base,pavers+3.022),head,.006,'#9d806a')
  })
}

export function plazaEntries(s:Section,detail:boolean){
  seminarRooms(s,detail)
  s.edges(classroom,(t,i,len)=>{
    if(i===2||i===14)upperDoors(t,len,(i===2?classroomDoor:-classroomDoor)-classroom[i][0],detail)
    else if(i===9)lowerDoors(s,detail)
    else arcadePanel(t,0,i===7?len-pierWidth/2:len,i===7||i===8?pavers+2.4384:upperLevel+.2032)
  })
  seats(s,detail)
  // Five piers and a dropped beam line the far side of the crosswalk.
  const t=s.turn(0,linkV,Math.PI)
  for(const x of posts)arcadePier(t,x,pierWidth/2,pavers,head-.735)
  t.block(-halfSide,halfSide,head-.736,head+.034,-pierWidth/2,pierWidth/2,buff,BOND)
  if(detail)for(const x of [-4.572,-1.524,1.524,4.572]){
    t.post(x,head-.047,2.14,.176,.053,'#867765',10)
    t.post(x,head-.052,2.14,.139,.008,'#ffedd2',10,.139,LIGHT)
  }
}
