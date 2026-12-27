import {Section} from './construction'
import type {Inscriptions} from './craft'
import {AGED_BRONZE,ALUMINUM,GLASS,LIGHT,MEMBRANE,SMOKED_GLASS,TERRAZZO,WOOD,type Batch} from './mesh'
import {east,floor,lobby,recess} from './bonneyPlan'
import {bronze,glass} from './bonneyWalls'
import {red} from './bonneyRoof'

const head=8.02,apron=10.32,roof=9.964
const metal='#635d54',edge='#d0c4aa',sill='#463932'
function curtain(t:Section,film:Batch|undefined,w:number,low:number,door=0,pair=false,text?:Inscriptions){
  const d=pair?1.946:1.047
  const l=door-d/2,r=door+d/2
  const pane=film?new Section(film,t.grid):t
  const h=6.28
  const n=Math.max(1,Math.round(w/1.42))
  pane.face(0,w,low,head,-.103,glass,film?SMOKED_GLASS:GLASS,n,low>h?1:3)
  const upright=(x:number,y:number,b=low,size=.056)=>{
    t.block(x-size/2,x+size/2,b,y,-.165,-.007,bronze,AGED_BRONZE)
  }
  for(const [a,b] of door?[[0,l],[r,w]]:[[0,w]]){
    const bays=Math.max(1,Math.round((b-a)/1.486))
    for(let i=0;i<=bays;i++){
      if(film||i===0||i===bays)upright(a+(b-a)*i/bays,head)
    }
    if(low<4.83)t.box((a+b)/2,4.83,-.056,b-a,.052,.121,bronze,AGED_BRONZE)
  }
  for(const y of [low,h,head])if(y>=low)t.box(w/2,y,-.054,w,.071,.152,metal,ALUMINUM)
  if(!door)return
  t.block(l-.04,r+.04,3.7,floor+.018,-.27,.207,'#b7b2a6',ALUMINUM)
  if(pair)upright(door,h,floor,.074)
  for(const x of [l+.056,r-.056])upright(x,h,floor,.078)
  t.box(door,floor+.067,-.058,d,.11,.136,bronze,AGED_BRONZE)
  if(!film)return
  for(const x of pair?[door-.103,door+.103]:[r-.116]){
    t.pipe([x,4.837,.075],[x,5.273,.075],.019,sill,8)
    for(const y of [4.854,5.253])t.pipe([x,y,-.09],[x,y,.075],.015,metal)
  }
  if(!pair){
    t.box(door,h,-.004,.153,.066,.047,'#393837')
    text?.put(t.at(door,h,.022),t.grid.angle,'1J',.102,.061,'#f0eee5')
    text?.put(t.at(door,5.607,-.083),t.grid.angle,'BONNEY RESEARCH LABORATORY',.823,.061,'#e0dcd2')
  }
}

// The roof of the reading room is ringed on three sides by raked
// glass. Its two mitred corners share the same arris as the end panel.
function skylight(t:Section,w:number,run:number,left:number,right:number,near:boolean){
  const p=t.at,n=Math.round(w/.773)
  t.g.quad(p(w,head,0),p(w-right,apron,-run),p(left,apron,-run),p(0,head,0),
    '#263e4c',GLASS,n,1)
  t.box(w/2,head+.016,-.035,w,.124,.152,metal,ALUMINUM)
  const ridge=t.turn(left,-run),width=w-left-right
  ridge.block(0,width,roof-.19,apron,-.245,.025,'#ceae89')
  ridge.box(width/2,apron+.039,-.112,width+.043,.078,.329,edge,ALUMINUM)
  if(!near)return
  t.g.quad(p(0,head-.052,-.034),p(left,apron-.056,-run),p(w-right,apron-.056,-run),p(w,head-.052,-.034),
    '#bcd1ce',LIGHT)
  for(let i=0;i<=n;i++){
    const f=i/n,x=w*f,b=left+width*f
    t.pipe([x,head+.039,.031],[b,apron+.044,-run],i===0||i===n?.067:.038,metal,4)
    t.pipe([x,head-.033,-.077],[b,apron-.156,-run],.057,bronze,4)
  }
}

