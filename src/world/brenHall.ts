import { Section } from './construction'
import { type Batch, GLASS, BRICK, FORMED, SOLDIERS, ALUMINUM, MASONRY, CONCRETE, LIGHT, LOUVER } from './mesh'
import { Inscriptions, pier } from './craft'
import { brenGrid,brenOutline } from './surveySites'
import { brenRoof } from './brenRoof'
import { switchback } from './metalwork'

const sandstone='#c99c7f',band='#c69877',coping='#e4dac6',brick='#a96f59',burnt='#846864'
const silver='#92979a',frame='#444e55',glass='#678393',shadow='#5d5345'
const levels=[11.521,15.776,19.987,24.169,28.332,32.418]

// Openings are measured from the first corner of each elevation. The
// projecting corner stair reads as a void from both sides of the pier.
function bays(i:number,len:number) {
  if(i===0)return [3.118,9.298,15.425]
  if(i===1)return [13.561,19.686,25.818]
  if(i===3)return []
  if(i===8)return [3.238,9.267,15.296,21.325]
  const n=Math.round(len/6.102)
  return Array.from({length:n},(_,j)=>(j+.5)*len/n)
}
function banding(s:Section,left:number,right:number,y:number,top:number,c:string,m:number){
  s.block(left,right,y,top,-.274,.009,c,m)
}
function sill(s:Section,a:number,b:number,y:number){
  s.box((a+b)/2,y-.049,-.028,b-a+.097,.11,.237,'#e2daca')
  s.box((a+b)/2,y-.098,.052,b-a+.118,.055,.087,'#b7b4a6',ALUMINUM)
}
function pane(s:Section,a:number,b:number,y:number,h:number,detail:boolean){
  if(!detail){s.face(a,b,y,h,-.073,glass,GLASS,2);return}
  s.ribbon(a,b,y,h,-.15,2,glass,'#646f73',.077,h-.477)
  sill(s,a,b,y)
}

