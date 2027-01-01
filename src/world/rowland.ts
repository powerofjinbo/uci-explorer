import {Section} from './construction'
import {pier,type Inscriptions} from './craft'
import {ALUMINUM,GLASS,LIGHT,LOUVER,PRECAST,SANDED,type Batch} from './mesh'
import {rowlandGrid} from './surveySites'
import {arcade,columns,cx,cz,end,glassPosts,glassU,glassV,innerWing,inside,kneeU,kneeV,
  innerPier,lobbyV,piers,room190,side,soffit,storey} from './rowlandPlan'
import {rowlandPrecast} from './rowlandPrecast'
import {rowlandRoof} from './rowlandRoof'
import {rowlandCourt} from './rowlandCourt'

const stucco='#d6bf98',rim='#decaab',steel='#c3c5c0',maroon='#633339'
const panel='#968570',joint='#a48e74',glass='#577777'

// Each frame on the glazed additions contains six lights, with four on
// the return. The first row runs to the sill. Above it the dark spandrels
// are almost as high as the vertical blinds on the occupied floors.
function glassFrame(t:Section,w:number,n:number,detail:boolean){
  const a=-w*.5,b=w*.5
  const levels=[19.32,22.122,24.294,26.251,28.423,30.38,32.552,34.509,35.411]
  for(let k=1;k<levels.length;k++){
    const opaque=k%2===0
    t.face(a,b,levels[k-1],levels[k],.034,opaque?'#35434c':glass,opaque?ALUMINUM:GLASS,n)
  }
  t.block(a-.025,b+.025,19.175,19.321,-.036,.18,'#847969',ALUMINUM)
  if(!detail){
    for(let i=1;i<n;i++){
      const x=a+i*w/n
      t.face(x-.036,x+.036,19.32,35.411,.107,steel,ALUMINUM)
    }
    for(const y of levels.slice(1,-1))t.face(a,b,y-.026,y+.026,.084,steel,ALUMINUM)
    return
  }
  // The pressure plates sit on the glass. Their rear faces and ends
  // are hidden by the panels and the perimeter framing.
  const p=t.at
  for(const y of levels){
    t.face(a,b,y-.027,y+.027,.135,steel,ALUMINUM)
    t.lid(a,b,.034,.135,y+.027,steel,ALUMINUM)
    t.g.quad(p(a,y-.027,.135),p(a,y-.027,.034),p(b,y-.027,.034),p(b,y-.027,.135),steel,ALUMINUM)
  }
  for(let j=0;j<=n;j++){
    const x=a+j*w/n
    if(j===0||j===n)t.box(x,27.363,.076,.097,16.162,.138,steel,ALUMINUM)
    else{
      t.face(x-.031,x+.031,19.282,35.444,.145,steel,ALUMINUM)
      for(const sign of [-1,1]){
        const xx=x+sign*.031
        const v=sign>0?.145:.034,u=sign>0?.034:.145
        t.g.quad(p(xx,19.282,v),p(xx,19.282,u),p(xx,35.444,u),p(xx,35.444,v),steel,ALUMINUM)
      }
    }
  }
}

function addition(s:Section,k:number,detail:boolean){
  const t=s.turn(cx,cz,k>0?0:Math.PI)
  t.block(.236-kneeU,kneeU-.236,soffit,35.766,side-.185,kneeV-.239,stucco,SANDED)
  t.block(-glassU,glassU,soffit,35.751,kneeV-.376,glassV,rim,SANDED)
  for(let i=-2;i<=2;i++){
    const q=t.turn(i*8.14,glassV)
    glassFrame(q,7.427,6,detail)
    if(i<2)q.box(4.07,27.329,.067,.689,16.462,.181,stucco,SANDED)
  }
  for(const sign of [-1,1]){
    const q=t.turn(sign*glassU,27.577,-sign*Math.PI*.5)
    glassFrame(q,5.634,4,detail)
    // The narrow shoulders step back twice. Both exposed concrete
    // surfaces sit behind the corner pilaster and the deep head band.
    const face=t.turn(sign*(kneeU+glassU)/2,kneeV-.24)
    const sideFace=t.turn(sign*(kneeU-.236),(side+kneeV)/2,-sign*Math.PI*.5)
    for(const [wall,w] of [[face,kneeU-glassU],[sideFace,kneeV-side]] as const){
      wall.box(0,35.42,.114,w,1.095,.268,stucco,SANDED)
      wall.box(0,18.687,.118,w,1.279,.272,stucco,SANDED)
      if(detail){
        wall.box(0,34.869,.117,w,.093,.223,rim,SANDED)
        wall.box(0,19.326,.137,w,.063,.315,rim,SANDED)
      }
    }
    const post=t.turn(sign*(kneeU-.366),kneeV-.362)
    post.box(0,26.887,0,.756,17.768,.731,rim,SANDED)
    // Paired form joints wrap both faces of the corner pillar.
    if(detail){
      const turn=post.turn(0,0,-sign*Math.PI/2)
      for(let i=0;i<3;i++)for(const h of [21.91,23.406]){
        const y=h+i*storey
        face.face((glassU-kneeU)/2,(kneeU-glassU)/2,y,y+.027,.012,joint)
        sideFace.face((side-kneeV)/2,(kneeV-side)/2,y,y+.027,.013,joint)
        post.face(-.378,.378,y,y+.027,.373,joint)
        turn.face(-.365,.365,y,y+.027,.386,joint)
      }
    }
  }
}