function stack(t:Section){
  const paper=['#c9ac76','#a66b49','#41666b','#80544d','#c6c1ad','#415663','#656e56']
  t.block(-.943,.943,floor,floor+1.71,-.351,-.323,'#77655c')
  for(let i=0;i<=5;i++)t.box(0,floor+.053+i*.328,-.167,1.88,.034,.346,'#ab9c87',WOOD)
  for(const x of [-.93,0,.93])t.box(x,floor+.862,-.167,.032,1.684,.352,'#bdb09a')
  for(let j=0;j<5;j++)for(let i=0;i<22;i++){
    const u=-.893+i*.082
    t.face(u,u+.077,floor+.072+j*.328,floor+.296+j*.328+((i*37+j*21)%7)*.01,
      -.035,paper[(i*3+j*5)%7])
  }
}

// Only the space seen behind the lobby glass is furnished.
function readingRoom(s:Section){
  s.block(recess+.07,recess+.16,floor,9.87,7.48,17,'#a6b4a0')
  s.block(10.94,20.1,floor,7.609,14.79,14.86,'#cebba2')
  s.face(11,19.97,7.61,7.96,17.013,'#968370')
  for(const z of [10.1,13.66]){
    for(const x of [6.1,9.73,13.45,17.13]){
      s.box(x,8.089,z,2.59,.093,.467,edge,ALUMINUM)
      s.box(x,8.029,z,2.41,.034,.376,'#f9f7e2',LIGHT)
      for(const dx of [-1.03,1.03])s.pipe([x+dx,8.1,z],[x+dx,9.83,z],.012,metal,4)
    }
  }
  for(const x of [12.46,14.36])stack(s.turn(x,8.105,Math.PI))
  for(const x of [5.32,10.224,16.9]){
    const z=11.66
    s.box(x,floor+.759,z,1.066,.074,2.763,'#bba287',WOOD)
    for(const a of [-1,1]){
      for(const b of [-1,1])s.box(x+.417*a,floor+.367,z+1.182*b,.07,.732,.07,bronze)
      for(const b of [-.86,0,.86]){
        s.box(x+a*.815,floor+.452,z+b,.464,.096,.47,sill)
        s.box(x+a*1.036,floor+.678,z+b,.068,.485,.479,bronze)
        s.post(x+a*.815,floor,z+b,.043,.433,metal,5)
      }
    }
  }
}

export function bonneyLobby(s:Section,text?:Inscriptions,film?:Batch){
  const {back,front,ridge,end,northDoor,southDoor}=lobby
  const a=9.196,b=15.395
  s.block(recess,end,3.19,floor,back,front,'#ad9282',TERRAZZO)
  s.block(recess,ridge,9.735,roof,a,b,'#d6c4a7')
  s.lid(recess,ridge,a,b,roof+.009,red,MEMBRANE)
  curtain(s.turn(end,back,Math.PI),film,end-east,floor,end-northDoor,false,text)
  curtain(s.turn(east,front),film,10.93-east,floor,southDoor-east,true,text)
  curtain(s.turn(end,14.83,-Math.PI/2),film,14.83-back,floor)
  curtain(s.turn(10.93,front),film,end-10.93,7.601)
  curtain(s.turn(end,front,-Math.PI/2),film,front-14.83,7.601)
  skylight(s.turn(end,back,Math.PI),end-recess,a-back,end-ridge,0,!!text)
  skylight(s.turn(recess,front),end-recess,front-b,0,end-ridge,!!text)
  skylight(s.turn(end,front,-Math.PI/2),front-back,end-ridge,front-b,a-back,!!text)
  if(film)readingRoom(s)
}
