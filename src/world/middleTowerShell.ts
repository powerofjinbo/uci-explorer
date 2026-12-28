import type {Section} from './construction'
import {ALUMINUM,COATED_GLASS,GLASS,LIGHT,MEMBRANE,SANDED,shade,type Tint} from './mesh'
import {awningDepth,bands,bayColumns,bayProjection,bayRoof,bays,bayShades,bendStack,boxes,corners,fascia,
  joints,northBox,parapet,shops,southBox,stairs,storeys,terrace,terraceDoor,towerUnder,walls,wall,
  type Bay,type Box,type Corner,type GridName,type Span,type Wall} from './middleTowerPlan'
import {awning,chance,crease,curtain,filmTint,fin,floorTop,frameDark,paleRoof,precast,soffitDark,
  farGlass,TowerFace,towerPierce,towerReveal,towerRoom,type Gap} from './middleTowerSkin'

export type Wings=Record<GridName,Section>
export type Films=Wings|undefined
export const faceOf=(s:Wings,f:Films,w:Pick<Wall,'grid'|'side'|'plane'>)=>new TowerFace(s[w.grid],f?.[w.grid],w.side,w.plane)

// Narrow windows sit on the precast joints between neighbouring bays.
export const stripHeight=.33
export type Strip={wall:string,a:number,b:number}
export const strips:Strip[]=walls.flatMap(w=>{
  const list=bays.filter(b=>b.wall===w.name).sort((p,q)=>p.span[0]-q.span[0])
  const out:Strip[]=[]
  for(let i=1;i<list.length;i++)if(list[i-1].high==='window'&&list[i].low==='window')
    out.push({wall:w.name,a:list[i-1].span[1],b:list[i].span[0]})
  if(w.name==='nw-north')out.push({wall:w.name,a:northBox.back,b:list[0].span[0]})
  return out
})
const full=(a:number,b:number,top=bayRoof):Gap=>({a,b,y:towerUnder,top})
// Openings taken out of each shell face by the parts that meet it.
export function wallGaps(w:Wall):Gap[]{
  const gaps:Gap[]=bays.filter(b=>b.wall===w.name).map(b=>full(b.span[0],b.fill??b.span[1]))
  for(const s of strips)if(s.wall===w.name)for(let k=1;k<=storeys;k++)
    gaps.push({a:s.a,b:s.b,y:joints[k],top:joints[k]+stripHeight})
  for(const s of shops)if(s.wall===w.name)gaps.push({a:s.span[0],b:s.span[1],y:s.y,top:s.top})
  const south=southBox,north=northBox
  switch(w.name){
    case 'sw-north':gaps.push(full(south.shell,south.back),terraceDoor);break
    case 'sw-end':gaps.push(full(4.091,south.south));break
    case 'nw-north':gaps.push(full(north.shell,north.back));break
    case 'nw-return':gaps.push(full(north.front,north.shell));break
    case 'nw-recess':gaps.push(full(-27.686,north.south));break
    case 'sw-south':gaps.push(full(7.21,10.9));break
    case 'se-bend':gaps.push(full(15.03,bendStack.front));break
    case 'ne-south':gaps.push(full(22.9,stairs[0].span[1],parapet));break
    case 'se-north':gaps.push(full(19.45,stairs[1].span[1],parapet));break
  }
  for(const [prefix,c] of [['se',corners[0]],['ne',corners[1]]] as const){
    if(w.name===prefix+'-step')gaps.push(full(c.near,c.far))
    if(w.name===prefix+'-notch')gaps.push(full(c.back,c.front))
  }
  return gaps
}
const groove=.012
function precastWall(s:Wings,f:Films,w:Wall){
  const e=faceOf(s,f,w),gaps=wallGaps(w),[a,b]=w.span
  const levels=[terrace,...joints,parapet]
  for(let i=1;i<levels.length;i++){
    const lo=levels[i-1]+(i>1?groove:0),hi=levels[i]-(i<levels.length-1?groove:0)
    towerPierce(e,a,b,lo,hi,gaps)
    if(i>1)towerPierce(e,a,b,levels[i-1]-.05,levels[i-1]+.05,gaps,shade(precast,.55),SANDED,-.028)
  }
}