function elevation(s:Section,i:number,len:number,detail:boolean){
  const stair=i===0||i===1, slot=i===0?[len-3.566,len-1.078]:[1.041,3.534]
  const windows=bays(i,len)
  const north=i===1
  const pierHeight=15.72
  const opening=(a:number,b:number,y:number,h:number,flight=false)=>{
    // The opaque inter-floor spandrels sit behind the wall face, on
    // the same grid as the thin pressure plates of the glass.
    const pair=y===levels[3]&&!flight
    const high=flight?y+3.647:y+3.587
    if(!pair)banding(s,a,b,y-.032,y+.93, y<19?brick:sandstone,y<19?BRICK:FORMED)
    else{
      s.block(a,b,y-.633,y+.941,-.225,-.118,'#646f75',ALUMINUM)
      if(detail)s.box((a+b)*.5,y+.144,-.089,.056,1.572,.067,frame)
    }
    if(!flight)pane(s,a,b,y+.93,high,detail)
    else if(detail)sill(s,a,b,y+.93)
    if(flight||y!==levels[2])banding(s,a,b,high,h,y<19?brick:sandstone,y<19?BRICK:FORMED)
    if(!flight&&y===levels[1]){
      s.block(a,b,pierHeight-.097,y+.904,-.084,.019,'#626b73',ALUMINUM)
      if(detail)s.box((a+b)*.5,y+.396,.033,.041,.983,.041,frame)
    }
  }
  for(let j=1;j<5;j++){
    const y=levels[j],h=levels[j+1]
    const field=(a:number,b:number)=>{
      if(b-a<.001)return
      banding(s,a,b,y-.009,h,j===1?brick:sandstone,j===1?BRICK:FORMED)
      if(detail&&j===1){
        for(const [yy,t] of [[15.798,.218],[17.478,.137]])s.block(a,b,yy,yy+t,.01,.029,burnt,SOLDIERS)
      }
    }
    let previous=0
    const apertures=windows.map(x=>[x-1.602,x+1.602,0])
    if(stair&&j<4)apertures.push([...slot,1])
    for(const [a,b,k] of apertures.sort((a,b)=>a[0]-b[0])){
      field(previous,a)
      opening(a,b,y,h,!!k)
      previous=b
    }
    field(previous,len)
    if(j===1||j===3||j===4||j===2&&windows.length===0){
      s.block(-.044,len+.044,h-.323,h+.078,-.085,.095,band,FORMED)
      if(detail)s.box(len*.5,h-.344,.069,len+.16,.053,.102,'#875f49')
    }else if(j===2){
      let a=0
      for(const b of [...windows.map(u=>u-1.602),len]){
        if(b>a)s.block(a,b,h-.323,h+.078,-.064,.092,band,FORMED)
        a=b+3.204
      }
    }
  }
  if(north){
    s.block(0,len,32.418,33.311,-.07,.019,sandstone,FORMED)
    s.block(-.028,len+.028,33.311,33.437,-.441,.147,coping)
  }
  if(i===0||i===2){
    const a=i===0?len-11.793:0,b=i===0?len:11.793
    s.block(a,b,32.418,33.311,-.07,.019,sandstone,FORMED)
    s.block(a-.022,b+.022,33.311,33.437,-.441,.147,coping)
  }
  if(i===0)return
  if(i===1){
    masonry(s,0,slot[0],12.448)
    masonry(s,slot[1],17.51,12.448)
    masonry(s,22.224,23.871,12.448)
    masonry(s,28.198,len,12.448)
    for(const [lo,hi] of [[slot[0],slot[1]],[17.51,22.224],[23.871,28.198]])awning(s,lo,hi,detail)
    for(const [a,b] of [[17.51,22.224],[23.871,28.198]]){
      s.block(a,b,9.173,15.742,-1.074,-.975,shadow)
      pane(s,a+.096,b-.096,11.593,15.073,detail)
      s.block(a,b,15.052,15.778,-.874,0,brick,BRICK)
      s.block(a,b,9.422,11.733,-.531,-.039,'#998272',MASONRY)
    }
    return
  }
  if(i===8){
    let start=0
    for(const [a,b] of [[1.785,4.738],[7.73,10.82],[13.71,16.852],[19.59,22.961],[24.471,26.518]]){
      masonry(s,start,a,12.363)
      s.block(a,b,9.901,15.839,-1.43,-1.408,'#a66e48',FORMED)
      s.block(a,b,15.496,15.812,-1.442,.01,brick,BRICK)
      s.block(a-.157,a+.016,9.63,15.644,-1.41,-.12,brick,BRICK)
      s.block(b-.017,b+.172,9.63,15.644,-1.41,-.12,brick,BRICK)
      if(a<21)pane(s.turn(0,-1.203),a+.041,b-.041,11.519,14.909,detail)
      awning(s,a,b,detail)
      start=b
    }
    masonry(s,start,len,12.363)
    return
  }
  const low=i===2?12.447:13.978
  masonry(s,0,len,low)
  if(detail){
    for(const u of windows){
      if(i===5&&u<11){
        s.block(u-1.559,u+1.559,12.307,15.287,.016,.052,'#595f60',LOUVER)
      }else{
        s.turn(0,.167).ribbon(u-1.572,u+1.572,low+.068,15.356,-.143,2,glass,frame,.074,15.009)
        sill(s,u-1.593,u+1.593,low+.068)
      }
    }
  }
}

function masonry(s:Section,a:number,b:number,h:number){
  s.block(a,b,h,15.805,-.479,.011,brick,BRICK)
  s.block(a-.065,b+.065,9.117,h-.052,-.512,.095,'#a08b78',MASONRY)
  s.block(a-.119,b+.119,h-.075,h+.092,-.543,.134,coping)
}

function awning(s:Section,left:number,right:number,detail:boolean){
  const y=15.521,start=left-.207,end=right+.207
  const d=1.427,w=end-start,m=(end+start)/2
  if(!detail){s.box(m,y,d/2,w,.096,d,frame);return}
  s.box(m,y,d/2,w,.036,d,'#9ca9b0',ALUMINUM)
  for(const v of [0,.5,.986,d]){
    s.box(m,y-.061,v,w,.128,.079,frame,ALUMINUM)
    if(v===d)s.box(m,y+.038,v,w+.019,.037,.113,silver,ALUMINUM)
  }
  const n=Math.ceil(w/.579)
  for(let j=0;j<=n;j++){
    const x=start+w*j/n
    s.box(x,y-.065,.724,.079,.15,d+.041,frame)
  }
}

