import type {Inscriptions} from './craft'
import type {Section} from './construction'
import {ALUMINUM,GLASS,LIGHT,SANDED} from './mesh'
import {metric} from './surveySites'
import {panels,paired,light,centres,type WindowSlot} from './ecologyOneWall'
import {west,head,floor,lowRoof,loParapet,upper,midCap,highLip,
  highWest,westCore,north,quarter,umber,sand,chalk,soffit,trim,shadow,module} from './ecologyOnePlan'

const mod=module
const near=(a:number,b:number)=>Math.abs(a-b)<.041
const door=(x:number,y:number,w=2.13):WindowSlot=>({x,y,w,h:2.753,door:true,deep:.309})
export type Tier='lower'|'middle'|'top'|'lecture'|'gate'|'landing'
type Piece={a:number,b:number,c:number,d:number,angle:number}
function coords(s:Section,t:Section,len:number):Piece{
  const [a,b]=metric(s.grid,t.grid.x,t.grid.z)
  const angle=t.grid.angle-s.grid.angle
  return {a,b,c:a+Math.cos(angle)*len,d:b+Math.sin(angle)*len,angle}
}

// Cast panels are punctured in pairs with a narrow mullion of solid
// concrete. The shaft lights and letter pins occupy the intervening bays.
function westFace(s:Section,len:number,text?:Inscriptions){
  const pairs=[5.167,11.263,17.359,23.455]
  const openings=paired(pairs,floor,1.387)
  const joints=[...pairs.flatMap(x=>[x-mod/2,x+mod/2]),26.524]
  panels(s,len,7.016,loParapet,umber,openings,!!text,joints,[11.204,11.486,13.218])
  if(!text)return
  for(const u of [pairs[0],pairs[1]+1.524,pairs[3]-.803])light(s,u,12.792)
  text.put(s.at(1.691,11.842,.038),s.grid.angle,'SOCIAL  ECOLOGY',2.563,.304,'#241e1b')
  s.box(len/2,loParapet-.034,-.084,len+.156,.071,.273,'#aa846a',ALUMINUM)
  for(const u of joints){
    if(u>len-.13)continue
    s.box(u,12.128,.004,.009,1.17,.011,'#876a56')
  }
}

function lower(s:Section,q:Piece,len:number,text?:Inscriptions){
  const {a,b,c,d}=q
  if(near(a,west)&&near(c,west))return westFace(s,len,text)
  const northFront=near(b,head)&&near(d,head)
  const south=near(b,d)&&b>62.8
  const courtyard=Math.max(a,c)<28&&Math.min(a,c)>-4.6&&Math.min(b,d)>34.7&&Math.max(b,d)<59
  const apertures:WindowSlot[]=[]
  const seams=centres(len,mod,mod)
  if(northFront){
    const x=len-1.612
    apertures.push(...paired(centres(len,2*mod,4.285),floor,1.393))
    if(text)text.put(s.at(x,11.872,.047),s.grid.angle,'SOCIAL  ECOLOGY',2.498,.291,'#32201b')
  }else if(courtyard&&len>2.882){
    const middle=len*.5
    if(len<9)apertures.push(door(middle,floor))
    else {
      apertures.push(door(1.768,floor))
      for(let u=4.812;u<len-1.21;u+=mod)apertures.push({x:u,y:floor+.827,h:1.845,w:2.241,wide:true})
    }
  }else if((south||near(c,a))&&len>4.51){
    if(near(c,a)&&a> -4.26&&a< -1.915&&d<61.208){
      apertures.push(door(1.646,floor))
      if(len>7)apertures.push(...paired([5.501],floor,1.17))
    }else if(near(a,c)&&a>27.239&&a<27.857&&Math.min(b,d)<34.01){
      apertures.push(door(1.687,floor))
    }else if(Math.max(a,c)>-11.13){
      apertures.push(...paired(centres(len,2*mod,2.38),floor,1.275))
    }
  }
  panels(s,len,6.995,lowRoof,umber,apertures,!!text,seams,[11.204,11.486])
  if(text){
    if(len>3.93)for(const u of centres(len,9.144,2.384))light(s,u,12.591)
    if(northFront){
      for(let i=0;i<3;i++)s.face(len-.663,len-.479,10.628-.14*i,10.692-.14*i,.019,trim)
    }
  }
}

function lintel(s:Section,len:number,base:number,top:number,col:string,detail:boolean,tier:Tier){
  const h=top-base
  s.box(len/2,top-.061,-.091,len+.009,.095,.247,trim,ALUMINUM)
  if(!detail)return
  s.face(0,len,top-.163,top-.142,.009,shadow)
  s.box(len/2,top-.127,.011,len,.027,.032,col,SANDED)
  if(h>3.36&&tier!=='lecture'){
    for(const x of centres(len,mod,mod))s.face(x-.009,x+.009,top-.84,top-.19,.005,'#a28f76')
  }
}