function strip(s:Wings,f:Films,p:Strip){
  const w=wall(p.wall),e=faceOf(s,f,w),{a,b}=p
  for(let k=1;k<=storeys;k++){
    const y=joints[k],top=y+stripHeight,h={a,b,y,top},mid=(a+b)/2,d=-.15
    towerReveal(e,h,.16)
    // A leaning dark panel parts the two lights.
    const lean=.24*(k%2?1:-1),half=.23
    const p0=e.at(mid-half-lean/2,y,d+.03),p1=e.at(mid-half+lean/2,top,d+.03)
    const p2=e.at(mid+half+lean/2,top,d+.03),p3=e.at(mid+half-lean/2,y,d+.03)
    if(e.sign>0)e.s.g.quad(p3,p2,p1,p0,frameDark,ALUMINUM)
    else e.s.g.quad(p0,p1,p2,p3,frameDark,ALUMINUM)
    if(e.film){
      e.film.face(a,b,y,top,filmTint,COATED_GLASS,d)
      for(const q of [y,top-.03])e.block(a,b,q,q+.03,d-.03,d+.02,frameDark)
      e.face(a-.2,b+.2,y-.06,top+.06,'#8d877c',0,-1.05)
      e.under(a-.2,b+.2,-1.05,-.16,top+.05,'#d9d5cb')
      e.lid(a-.2,b+.2,-1.05,-.16,y-.05,'#7d766a')
    }else e.face(a,b,y,top,farGlass,GLASS,d,3)
  }
}

// Folds are strongest at the foot of each lift and fade towards the edges.
type Fold=[from:number,to:number,peak:number,rise:number,height:number]
const wide:Fold[]=[[.32,.64,.48,.2,.75],[.02,.3,.14,1.3,.7],[.7,.98,.86,1.3,.7],[.28,.74,.52,2.27,.68]]
function folds(e:TowerFace,a:number,b:number,key:string,levels:number[],list?:Fold[]){
  const w=b-a
  for(const [k,j] of levels.entries()){
    if(list){
      for(const [p,q,r,y,h] of list)crease(e,a+w*p,a+w*q,j+y,h,.075,a+w*r)
      continue
    }
    // Short piers fold at alternate edges.
    const reach=Math.min(1.35,w*.52),turn=chance(key,k,0)<.5
    const left=j+(turn?1.42:.98),right=j+(turn?.86:1.62)
    crease(e,a,a+reach,left,.5,.06,a+.03)
    crease(e,b-reach,b,right,.5,.06,b-.03)
    crease(e,turn?a:b-reach*.8,turn?a+reach*.8:b,j+2.38,.46,.05,turn?a+.03:b-.03)
  }
}
const lifts=joints.slice(1,storeys+1)
function relief(s:Wings,f:Films){
  const face=(name:string)=>faceOf(s,f,wall(name))
  const upper=[...lifts.slice(0,-1)],every=[joints[0],...upper]
  folds(face('nw-end'),-19.24,-11.889,'nw-end',[15.9,...every],wide)
  folds(face('sw-end'),13.9,19.945,'sw-end',[15.9,...every],wide)
  folds(face('se-end'),2.44,8.755,'se-end',every,wide)
  folds(face('ne-end'),-21.656,-15.3,'ne-end',every,wide)
  folds(face('se-step'),12.3,18.198,'se-step',every,wide)
  folds(face('ne-step'),-11.6,-5.916,'ne-step',every,wide)
  for(const p of strips)folds(face(p.wall),p.a,p.b,p.wall+p.a,upper)
  const blank:[string,number,number][]=[['sw-north',-28.9,-25.75],['sw-north',.77,4.09],['sw-south',4.21,7.21],
    ['nw-north',8.5,15.1],['ne-north',24,26.52],['ne-north',34.6,38.26],['se-south',26.42,30.08]]
  // Piers without strip windows still fold on the same lifts.
  for(const [name,a,b] of blank)if(!strips.some(p=>p.wall===name&&Math.abs(p.a-a)<.01))
    folds(face(name),a,b,name+a,upper,b-a>5?wide:undefined)
  for(const [name,a,b] of [['sw-south',-29.6,-25.8],['se-south',30.3,34.3],['nw-south',-32.6,-24]] as [string,number,number][])
    for(const y of [16.7,18.8])crease(face(name),a+(b-a)*.35,a+(b-a)*.75,y,.55,.075)
}