// Burgundy frames and short kick plates are visible from both ends
// of the undercroft. The paired handles apply only to the operable doors.
function doors(s:Section,w:number,n:number,detail:boolean){
  const d=w/n,a=-w*.5
  s.face(a,-a,arcade,soffit,.034,'#354d55',GLASS,n)
  if(!detail)return
  for(let i=0;i<=n;i++){
    const x=a+d*i
    s.box(x,16.331,.072,.089,3.421,.124,maroon,ALUMINUM)
    if(i===n/2-1||i===n/2){
      const handle=x+(i===n/2?.145:d-.145)
      s.box(handle,15.706,.2,.041,.493,.043,'#b4b1ab',ALUMINUM)
      s.box(x+d*.5,14.756,.086,d-.054,.173,.046,'#938883',ALUMINUM)
    }
  }
  for(const y of [14.688,16.965,17.98])s.box(0,y,.079,w,.092,.148,maroon,ALUMINUM)
}

function endPorches(s:Section,detail:boolean){
  const [l,r,n,z]=inside
  // A continuous narrow gallery wraps the two corner vestibules at
  // each end. Keep the walls behind the shafts and leave the soffit open.
  s.block(l,r,7.5,soffit+.056,n,z,panel,PRECAST)
  for(const sign of [-1,1]){
    const q=s.turn(sign>0?r:l,cz,-sign*Math.PI*.5)
    // Three opaque bays between the two vestibules, each split into
    // formed panels. Cap the joint returns under the continuous head.
    q.face(-11.981,11.981,arcade,soffit,.026,'#817568',SANDED)
    if(detail){
      for(let j=-7;j<=7;j++){
        const a=j*1.585
        q.block(a-.782,a+.782,14.811,17.861,.021,.071,'#9b8871',SANDED)
      }
      q.box(0,14.723,.084,23.879,.146,.137,'#796954',SANDED)
      q.box(0,17.95,.089,23.914,.154,.157,'#a5937b',SANDED)
    }
    q.face(-12,12,11.218,13.86,.022,'#4e5758',LOUVER)
    for(const k of [-1,1]){
      const u=sign>0?r:l
      const lobby=s.turn(u,cz+k*14.654,-sign*Math.PI*.5)
      doors(lobby,4.145,4,detail)
      for(const j of [-1,1]){
        lobby.box(j*2.288,16.339,.094,.435,3.422,.232,panel,PRECAST)
      }
      const back=s.turn(u-sign*3.459,k>0?z:n,k>0?0:Math.PI)
      doors(back,6.858,6,detail)
      if(detail){
        const lamp=s.turn(cx+sign*(end-2.02),cz+k*17.803)
        lamp.post(0,17.87,0,.204,.19,'#39352e',8)
        lamp.post(0,17.849,0,.146,.029,'#ffedd0',8,.163,LIGHT)
      }
    }
    for(const v of columns.slice(1,-1))if(detail)
      s.box(cx+sign*(end-1.269),17.942,v,.172,.118,1.518,'#eee5cc',LIGHT)
  }
  for(const [x,v] of piers){
    if(detail)pier(s.g,s.at,x,[
      [arcade-.093,.575,v-.301,v+.301],
      [17.686,.575,v-.301,v+.301],
      [17.873,.664,v-.346,v+.346],
      [18.029,.949,v-.492,v+.492],
      [18.263,1.195,v-.591,v+.591],
      [18.721,.698,v-.364,v+.364]
    ],'#e1d1ba')
    else s.box(x,16.43,v,.584,3.722,.603,'#d6c9af')
  }
}

