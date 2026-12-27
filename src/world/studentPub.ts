import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,SOLAR} from './mesh'
import {centralDoor,frontSet,northPlaza,patioSet} from './studentMainPlan'
import {terraceY as floor} from './studentSouthPlan'
import {type Opening,terraceFace,notice} from './studentTerraceFacade'
import {bronze,graphite,ink,cream} from './studentDetails'

export const loungeDoors:Opening[]=[
  [4.341,7.337,3],[8.737,10.658,2,0],[11.874,15.776,4],
  [16.628,19.263,3],[20.274,21.312,1],[22.077,23.979,2,0],[24.743,25.978,1],
]
const sideWall:Opening[]=[[.827,2.834,2,0],[3.616,5.819,2],[6.687,9.859,3]]
const white='#cad0cd',steel='#414957'

export const solarTables=[
  {x:17.29,start:15.363,end:19.073,pitch:-.13901,zPitch:-.02661,level:1.8962},
  {x:22.689,start:20.817,end:24.532,pitch:-.14152,zPitch:-.02124,level:1.90226}
] as const
export const tableCanopyY=(m:typeof solarTables[number],x:number,z:number)=>
  m.level+(x-m.x)*m.pitch+(z+5.587)*m.zPitch

// Each solar charging table slopes in both directions. The long
// outer fascia is shallow so the daylight reaches the table below.
function roof(s:Section,m:typeof solarTables[number],detail:boolean){
  const {start:a,end:b,x}=m,f=-6.989,v=-4.388
  const p=(u:number,z:number,d=0)=>s.at(u,tableCanopyY(m,u,z)+d,z)
  s.g.quad(p(a,f),p(a,v),p(b,v),p(b,f),'#365063',SOLAR,4,2)
  s.g.quad(p(a,v,-.091),p(a,f,-.091),p(b,f,-.091),p(b,v,-.091),steel,ALUMINUM)
  for(const [i,j,k,l] of [[a,f,a,v],[a,v,b,v],[b,v,b,f],[b,f,a,f]])
    s.g.quad(p(i,j),p(i,j,-.091),p(k,l,-.091),p(k,l),white,ALUMINUM)
  for(const u of [x-1.409,x+1.387]){
    const z=-5.873,h=tableCanopyY(m,u,z)
    s.box(u,(h+floor)/2,z,.109,h-floor,.137,graphite,ALUMINUM)
    if(detail){
      s.box(u,floor+.047,z,.249,.092,.281,steel,ALUMINUM)
      for(const w of [f+.457,v-.444]){
        s.pipe([u,h-.572,z],[u,tableCanopyY(m,u,w)-.097,w],.036,graphite)
      }
      s.box(u,floor+.858,z,.159,.196,.219,ink,ALUMINUM)
    }
  }
  if(detail){
    for(let j=0;j<=4;j++){
      const q=a+(b-a)*j/4
      s.g.rod(p(q,f,.013),p(q,v,.013),.023,white,5)
    }
    for(const z of [f,(f+v)/2,v])s.g.rod(p(a,z,.013),p(b,z,.013),.021,white,5)
  }
}

export function studentPub(s:Section,detail:boolean,text?:Inscriptions){
  const e=s.turn(0,frontSet)
  terraceFace(e,centralDoor,northPlaza,loungeDoors,detail,
    [3.839,8.027,11.286,16.241,19.792,21.691,24.362],[4.069,8.069,11.372,16.092,22.118,25.574])
  const side=s.turn(northPlaza,frontSet,-Math.PI/2)
  terraceFace(side,0,frontSet-patioSet,sideWall,detail,[.516,3.247,6.249,10.112],[2.99,6.127,9.743])
  for(const m of solarTables)roof(s,m,detail)
  if(!detail)return
  notice(e,8.064,1.021)
  notice(e,21.661,1.043)
  notice(side,3.217,1.053)
  const center=(8.737+10.658)/2
  for(const [i,title] of ['TERRACE','LOUNGE'].entries()){
    text?.put(e.at(center,3.231-i*.347,.025),e.grid.angle,title,i===0?1.589:1.389,.314,bronze)
  }
  const sign=s.turn(northPlaza+.028,-10.173,-Math.PI/2)
  sign.box(0,1.223,.019,.546,.478,.037,'#d7a04a',ALUMINUM)
  for(const [j,title] of ['ANTHILL','PUB &','GRILLE'].entries()){
    text?.put(sign.at(0,1.353-.123*j,.051),sign.grid.angle,title,.42,.106,ink)
  }
  const band=s.turn(23.054,frontSet)
  band.box(0,2.986,.057,2.934,.535,.119,ink)
  band.box(0,3.126,.122,2.876,.227,.021,'#dda246')
  text?.put(band.at(0,3.129,.153),band.grid.angle,'ANTHILL',1.357,.204,graphite)
  text?.put(band.at(0,2.86,.13),band.grid.angle,'PUB & GRILLE',1.917,.205,cream)
}