const lip=.15,inner=-.155
const roomFoot=(floor:number)=>bands[floor]+.12
const roomHead=(floor:number)=>floor<storeys-1?floorTop(floor)+.03:fascia+.06
// Small floodlights hang below the overhangs.
function lamp(e:TowerFace,q:number,d:number){
  e.s.post(e.sign*q,towerUnder-.17,d,.055,.17,'#28292c',e.film?10:5)
  if(e.film)e.s.post(e.sign*q,towerUnder-.176,d,.042,.007,'#fff0cd',10,.042,LIGHT)
}

function bayBody(s:Wings,f:Films,b:Bay){
  const w=wall(b.wall),out=w.side==='n'||w.side==='w'?-1:1,[lo,hi]=b.span,end=b.fill??hi
  const e=new TowerFace(s[w.grid],f?.[w.grid],w.side,w.plane+out*bayProjection)
  curtain(e,{name:b.name,a:lo,b:end,columns:bayColumns(b)})
  for(let i=0;i<storeys;i++)for(const q of bayShades(b))awning(e,q,i,awningDepth)
  for(const [kind,q,side] of [[b.low,lo,'w'],[b.fill?'none':b.high,hi,'e']] as const){
    if(kind==='none')continue
    const r=new TowerFace(s[w.grid],f?.[w.grid],side,q)
    const a=out>0?w.plane:w.plane-bayProjection+lip,c=out>0?w.plane+bayProjection-lip:w.plane
    curtain(r,{name:b.name+side,a,b:c,columns:[{kind:kind==='window'?'o':'p',a:a+.09,b:c-.09}],ajar:.16})
  }
  e.lid(lo,end,-bayProjection,-lip,bayRoof,paleRoof,MEMBRANE)
  e.under(lo,end,-bayProjection,-.16,towerUnder,soffitDark)
  for(const q of b.long?[lo+1.6,hi-1.6]:[(lo+hi)/2])lamp(e,q,-.55)
  if(!f)return
  const from=b.low==='none'?inner:-bayProjection,to=b.high==='none'?inner:-bayProjection
  for(let i=0;i<storeys;i++){
    const y=roomFoot(i),top=roomHead(i),mid=(lo+hi)/2
    if(!b.long){towerRoom(e,lo,hi,y,top,inner,3.3,{low:from,high:to});continue}
    towerRoom(e,lo,mid-.05,y,top,inner,3.3,{low:from})
    towerRoom(e,mid+.05,hi,y,top,inner,3.3,{high:to})
  }
}

function plate(s:Section,ring:Span[],y:number,c:Tint,m:number,up:boolean){
  const area=ring.reduce((sum,[a,b],i)=>{const [p,q]=ring[(i+1)%ring.length];return sum+a*q-p*b},0)
  const list=(area<0)===up?ring:[...ring].reverse()
  for(let i=1;i<list.length-1;i++)s.g.tri(s.at(list[0][0],y,list[0][1]),s.at(list[i][0],y,list[i][1]),s.at(list[i+1][0],y,list[i+1][1]),c,m)
}
export const towerPlate=plate

