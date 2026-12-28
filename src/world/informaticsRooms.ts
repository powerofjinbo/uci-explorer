import {ALUMINUM,GLASS,LIGHT,SANDED,SMOKED_GLASS} from './mesh'
import type {Section} from './construction'
import {pier,type Inscriptions} from './craft'
import {plinth} from './engineeringSite'
import {classrooms,corner,palette,shell} from './informaticsPlan'

const {bay,front,inside,header}=classrooms
const {sand,shadow,metal,bronze}=palette
const wall='#cdb496',panel='#bbaa94',frame='#554d41'
const outer=2*bay
const pane=front-.014,sill=plinth+.742,transom=plinth+2.096
const gap=bay/2-.29,door=gap-1.191

// Cast stems widen gradually at sill level and roll into the spandrel.
// There are transverse cantilevers between the waffle soffit panels.
export function stem(s:Section,x:number,v:number,edge:number,detail:boolean){
  const top=header
  const row:[number,number,number,number][]=[
    [plinth-.015,.684,v-.385,v+.285],
    [top-.422,1.003,v-.385,v+.29],
  ]
  const stops=detail?6:2
  for(let i=1;i<=stops;i++){
    const a=i*Math.PI/(2*stops)
    row.push([top-.422+.422*Math.sin(a),1.003+.722*(1-Math.cos(a)),v-.385,v+.29])
  }
  pier(s.g,s.at,x,row,wall)
  if(!detail)return
  pier(s.g,s.at,x,[
    [top-.279,.298,v+.271,v+.295],[top-.148,.307,v+.271,v+.327],
    [top-.044,.315,v+.271,v+.418],[top+.009,.321,v+.271,v+.566],
    [shell.soffit-.154,.36,v+.271,edge-.206],[shell.soffit+.009,.36,v+.271,edge-.206],
  ],wall)
  s.box(x,plinth+.072,v+.286,.707,.144,.014,'#96806a',SANDED)
}

export function coffers(s:Section,w:number,back:number,end:number,count:number,rows:number){
  const y=shell.soffit,step=(end-back)/rows
  // The end caps project below the perimeter beam. The upper face
  // disappears into the slab, including the ribs over the passage.
  function rib(t:Section,a:number,b:number,z:number,depth:number,tint:string){
    const low=y-depth,d=z+.043,v=z-.043,p=t.at
    t.face(a,b,low,y,d,tint,SANDED)
    t.g.quad(p(a,low,v),p(a,y,v),p(b,y,v),p(b,low,v),tint,SANDED)
    t.g.quad(p(a,low,v),p(b,low,v),p(b,low,d),p(a,low,d),tint,SANDED)
    t.g.quad(p(a,low,v),p(a,low,d),p(a,y,d),p(a,y,v),tint,SANDED)
    t.g.quad(p(b,low,v),p(b,y,v),p(b,y,d),p(b,low,d),tint,SANDED)
  }
  s.block(-w,w,y-.149,y+.012,end-.218,end,palette.soffit,SANDED)
  for(let i=1;i<rows;i++)rib(s,-w,w,back+i*step,.167,'#d4bea3')
  const t=s.turn(0,0,Math.PI/2)
  for(let i=0;i<=count;i++){
    const at=i===0?.043-w:i===count?w-.043:w*(2*i/count-1)
    rib(t,back,end-.218,at,.165,'#d1b99c')
  }
}

// Reflected trees are visible across the panes. Behind the pane a short
// dim reveal and the light-coloured lowered shades prevent sky leaks.
function glazing(s:Section,film:Section|undefined,a:number,b:number,y:number,t:number,v:number){
  if(film)film.face(a,b,y,t,v,'#878a7c',SMOKED_GLASS)
  else s.face(a,b,y,t,v,'#394444',GLASS)
}

