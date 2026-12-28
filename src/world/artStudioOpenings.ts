import type {Section} from './construction'
import {ALUMINUM,CONCRETE,DISPLAY_GLASS,LIGHT,SANDED,STUDY_GLASS,WOOD} from './mesh'
import {beam,door,east,frame,joint,putty,steel,stone} from './artStudioConcrete'
import {centerPier,floor,landing,middleRow,northRow,slab,studioCorner,studioDoors,studioLine} from './artStudioPlan'

export function leaf(t:Section,x:number,w:number,y:number,h:number,detail:boolean,
  tint=door,pair=false,light=false){
  const l=x-w/2,r=x+w/2,b=y+h
  t.face(l-.034,r+.034,y,b+.03,.007,'#1c2428')
  t.face(l+.022,r-.022,y+.021,b-.024,.018,tint)
  if(pair)t.face(x-.009,x+.009,y+.022,b-.023,.021,'#222a2e')
  if(!detail)return
  for(const u of [l,r])t.box(u,(y+b)/2,.017,.048,h,.143,frame,ALUMINUM)
  t.box(x,b,.021,w+.071,.073,.151,frame,ALUMINUM)
  t.box(x,y+.008,.04,w,.018,.179,steel,ALUMINUM)
  const key=pair?x+.118:r-.134
  t.box(key,y+1.01,.042,.079,.194,.047,'#878b87',ALUMINUM)
  t.pipe([key,y+1.033,.056],[key,y+1.033,.106],.022,steel)
  t.pipe([key,y+1.033,.106],[key+.101,y+1.033,.106],.017,'#d0d2c9')
  if(light){
    const a=x-.087,d=a+.219
    t.face(a-.027,d+.027,y+.953,y+1.927,.024,frame)
    t.face(a,d,y+.977,y+1.903,.025,'#a1b4b2',STUDY_GLASS)
  }
}

export function lights(t:Section,a:number,b:number,y:number,h:number,n:number,detail:boolean,
  tint='#718998',transom?:number){
  const w=(b-a)/n
  if(!detail){t.face(a,b,y,h,.007,tint,DISPLAY_GLASS,n);return}
  for(let k=0;k<n;k++){
    const x=a+w*k
    const pale=tint==='#afbfca'&&k%5!==3
    const color=pale?['#c2cfd5','#cdd6d8','#d4dbdc','#bdc9cc'][k%4]:tint
    t.face(x,x+w,y,transom??h,.014,color,pale?STUDY_GLASS:DISPLAY_GLASS)
    if(transom)t.face(x,x+w,transom,h,.013,pale?'#c5d1d5':color,DISPLAY_GLASS)
  }
  for(let i=0;i<=n;i++){
    const x=a+i*w
    t.box(x,(y+h)/2,.029,.063,h-y,.121,frame,ALUMINUM)
    t.face(x-.016,x-.006,y,h,.091,'#676d6b')
  }
  for(const h0 of transom?[y,transom,h]:[y,h])t.box((a+b)*.5,h0,.046,b-a+.046,.075,.113,frame,ALUMINUM)
}

function bench(t:Section,x:number){
  for(let k=0;k<4;k++)t.box(x,floor+.468,.095+k*.092,1.24,.069,.083,'#946954',WOOD)
  for(const d of [-.439,.439])t.box(x+d,floor+.398,.237,.048,.095,.431,frame)
  t.box(x,floor+.217,.152,.088,.432,.112,frame)
}

// The long courtyard window is above a two-metre deep return. The
// lower line of small door heads is set back under its projecting floor.
export function studioFront(s:Section,detail:boolean){
  const upstairs=s.turn(.668,0,east),lower=s.turn(studioLine,0,east)
  const end=17.372,y=4.576
  upstairs.face(-studioCorner,end,landing,y,0,putty,CONCRETE)
  lights(upstairs,-studioCorner,end,y,slab-.026,13,detail,'#afbfca',7.122)
  if(detail){
    for(let i=1;i<13;i+=2){
      const x=-studioCorner+(studioCorner+end)*i/13
      upstairs.face(x-.006,x+.006,landing+.028,y,.008,joint)
    }
    upstairs.box((end-studioCorner)/2,y-.016,.054,end+studioCorner,.067,.178,steel,ALUMINUM)
  }
  // Opaque piers, a continuous headlight and narrow glazed sidelights.
  const red='#a1443c'
  lower.face(-9.437,20.384,-1.581,2.114,0,red,SANDED)
  for(const z of [middleRow,northRow,northRow-9.144,northRow-18.288]){
    const a=-z+.49,b=a+8.164
    lights(lower,a,b,1.151,2.026,9,detail,'#62747b')
    const column=s.turn(centerPier,z)
    column.block(-.427,.421,-1.438,2.085,-.445,.445,stone,CONCRETE)
    if(detail){
      column.box(.423,.417,0,.062,3.117,.731,putty,CONCRETE)
      column.box(.374,2.04,0,.675,.112,.996,beam,CONCRETE)
    }
  }
  for(const [i,z] of studioDoors.entries()){
    leaf(lower,-z,.951,floor,2.277,detail,door,false,i%3===0)
    const w=.811,x=-z+(i%2?-.935:.934)
    lights(lower,x-w/2,x+w/2,floor+.057,1.144,1,detail,i%2?'#a7b2aa':'#62757a',floor+.679)
    if(detail){
      lower.box(-z+.352,1.995,.263,.095,.053,.334,frame)
      lower.box(-z+.352,1.96,.361,.136,.018,.111,'#ffe1b2',LIGHT)
    }
  }
  if(!detail)return
  for(const z of [5.823,-1.182,-10.774])bench(lower,-z)
  for(const z of [-1.174,-10.821]){
    lower.box(-z,.027,.012,.464,.304,.016,'#d8c9b1')
    for(let i=0;i<4;i++)lower.face(-z-.101,-z+.095,-.036+i*.042,-.022+i*.042,.022,'#746b5a')
  }
}