// The top of the west elevation is set back again. Model this as an
// entire recessed loggia, including the shadowed alcove behind its head.
function upperNotch(t:Section,len:number,detail:boolean){
  const a=6.129,b=Math.min(15.082,len-1.94),base=upper+.016
  const under=20.037,deep=1.128
  const slots=[1.476,4.519].map(x=>({x,w:1.082,y:base+.477,h:2.011}))
  panels(t,a,upper-.003,highLip,chalk,[],detail,centres(a,2.032,1.234),[19.802,20.033])
  panels(t.turn(b,0),len-b,upper-.003,highLip,chalk,[],detail,[],[19.802,20.033])
  panels(t.turn(a,-deep),b-a,base-.026,under,sand,slots,detail,[3.068,6.113],[])
  t.lid(a,b,-deep,0,base,'#7c725e')
  t.turn(a,0,-quarter).face(0,deep,base,under,0,chalk,SANDED)
  t.turn(b,0,quarter).face(-deep,0,base,under,0,chalk,SANDED)
  t.block(a,b,under,highLip,-deep-.047,0,chalk,SANDED)
  if(detail)t.face(a,b,under+.024,under+.045,.01,'#9b876f')
}

export function skin(s:Section,t:Section,len:number,tier:Tier,text?:Inscriptions){
  const q=coords(s,t,len),{a,b,c,d}=q
  if(tier==='lower')return lower(t,q,len,text)
  const mid=tier==='middle'||tier==='landing'||tier==='gate'
  const pale=mid?sand:chalk
  const base=mid?lowRoof:upper
  const top=tier==='gate'?17.877:mid?midCap:highLip
  const detail=!!text
  const n=near(b,d),w=near(a,c)
  const height=mid?1.788:1.891
  const holes:WindowSlot[]=[]
  const joints=centres(len,mod,mod)
  if(tier==='top'&&w&&near(a,highWest)&&len>15.48){
    upperNotch(t,len,detail)
    lintel(t,len,base,top,pale,detail,tier)
    return
  }
  if(w&&near(a,westCore)&&tier==='middle'&&len>17.89){
    holes.push(...paired([4.733,10.829,15.281,20.342],lowRoof,1.194,true))
  }else if(tier==='gate'&&len>10.771){
    holes.push(...paired([len*.5],13.018,1.042,true))
    for(const d of [-1,1])for(const k of [3.601,6.649]){
      holes.push({x:len*.5+d*k,y:13.854,w:2.074,h:1.792})
    }
  }else if(tier==='top'&&(!n&&!w)){
    if(len>3.261)holes.push({x:len*.5,w:1.464,y:17.877,h:1.814})
  }else if(n&&near(b,north)&&len>12){
    holes.push(...paired([2.878,8.974,15.07,21.166],lowRoof,1.35,true))
  }else if(len>3.19){
    const count=Math.floor(len/mod+.058)
    const spacing=len/count
    for(let j=0;j<count;j++){
      const x=spacing*(j+.5)
      if(mid&&w&&a>26&&a<29&&d<55&&j===0)continue
      const screen=(j+Math.floor(Math.abs(a)))%7===5
      const pair=len>12.09&&j%4===2&&!screen
      if(pair){
        holes.push(...paired([x],base,1.135))
      }else{
        holes.push({x,w:screen?1.028:1.536,y:base+.836,h:height,screen})
      }
    }
  }
  panels(t,len,base,top,pale,holes,detail,joints,[top-1.327,top-1.063])
  lintel(t,len,base,top,pale,detail,tier)
  if(detail&&tier==='gate'){
    for(const x of [len*.5-1.866,len*.5+1.866])light(t,x,15.428)
  }
}

export function seminarRoom(s:Section,len:number,i:number,detail:boolean){
  const portal=i===0||i===4
  const holes:WindowSlot[]=portal?[door(len/2,floor,2.331)]:[]
  if(!portal&&(i===3||i===7))holes.push({x:len*.5,y:10.974,w:3.216,h:.629,wide:true})
  panels(s,len,floor-.837,lowRoof,sand,holes,detail,[len*.5],[11.689])
  if(!detail||!portal)return
  s.box(len/2,11.765,.412,3.141,.216,.997,soffit,SANDED)
  s.box(len/2,11.663,.515,1.296,.041,.112,'#fff0ce',LIGHT)
  s.face(len/2-1.601,len/2-1.321,9.933,10.19,.018,'#41403a',GLASS)
}