function wingBase(s:Section,text?:Inscriptions){
  const detail=!!text
  const a=cx-glassU,b=cx+glassU
  // On the service face the ground drops almost five metres. The
  // classrooms on this side sit above a louvred service floor.
  s.block(cx-kneeU,b,7.86,18.083,cz-kneeV,inside[2],stucco,SANDED)
  doors(s.turn(b,-58.978,-Math.PI/2),3.136,2,detail)
  s.block(-13.054,-12.182,9.104,18.064,-61.65,-60.682,stucco,SANDED)
  s.block(a,b,7.86,18.082,cz-glassV,cz-kneeV,stucco,SANDED)
  for(let i=-2;i<=2;i++){
    const q=s.turn(cx+8.14*i,cz-glassV,Math.PI)
    q.face(-3.571,3.571,14.849,17.956,.034,'#597274',GLASS,6,2)
    q.face(-3.258,3.258,10.23,13.589,.027,i>=0?'#606158':'#597074',i>=0?LOUVER:GLASS,5)
    if(detail)q.box(0,14.749,.035,7.331,.181,.312,rim,SANDED)
  }

  // Across the court the sheltered lobby is over eleven metres deep.
  // The raised number panel stands on a single pier beside this opening.
  s.block(-66.945,cx+kneeU,7.842,18.058,inside[3],lobbyV,panel,PRECAST)
  s.block(-34.409,cx+kneeU,7.864,18.084,lobbyV,innerWing,panel,PRECAST)
  s.block(-34.409,-26.462,9.46,18.074,innerWing,room190,stucco,SANDED)
  s.block(-26.462,b,7.894,18.09,innerWing,-6.29,stucco,SANDED)
  for(const x of glassPosts)s.block(x-.44,x+.44,13.89,18.078,-7.31,-6.142,stucco,SANDED)
  // Each lobby pier carries a ceiling joint and a hollow soffit band.
  // The recessed lights sit behind the band, facing the entrance.
  if(detail){
    for(const x of glassPosts.slice(0,5)){
      const q=s.turn(x,-11.726)
      q.box(0,18.032,0,.033,.052,10.977,'#887660')
      q.box(0,18.009,4.971,.968,.071,1.228,stucco,SANDED)
    }
    for(const v of [-14.615,-11.872,-9.129,-6.386])
      s.box(-46.869,18.024,v,25.021,.059,.022,'#97846c')
    // The west corner of the return is glazed at both door banks.
    const back=s.turn(-67.134,-17.316)
    back.box(0,16.356,0,.268,3.508,.222,'#665953',SANDED)
    back.box(-2.44,14.663,.242,4.19,.019,.776,'#514840')
    back.box(-2.44,17.849,.195,4.364,.098,.354,'#69403b',ALUMINUM)
    for(const x of [-62.906,-57.443,-49.36,-41.081]){
      const v=x<a?-15.331:-11.157
      s.post(x,17.899,v,.213,.156,'#5c5350',10)
      s.post(x,17.889,v,.168,.026,'#ffeece',10,.173,LIGHT)
    }
    // In the joint between the gallery and the west vestibule the
    // low double grille breaks the base of the flush precast panels.
    const t=s.turn(-63.748,lobbyV)
    for(let j=-2;j<=2;j++){
      const u=j*1.202
      t.face(u-.587,u+.587,arcade+.05,soffit-.014,.021,'#97836f',SANDED)
    }
    for(const side of [-1,1]){
      const v=t.turn(side*.464,.036)
      v.face(-.436,.436,14.759,15.39,0,'#393638',LOUVER)
      for(let i=0;i<=10;i++)v.box(0,14.768+i*.061,.023,.875,.013,.054,'#625c57',ALUMINUM)
      for(const x of [-.447,.447])v.box(x,15.076,.019,.032,.674,.078,'#554e4a',ALUMINUM)
    }
    back.box(-.555,15.723,.134,.214,.329,.08,'#564a43',ALUMINUM)
    back.face(-.623,-.492,15.756,15.842,.178,'#bdc1ac')
  }
  const [left,right,back,front]=innerPier
  s.block(left,right,arcade,18.073,back,front,stucco,SANDED)
  // The lower paired doors face the fountain under the return glass.
  // Their centre and wall light line up with the second mullion.
  const service=s.turn(b,-10.753,-Math.PI/2)
  service.face(-.908,.908,9.968,12.246,.031,'#736558',ALUMINUM)
  for(const sign of [-1,1]){
    service.box(sign*.442,11.099,.072,.868,2.163,.079,'#c6b8a0',ALUMINUM)
    if(detail)service.box(sign*.043,10.994,.151,.031,.271,.088,'#665c50',ALUMINUM)
  }
  service.box(0,12.249,.106,1.917,.084,.245,'#94806b',ALUMINUM)
  service.box(-1.338,11.536,.075,.246,.153,.085,'#796d63',ALUMINUM)
  service.box(-1.257,13.835,.049,6.574,1.083,.115,stucco,SANDED)
  if(detail){
    for(const [u,v,y] of [[b,-10.813,12.759],[-12.418,-14.011,16.409]]){
      const q=s.turn(u,v,-Math.PI/2)
      q.box(0,y,.145,.359,.19,.304,'#716961',ALUMINUM)
      q.box(0,y-.102,.186,.278,.044,.198,'#ffe6ba',LIGHT)
    }
    s.face(-17.456,-16.915,10.283,11.269,innerWing+.018,'#c7ab83',ALUMINUM)
  }
  s.block(b,-12.184,12.84,14.206,innerWing-.074,innerWing+.066,stucco,SANDED)
  s.block(-12.424,-12.16,9.73,18.079,-17.333,innerWing+.067,stucco,SANDED)
  doors(s.turn(-34.409,-10.871,Math.PI/2),2.986,2,detail)
  s.face(-33.791,-26.819,15.037,17.976,room190+.038,'#47686a',GLASS,6,2)
  for(const [x,v,angle,w,n]of [[-22.145,-6.29,0,7.124,6],[b,-9.306,-Math.PI/2,4.789,4]]){
    const t=s.turn(x,v,angle)
    t.face(-w*.5,w*.5,14.673,18.032,.037,'#587a77',GLASS,n,2)
    if(detail){
      for(let j=0;j<=n;j++)t.box(w*(j/n-.5),16.342,.058,.051,3.358,.087,steel,ALUMINUM)
      t.box(0,16.259,.09,w,.046,.127,steel,ALUMINUM)
    }
  }
  s.face(-25.789,-18.643,10.06,13.568,-6.245,'#796550',LOUVER)
  for(let i=-2;i<=0;i++){
    const q=s.turn(cx+8.14*i,lobbyV)
    if(i===0)doors(q,6.78,6,detail)
    else{
      q.face(-3.547,3.547,14.91,17.855,.038,'#3d555f',GLASS,5,2)
      if(detail){
        q.box(0,14.858,.071,7.157,.159,.233,rim,SANDED)
        for(let j=-2;j<=2;j++)q.face(j*1.413-.026,j*1.413+.026,14.89,17.855,.072,maroon,ALUMINUM)
        q.face(-3.547,3.547,16.358,16.424,.071,maroon,ALUMINUM)
      }
    }
    if(detail)for(const z of [3.084,8.339])q.box(0,17.954,z,1.217,.108,.198,'#ffecc1',LIGHT)
  }
  s.block(a,b,18.04,19.265,-6.245,-6.03,rim,SANDED)
  text?.put(s.at(cx,18.639,-6.011),s.grid.angle,'ROWLAND HALL',4.606,.411,'#40352d')
  text?.put(s.at(-64.477,18.502,-12.57),s.grid.angle,'400',.394,.235,'#4a3933')
}

export function rowland(g:Batch,text?:Inscriptions){
  const s=new Section(g,rowlandGrid),detail=!!text
  s.block(cx-end+.049,cx+end-.049,soffit,35.782,cz-side+.05,cz+side-.05,'#c3af98',SANDED)
  endPorches(s,detail)
  rowlandPrecast(s,detail)
  for(const sign of [-1,1])addition(s,sign,detail)
  wingBase(s,text)
  rowlandRoof(s,detail)
  rowlandCourt(s,text)
}