function arcade(s:Section,text:Inscriptions){
  const side=s.turn(5.871,-4.748,-Math.PI/2)
  // Return behind a line of masonry piers along the main entrance.
  side.block(0,20.224,9.247,15.826,-3.831,-3.119,'#bc895e',FORMED)
  side.block(0,20.822,15.316,15.81,-3.171,.008,'#91715b')
  for(const y of [12.461,13.592,14.864]){
    side.box(10.11,y,-3.106,20.201,.027,.039,'#dfc7ae')
  }
  for(const [a,b,door] of [[.724,1.913,1],[2.348,5.193,0],[8.452,9.661,1],[12.02,15.01,0],[17.517,18.603,1]]){
    if(door){
      side.block(a,b,10.777,13.785,-3.116,-3.026,'#bbb3a4')
      side.box(a+.984,12.348,-3.003,.066,.247,.121,frame)
      side.box((a+b)/2,13.201,-3.009,.361,.175,.024,'#494445')
    }else{
      side.ribbon(a,b,11.73,14.788,-3.069,2,glass,frame,.069,14.289)
    }
  }
  let start=0
  for(const [x,w] of [[.841,1.654],[6.222,1.513],[12.255,1.513],[18.321,1.518],[19.63,1.182],[23.774,1.08]]){
    if(x-w/2-start>.744)awning(side,start,x-w/2,true)
    start=x+w/2
    side.block(x-w/2,x+w/2,12.402,15.808,-1.151,.006,brick,BRICK)
    pier(side.g,side.at,x,[[9.72,w+.217,-1.232,.096],[12.342,w+.217,-1.232,.096],
      [12.351,w+.297,-1.264,.137],[12.42,w+.293,-1.26,.134],[12.557,w+.09,-1.202,.055]],coping)
    side.block(x-w/2-.117,x+w/2+.117,9.61,12.334,-1.243,.112,'#a28b75',MASONRY)
    for(const t of [12.807,15.213])side.box(x,t,.026,w,.119,.039,burnt,SOLDIERS)
    if(x<19.6)side.box(x+2.347,15.26,-1.863,1.19,.113,.305,'#e1ddcd',LIGHT)
  }
  side.block(.241,1.444,12.89,13.548,.029,.117,'#5b4535')
  text.put(side.at(.842,13.217,.129),side.grid.angle,'DONALD BREN HALL',1.036,.081,'#dac08f')
  text.put(s.at(-1.658,18.442,-29.118),s.grid.angle+Math.PI,'DONALD  BREN  HALL',5.318,.464,'#402e26')
  text.put(s.at(12.926,21.621,.394),s.grid.angle+Math.PI,'DONALD  BREN  HALL',3.586,.342,'#483127')
}