function westBox(s:Wings,f:Films,b:Box){
  const g=s[b.grid],film=f?.[b.grid],south=b===southBox
  const e=new TowerFace(g,film,'w',b.front),n=new TowerFace(g,film,'n',b.north)
  // Open lights as photographed from the crossing and from the west walk.
  const open:[number,number][]=south?[[0,6],[0,8],[1,1],[1,6],[2,1],[2,4],[2,6],[2,8],[3,0],[3,8],[4,1],[4,4],[4,8]]:
    [[4,1],[3,0],[2,1],[2,4],[1,8]]
  curtain(e,{name:b.name,a:b.north,b:b.south,columns:b.west,open,roofBand:false})
  for(let i=0;i<storeys;i++)for(const q of b.fins)fin(e,q,i)
  curtain(n,{name:b.name+'n',a:b.front+lip,b:b.back,columns:b.side,ajar:.2})
  const shellN=south?wall('sw-north').plane:wall('nw-north').plane
  const r=new TowerFace(g,film,'e',b.back),a=b.north+lip
  curtain(r,{name:b.name+'e',a,b:shellN,columns:[{kind:south?'p':'o',a:a+.09,b:shellN-.09}]})
  if(b.flank.length)
    curtain(new TowerFace(g,film,'s',b.south),{name:b.name+'s',a:b.front+lip,b:b.shell,columns:b.flank,
      open:[[0,0],[2,1],[4,1]]})
  // The roof runs forward as a deep visor over the west glass.
  const drop=b.front-b.canopy
  e.block(b.north,b.south,fascia,36.5,-.16,drop,frameDark)
  if(f){
    e.block(b.north-.012,b.south+.012,36.36,36.52,drop,drop+.03,frameDark)
    for(let q=b.north+1.1;q<b.south-.3;q+=2.15)e.block(q-.045,q+.045,fascia-.012,fascia-.002,drop/2-.045,drop/2+.045,'#fff0cd',LIGHT)
  }
  const top:Span[]=[[b.front+lip,b.north+lip],[b.back-lip,b.north+lip],[b.back-lip,shellN],[b.shell,shellN],[b.shell,b.south-(south?lip:0)],[b.front+lip,b.south-(south?lip:0)]]
  const l:Span[][]=[[top[0],top[1],top[2],[b.front+lip,shellN]],[[b.front+lip,shellN],top[3],top[4],top[5]]]
  for(const ring of l){
    plate(g,ring,bayRoof,paleRoof,MEMBRANE,true)
    plate(g,ring,towerUnder+.002,soffitDark,0,false)
  }
  for(const q of [b.north+2,(b.north+b.south)/2,b.south-1.6])lamp(e,q,-.75)
  if(!f)return
  const deep=south?4.3:3.2
  const parts=b.west.filter(c=>c.kind==='p').map(c=>(c.a+c.b)/2)
  for(let i=0;i<storeys;i++){
    const y=roomFoot(i),head=roomHead(i)
    towerRoom(e,b.north+.13,b.south-.02,y,head,inner,deep,{low:false,high:south?b.front-b.shell:inner})
    for(const q of parts)e.block(q-.06,q+.06,y,head,-deep,-.17,'#d6cfc2',0)
    if(south)continue
    const start=b.front+deep+.02,mid=(b.side[5].a+b.side[5].b)/2
    towerRoom(n,start,mid-.05,y,head,inner,3.1)
    towerRoom(n,mid+.05,b.back,y,head,inner,3.1,{high:b.north-shellN})
  }
}

function eastCorner(s:Wings,f:Films,c:Corner){
  const g=s[c.grid],film=f?.[c.grid]
  const e=new TowerFace(g,film,'s',c.far),r=new TowerFace(g,film,'e',c.front)
  curtain(e,{name:c.name,a:c.back,b:c.front,columns:c.south})
  // Every casement on the east side stands open in the evening view.
  curtain(r,{name:c.name+'e',a:c.near,b:c.far-lip,columns:c.east,open:[0,1,2,3,4].map(i=>[i,0])})
  const ring:Span[]=[[c.back,c.near],[c.front-lip,c.near],[c.front-lip,c.far-lip],[c.back,c.far-lip]]
  plate(g,ring,bayRoof,paleRoof,MEMBRANE,true)
  plate(g,ring,towerUnder+.002,soffitDark,0,false)
  if(!f)return
  for(let i=0;i<storeys;i++)
    towerRoom(e,c.back+.01,c.front-.13,roomFoot(i),roomHead(i),inner,c.far-c.near-.17,{high:false},'#cbc3b4')
}
function bend(s:Wings,f:Films){
  const {grid,west,east,front,columns}=bendStack,g=s[grid],film=f?.[grid]
  const e=new TowerFace(g,film,'s',front),w=new TowerFace(g,film,'w',west),foot=16.28
  curtain(e,{name:'bend',a:west,b:east,columns})
  curtain(w,{name:'bend-w',a:foot-.02,b:front-lip,columns:[{kind:'p',a:foot+.1,b:front-lip-.08}]})
  const ring:Span[]=[[west+lip,foot-.06],[west+lip,front-lip],[east,front-lip],[east,15.06]]
  plate(g,ring,bayRoof,paleRoof,MEMBRANE,true)
  plate(g,ring,towerUnder+.002,soffitDark,0,false)
  if(f)for(let i=0;i<storeys;i++)towerRoom(e,west+.13,east,roomFoot(i),roomHead(i),inner,3,{},'#cbc3b4')
}

export function middleTowerShell(s:Wings,f:Films){
  for(const w of walls)precastWall(s,f,w)
  relief(s,f)
  for(const p of strips)strip(s,f,p)
  for(const b of bays)bayBody(s,f,b)
  for(const b of boxes)westBox(s,f,b)
  for(const c of corners)eastCorner(s,f,c)
  bend(s,f)
}