function window(s:Section,film:Section|undefined,text:Inscriptions,id:string){
  const y=plinth,n=5,width=(door+gap)/n
  s.block(-gap,gap,y,header+.01,front-.621,front-.597,'#413e36')
  for(const k of [-1,1])
    s.box(k*(gap-.036),.5*(header+y),front-.298,.074,header-y,.563,shadow,SANDED)
  s.box(0,header-.022,front-.293,2*gap,.054,.598,metal,ALUMINUM)
  for(let i=0;i<n;i++){
    const u=-gap+i*width,b=u+width
    glazing(s,film,u,b,sill,header,pane)
    s.face(u,b,y,sill+.008,front-.018,panel,ALUMINUM)
    s.face(u+.066,b-.066,y+.104,sill-.068,front-.014,'#b3a48e',ALUMINUM)
    s.face(u+.066,b-.066,sill-.066,sill-.053,front-.013,'#857b6c')
    s.box(u,.5*(header+y),front+.011,.059,header-y,.103,metal,ALUMINUM)
    s.face(b-.035,b-.011,sill,header,front+.045,frame,ALUMINUM)
    // A shallow track and a hanging blind at the very back of the reveal.
    const drop=[.21,.263,.142,.354,.286][i]
    s.face(u+.03,b-.03,header-drop,header,front-.511,'#9c957e')
  }
  s.box((door-gap)/2,sill,front+.014,gap+door,.069,.096,metal,ALUMINUM)
  s.box((door-gap)/2,y+.031,front+.007,gap+door,.062,.084,metal,ALUMINUM)
  // One outward opening door with a numbered overlight per classroom.
  const cx=(door+gap)/2,d=gap-door
  glazing(s,film,door,gap,y+.255,transom,pane-.008)
  glazing(s,film,door,gap,transom,header,pane-.003)
  for(const a of [door,gap]){
    s.box(a,.5*(y+header),front+.019,.089,header-y,.125,frame,ALUMINUM)
    const q=a===door?a+.072:a-.072
    s.box(q,(y+transom)/2,front+.016,.088,transom-y,.089,bronze,ALUMINUM)
  }
  s.box(cx,transom,front+.03,d,.086,.115,metal,ALUMINUM)
  s.box(cx,y+.135,front+.016,d-.051,.27,.107,'#5a564d',ALUMINUM)
  s.box(cx,y+.134,front+.073,d-.149,.188,.011,'#9b9489',ALUMINUM)
  s.box(cx,transom-.071,front+.026,d-.16,.075,.091,bronze,ALUMINUM)
  const pull=door+.139
  s.box(pull,y+1.031,front+.087,.075,.342,.046,'#302f2c',ALUMINUM)
  s.pipe([pull,y+.866,front+.159],[pull,y+1.219,front+.159],.018,'#867e6b',7)
  for(const h of [.882,1.202])
    s.pipe([pull,y+h,front+.08],[pull,y+h,front+.159],.018,metal)
  s.box(cx,y+1.036,front-.035,.881,.067,.091,metal,ALUMINUM)
  text.put(s.at(cx,transom+.128,pane+.024),s.grid.angle,id,.23,.144,'#f2efe2')
  s.box(door-.228,y+1.361,front+.013,.146,.209,.042,'#40505a',ALUMINUM)
  for(const h of [1.379,1.407])s.face(door-.274,door-.182,y+h,y+h+.011,front+.036,'#e7e7db')
  s.box(door-.432,y+1.424,front+.005,.17,.093,.029,'#383835',ALUMINUM)
  s.face(door-.50,door-.365,y+1.422,y+1.436,front+.021,'#abaea9')
  s.box(0,shell.soffit-.191,16.173,.276,.062,.288,'#756550')
  s.box(0,shell.soffit-.232,16.173,.224,.026,.233,'#e8deca',LIGHT)
}

