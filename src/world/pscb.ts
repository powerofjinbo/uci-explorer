import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,GLASS,SANDED,type Batch} from './mesh'
import {pscbGrid} from './surveySites'
import {backWall,columns,cream,dado,deck,doors,east,ends,floor,front,guard,lintel,mid,
  roomEnd,sand,services,skirt,soffit,trim,west,wine} from './pscbPlan'
import {pscbRoof} from './pscbRoof'
import {pscbStair,strap} from './pscbStair'

const turn=Math.PI/2,inner='#b3a68f',end=2*mid+roomEnd

function gallery(s:Section,detail:boolean){
  s.block(doors,front-.224,17.94,deck,-roomEnd,end,trim,SANDED)
  s.block(front-.224,front,soffit,guard,west,east,cream,SANDED)
  const side=s.turn(front,0,-turn)
  for(let j=0;j<columns.length;j++){
    const v=columns[j]
    s.box(front-.305,(soffit+skirt)/2,v,.61,soffit-skirt,.61,cream,SANDED)
    s.box(front-.305,(skirt+floor-.061)/2,v,.61,skirt-floor+.061,.61,dado,SANDED)
    if(j%2){
      s.box(front-.084,guard+.133,v,.141,.194,5.17,wine,ALUMINUM)
      strap(side,-v,detail)
    }else s.box(front-.305,(guard+lintel)/2,v,.61,lintel-guard,.61,cream,SANDED)
    if(!detail)continue
    s.box(front-.306,floor-.312,v,.522,.568,.523,'#8c8172',SANDED)
    s.box(front-.305,skirt,v,.616,.029,.616,'#b1a99b')
    if(j%2)continue
    side.face(-v-.01,-v+.01,lintel,22.665,.004,'#c1b8a8')
  }
}

// Both rooms on the ground floor have solid rear walls. The four smaller
// upstairs rooms have two recessed lights apiece, set in the same plane.
function rearWall(s:Section,detail:boolean){
  const t=s.turn(backWall,0,turn)
  const a=-roomEnd,b=end,y=19.46,h=21.22
  t.block(a,b,floor-1.16,y,-.36,0,sand,SANDED)
  t.block(a,b,h,lintel+.16,-.36,0,sand,SANDED)
  let left=a
  for(let j=0;j<8;j++){
    const x=a+(j+.5)*(b-a)/8
    const lo=x-.641,hi=x+.641
    t.block(left,lo,y,h,-.36,0,sand,SANDED)
    t.face(lo,hi,y,h,-.243,'#49616b',GLASS,2,1)
    if(detail){
      for(const u of [lo,x,hi])t.box(u,(y+h)/2,-.184,.06,h-y,.122,'#45433f',ALUMINUM)
      for(const k of [y,h])t.box(x,k,-.134,hi-lo,.058,.262,trim,ALUMINUM)
    }
    left=hi
  }
  t.block(left,b,y,h,-.36,0,sand,SANDED)
}

function door(t:Section,x:number,y:number,detail:boolean){
  t.box(x,y+1.118,.031,1.095,2.236,.065,'#373837',ALUMINUM)
  t.face(x-.469,x+.469,y+.036,y+2.137,.071,'#594c45')
  if(!detail)return
  t.face(x-.371,x-.146,y+.959,y+1.989,.078,'#405665',GLASS)
  t.box(x,y+.174,.081,.933,.263,.017,'#979994',ALUMINUM)
  t.box(x+.377,y+1.04,.162,.042,.427,.043,'#a8a69b',ALUMINUM)
  for(const dy of [.837,1.245])t.box(x+.377,y+dy,.129,.041,.042,.1,'#a8a69b',ALUMINUM)
  t.box(x+.715,y+1.67,.025,.224,.213,.05,'#2f4155',ALUMINUM)
}

function classrooms(s:Section,detail:boolean){
  const t=s.turn(doors,0,-turn)
  s.block(backWall+.36,doors,floor-1.25,skirt,-roomEnd,end,dado,SANDED)
  s.block(backWall+.36,doors,skirt,lintel+.159,-roomEnd,end,sand,SANDED)
  rearWall(s,detail)
  for(const sign of ends){
    const z=sign<0?-9.88:2*mid+.56
    const hi=z+9.32
    s.block(doors,services,floor-.9,skirt,z,hi,dado,SANDED)
    s.block(doors,services,skirt,17.94,z,hi,inner,SANDED)
    s.block(doors,services,deck,lintel+.158,z,hi,inner,SANDED)
    const f=s.turn(services,0,-turn)
    for(const y of [floor,deck])door(f,-(sign<0?z+3.13:hi-3.13),y,detail)
    if(!detail)continue
    for(const h of [skirt,16.54,20.55]){
      f.face(-hi,-z,h-.012,h+.012,.003,'#887c6b')
      const wall=s.turn(0,sign<0?-roomEnd:end,sign<0?Math.PI:0)
      wall.face(sign<0?-doors:backWall,sign<0?-backWall:doors,h-.012,h+.012,.003,'#93806c')
    }
  }
  for(const y of [floor,deck])for(const z of [-10.83,.39,1.8,2*mid+10.83])door(t,-z,y,detail)
}

export function pscb(g:Batch,text?:Inscriptions){
  const s=new Section(g,pscbGrid),detail=!!text
  classrooms(s,detail)
  gallery(s,detail)
  for(const sign of ends)pscbStair(s,sign,detail)
  pscbRoof(s,detail)
  if(text){
    const t=s.turn(0,west,Math.PI)
    text.put(t.at(-3.63,17.228,.018),t.grid.angle,'PHYSICAL SCIENCES',2.26,.232,'#312c2c')
    text.put(t.at(-3.63,16.902,.018),t.grid.angle,'CLASSROOM BUILDING',2.576,.232,'#312c2c')
  }
}