// Both outside walls of the stair enclosure use a clear second skin.
// Inside, the flight, railings and landings catch real shadows.
function lantern(s:Section,film:Section,text:Inscriptions){
  const a=5.871,b=10.858,c=-4.748,d=.426,high=36.32
  s.block(a-.228,a-.007,11.378,high,c-.014,d+.154,'#ac7956',FORMED)
  s.block(a-.122,b,11.378,high,d-.017,d+.242,'#bd926c',FORMED)
  s.block(a-.066,b,10.122,11.532,c,d+.138,'#b0aca2',CONCRETE)
  s.box((a+b)*.5,11.549,c+.426,2.556,.031,.724,'#5b5b51')
  s.box((a+b)*.5,11.534,c-.139,b-a+.297,.054,.402,'#e4d8c3')
  for(const u of [a-.007,b-.014])s.box(u,23.821,d-.029,.159,24.841,.136,frame)
  for(const v of [c+.206,d-.217])s.box(a-.011,23.853,v,.156,24.998,.174,frame)
  switchback(s.turn((a+b)*.5,(c+d)*.5,Math.PI/2),4.878,4.819,[...levels,35.974])
  for(const y of levels){
    s.box(a+1.047,y+2.048,.387,1.591,2.068,.082,'#737469')
    s.box(a+1.057,y+2.872,.298,1.087,.071,.129,'#fff1d4',LIGHT)
    s.box(b-.121,y+1.54,c+.117,.093,4.151,.095,'#e6e4dd',LIGHT)
  }
  for(const [x,z,angle,w,front] of [[b,c,Math.PI,b-a,1],[b,d,-Math.PI/2,d-c,0]]){
    const wall=s.turn(x,z,angle),skin=film.turn(x,z,angle)
    skin.face(0,w,11.538,high,0,'#698091',GLASS,5,19)
    const joins=front?[0,.327,1.379,2.578,3.729,w]:[0,1.488,2.949,4.42,4.897,w]
    for(const u of joins)wall.box(u,23.926,-.015,.082,24.822,.15,frame,ALUMINUM)
    for(const y of [...levels,high]){
      wall.box(w*.5,y,.02,w,.099,.126,frame)
      if(y>32.419)continue
      for(const extra of [1.074,2.209,3.281]){
        const from=front&&y<12&&extra<2.2?3.729:0
        const t=front&&y<12&&extra<2.2?1.379:0
        wall.box((from+w)/2,y+extra,.009,w-from,.069,.112,frame)
        if(t)wall.box(t/2,y+extra,.009,t,.069,.112,frame)
      }
    }
    if(!front)continue
    wall.box(2.552,13.751,.034,2.386,.137,.15,frame)
    for(const u of [1.459,2.514,2.614,3.662]){
      wall.box(u,12.611,.084,.092,2.173,.142,'#606869',ALUMINUM)
    }
    for(const u of [2.413,2.738]){
      for(const y of [12.363,12.831]) wall.box(u,y,.194,.042,.039,.145,silver)
      wall.box(u,12.597,.265,.046,.552,.041,silver)
    }
    wall.box(2.54,14.162,-.059,2.269,.668,.074,'#12232d')
    text.put(wall.at(1.846,14.173,.071),wall.grid.angle,'UCI',.511,.291,'#fffdf3')
    text.put(wall.at(2.881,14.225,.072),wall.grid.angle,'Donald Bren School of',1.291,.112,'#fffdf3')
    text.put(wall.at(2.881,14.112,.072),wall.grid.angle,'Information & Computer Sciences',1.418,.108,'#fffdf3')
  }
  s.box((a+b)*.5,36.466,(c+d)*.5,b-a+.377,.16,d-c+.391,coping)
}

export function brenHall(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,brenGrid)
  for(let i=0;i<9;i++){
    const [x,z]=brenOutline[i],[a,b]=brenOutline[i+1]
    const side=s.turn(x,z,Math.atan2(b-z,a-x))
    elevation(side,i,Math.hypot(a-x,b-z),!!text)
  }
  brenRoof(s,!!text)
  s.block(1.017,1.29,9.71,32.481,-29.061,-24.256,'#8a684e',FORMED)
  s.block(1.118,5.838,10.723,32.411,-24.529,-24.232,'#937052',FORMED)
  if(text&&film){
    s.block(1.206,5.86,10.322,10.803,-29.075,-24.379,'#aea494',CONCRETE)
    const start=s.turn(3.554,-26.772,-Math.PI*.5)
    switchback(start,4.478,4.094,[10.806,...levels.slice(1)],true)
    for(const y of [13.278,17.881,22.081,26.251]){
      s.box(3.485,y+.502,-28.931,2.911,1.018,.034,'#667074',LOUVER)
      for(const h of [0,1.025])s.box(3.487,y+h,-28.949,3.014,.076,.07,silver,ALUMINUM)
      for(const x of [2.087,3.498,4.962])s.box(x,y+.51,-28.989,.071,1.103,.049,silver,ALUMINUM)
    }
    arcade(s,text)
    lantern(s,new Section(film,brenGrid),text)
  }else{
    s.block(5.871,10.858,9.473,32.379,-4.748,.426,glass,GLASS,5,16)
    s.block(4.168,5.49,10.461,15.791,-29.039,-4.719,shadow)
  }
}