function parkSeating(s:Section){
  const steel='#484843',timber='#797766'
  const y=plinth
  const t=s.turn(-4.92,front+.673)
  for(const k of [-1,1]){
    const a=k*.797
    for(const z of [-.172,.192])
      t.pipe([a,y,z*1.08],[a,y+.459,z],.027,steel)
    t.pipe([a,y+.461,-.186],[a,y+.891,-.26],.028,steel)
    t.pipe([a,y+.64,-.198],[a,y+.64,.179],.023,steel)
    t.pipe([a,y+.64,.179],[a,y+.426,.191],.023,steel)
  }
  for(let i=0;i<4;i++){
    t.box(0,y+.466,-.148+i*.112,1.681,.04,.095,timber,ALUMINUM)
    t.box(0,y+.566+i*.092,-.209-i*.015,1.667,.074,.04,timber,ALUMINUM)
  }
  // Two square tables sit under the overhang, inside the separate row of
  // round terrace tables. Their position leaves the numbered doors clear.
  for(const [x,z,angle] of [[-12.79,16.39,-.064],[5.42,16.397,.168]]){
    const set=s.turn(x,z,angle)
    set.box(0,y+.742,0,1.213,.065,1.207,'#56564b',ALUMINUM)
    for(const a of [-.476,.476])for(const b of [-.476,.476])
      set.box(a,y+.363,b,.056,.726,.056,steel,ALUMINUM)
    for(let j=0;j<4;j++){
      const phi=j*Math.PI/2
      const chair=set.turn(-Math.sin(phi)*.931,Math.cos(phi)*.932,phi+(j%2?.138:-.043))
      chair.box(0,y+.44,0,.482,.043,.454,steel,ALUMINUM)
      for(const k of [-1,1]){
        chair.box(k*.207,y+.213,-.179,.031,.421,.034,steel,ALUMINUM)
        chair.box(k*.207,y+.441,.208,.031,.879,.038,steel,ALUMINUM)
        chair.box(k*.206,y+.634,.046,.041,.034,.339,steel,ALUMINUM)
        chair.box(k*.206,y+.533,-.121,.031,.206,.034,steel,ALUMINUM)
      }
      for(let h=0;h<3;h++)
        chair.box(0,y+.634+h*.092,.208,.442,.065,.032,'#595951',ALUMINUM)
    }
  }
}

// A lower floor is visible beneath the promenade only on the park side.
function lower(s:Section,detail:boolean){
  const tint='#c6b399',head=6.309
  if(!detail){
    s.face(-outer,outer,4.905,head,front+.007,'#384344',GLASS,30)
    return
  }
  for(const [a,b] of [[-17.96,-13.091],[-8.852,-.337],[.337,8.852],[9.436,17.953]]){
    s.ribbon(a,b,5.141,head,front+.018,Math.round((b-a)/1.36),'#30383b',frame,.063)
    s.box((a+b)/2,5.116,front+.06,b-a+.103,.083,.156,tint,SANDED)
  }
  s.ribbon(-12.683,-10.224,3.417,head,front+.022,2,'#343b3d',frame,.083,5.11)
  s.box(-11.456,4.121,front+.095,.052,.411,.065,'#aea697')
  for(let j=-2;j<=2;j++)s.box(j*bay,4.39,front+.064,.299,4.623,.163,tint,SANDED)
}

// The passage-side wall stops short of the arcade entrances. Nothing in
// this section crosses the open east-west route through the light well.
function courtWindows(s:Section,detail:boolean){
  const t=s.turn(0,0,Math.PI)
  if(!detail){
    t.face(-11.91,11.91,plinth+.663,9.906,-inside+.041,'#3d4949',GLASS,18)
    return
  }
  for(let j=-2;j<=2;j++){
    const a=4.75*j
    t.ribbon(a-2.259,a+2.259,plinth+.658,9.921,-inside+.042,3,'#3e4746',metal,.061,9.451)
    t.box(a,plinth+.648,-inside+.075,4.586,.108,.169,palette.sand,SANDED)
    t.box(a+2.375,8.938,-inside+.103,.213,3.405,.219,sand,SANDED)
  }
  t.block(-12.193,12.193,9.941,shell.soffit,-inside-.024,-inside+.197,wall,SANDED)
  for(const k of [-1,1])t.box(k*9.501,8.931,-inside+.271,.53,3.418,.563,wall,SANDED)
}

export function informaticsRooms(s:Section,park:boolean,text?:Inscriptions,film?:Section){
  const detail=!!text
  s.block(-outer,outer,2.211,plinth-.024,inside,front,wall,SANDED)
  s.block(-outer,outer,plinth-.024,shell.soffit,inside,front-.638,wall,SANDED)
  s.block(-outer-.215,outer+.215,header,shell.soffit,front-.715,front+.29,wall,SANDED)
  if(park)lower(s,detail)
  for(let j=-2;j<=2;j++)stem(s,j*bay,front,corner.v,detail)
  const ids=park?classrooms.park:classrooms.ring
  for(let j=0;j<4;j++){
    const x=(j-1.5)*bay
    if(text)window(s.turn(x),film?.turn(x),text,ids[j])
    else s.face(x-gap,x+gap,plinth+.212,header,front,'#45504f',GLASS,7)
  }
  if(text){
    coffers(s,corner.u,front+.283,corner.v,40,4)
    if(park)parkSeating(s)
  }
  courtWindows(s,detail)
}
