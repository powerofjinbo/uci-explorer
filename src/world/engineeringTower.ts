import { Batch, GLASS, LIGHT, LOUVER, PRECAST, TILES, RIBS, shade } from './mesh'
import { Section } from './construction'
import { Inscriptions, parapet, pier } from './craft'
import { engineeringGrid } from './surveySites'
import { towerRoof } from './towerRoof'

const white='#eeeae2',bone='#dedacf',side='#c4baae',cast='#c3b3a4',soffit='#ada194',
  metal='#5d5c59',chrome='#b4b6b1',glass='#36444a',red='#873b40'
const slab=17.128,step=3.963
const signs=[-1,1]

// The concrete window wall is a sun screen. There are six bays on each
// side of the slot and a final, shallower open course above the sixth floor.
function windowWall(s:Section,sign:number,edge:number,detail:boolean){
  const {box,at,g}=s
  const inner=1.832,outer=11.242,c=sign*(inner+outer)/2,w=outer-inner
  const rear=edge-1.58
  box(c,28.29,(10.91+rear)/2,w,25.65,rear-10.91,side,PRECAST)
  if(!detail){
    s.face(c-w/2,c+w/2,slab,41.331,edge-.056,white,RIBS,6,6)
    box(c,16.373,edge-.839,w,1.52,1.588,bone)
    box(c,41.117,edge-.836,w,.292,1.598,white)
    return
  }
  // Downstand below the first window. It folds back under the cantilever.
  pier(g,at,c,[
    [15.449,w-.311,11.17,edge-.526],
    [15.582,w-.251,11.17,edge-.466],
    [17.047,w,11.17,edge+.018],
    [slab,w,11.17,edge+.026],
  ],'#c5b4ab')
  s.face(c-w/2,c+w/2,slab,slab+6*step,rear+.029,glass,GLASS,6,6)
  const bay=(w-.307)/6
  for(let j=0;j<=6;j++){
    const u=c+(j-3)*bay
    const t=j===0||j===6?.311:.247
    box(u,29.754,edge-.785,t,25.253,1.631,white)
    if(j>0&&j<6)box(u,29.061,rear+.133,.071,23.822,.176,metal)
  }
  for(let j=0;j<6;j++){
    const y=slab+j*step
    box(c,y+.038,edge-.764,w-.074,.091,1.532,shade(white,.899))
    box(c,y+1.32,rear+.075,w-.124,1.139,.118,'#c0b7ad')
    box(c,y+1.887,rear+.096,w-.112,.092,.161,metal)
    // Each sill rises towards the pane. From the quad below, the thin
    // front edge nearly disappears and the vertical blades dominate.
    pier(g,at,c,[
      [y+.076,w-.046,rear,edge-.022],
      [y+.135,w-.046,rear,edge-.033],
      [y+.828,w-.046,rear,rear+.127]
    ],j%2?white:'#eae5dc')
  }
  box(c,41.43,edge-.768,w,.204,1.493,white)
  box(c,42.331,edge-.55,w+.037,.211,1.143,'#e8e4da')
  // Expansion joints on the exposed stone returns, aligned to the storeys.
  const outside=s.turn(sign*outer,0,-sign*Math.PI/2)
  const a=Math.min(-sign*13.735,-sign*(edge-.1)),b=Math.max(-sign*13.735,-sign*(edge-.1))
  const n=edge>22?4:3
  for(let j=0;j<=6;j++){
    const y=slab+j*step-.063
    outside.face(a,b,y-.019,y+.019,.014,'#897f76')
  }
  for(let i=0;i<n;i++){
    const u=a+(i+.5)*(b-a)/n
    outside.face(u-(b-a)/n/2+.026,u+(b-a)/n/2-.026,15.874,41.114,.009,shade(side,.946+.036*(i%3)),PRECAST)
  }
}

function corners(s:Section,detail:boolean){
  const {box}=s
  box(0,28.355,0,22.417,25.663,22.417,'#afa89e')
  for(const a of signs)for(const b of signs){
    const u=a*12.446,v=b*12.446
    box(u,28.795,v,2.662,24.777,2.662,glass,GLASS,2,6)
    box(u,16.475,v,2.714,1.304,2.714,bone)
    if(!detail)continue
    for(let j=0;j<6;j++){
      const y=slab+(j+1)*step
      box(u,y-.499,v,2.786,1.067,2.786,white)
      box(u,y-.99,v,2.813,.086,2.81,'#c9c7be')
      box(u,y+.166,v,2.683,.245,2.684,'#6a6a65')
    }
    box(a*13.759,28.651,b*13.759,.103,23.155,.103,metal)
    box(u,41.132,v,2.782,.198,2.782,white)
  }
}

function entrance(s:Section,text:Inscriptions,v:number){
  const {box,at,grid}=s
  const y=7.253,w=4.13
  // Recessed glazed vestibule, perforated grille and painted steel frames.
  s.block(-2.229,2.229,y-.165,11.423,v-1.954,v-.174,cast)
  s.face(-2.063,2.063,y,y+2.302,v,glass,GLASS,6)
  box(0,y+3.068,v-.068,w,1.493,.14,'#8c817c',LOUVER)
  for(let j=0;j<=30;j++)box(-2.023+4.046*j/30,y+3.076,v+.038,.014,1.36,.025,'#b2aaa0')
  for(const u of [-2.147,2.147,-.761,.761,0,-1.381,1.381]){
    const end=u===0||Math.abs(u)>1&&Math.abs(u)<2?2.341:3.924
    box(u,y+end*.5,v+.05,Math.abs(u)>2?.232:.089,end,.162,red)
  }
  for(const [a,t] of [[.146,.292],[1.037,.067],[2.298,.183],[3.849,.161]]){
    box(0,y+a,v+.065,4.382,t,.199,red)
  }
  for(const a of signs){
    box(a*.131,y+1.028,v+.257,.033,.521,.031,chrome)
    for(const k of [-.204,.204])box(a*.133,y+1.029+k,v+.178,.034,.034,.169,chrome)
    box(a*1.136,y+1.736,v+.032,.268,.36,.011,a===1?'#bbd9df':'#d8c9ad')
    box(a*1.991,y+4.043,v+.442,.407,.149,.246,'#504940')
    box(a*1.991,y+4.007,v+.487,.298,.06,.244,'#fff1d7',LIGHT)
    s.post(a*3.799,y,v+.915,.358,.858,'#ccbfaf',14,.399,PRECAST)
    s.post(a*3.799,y+.83,v+.915,.407,.143,'#928474',14,.343)
    s.post(a*3.799,y+.97,v+.915,.219,.005,'#514b44',12)
  }
  text.put(at(0,12.156,v+.473),grid.angle,'ENGINEERING  TOWER',2.968,.224,'#383535')
  // Shallow arched canopy above the central opening.
  const point=(i:number,d:number,h:number)=>at(2.314*Math.sin(i),14.703+.817*Math.cos(i)+h,d)
  for(let i=0;i<14;i++){
    const a=(i/14-.5)*Math.PI*.96,b=((i+1)/14-.5)*Math.PI*.96
    const v1=v-.147,v2=v+4.166
    s.g.quad(point(a,v1,.052),point(a,v2,.052),point(b,v2,.052),point(b,v1,.052),'#e1d1bf')
    s.g.quad(point(a,v1,0),point(b,v1,0),point(b,v2,0),point(a,v2,0),'#a59886')
    for(const d of [v1,v1+1.44,v1+2.854,v2])
      s.g.quad(point(a,d,-.079),point(b,d,-.079),point(b,d,.072),point(a,d,.072),red)
  }
}

function podium(s:Section,edge:number,braced:boolean,text?:Inscriptions){
  const {g,at,box,grid}=s
  const front=edge-3.131,deck=11.832
  const f=front+.383,cap=front+1.019
  s.block(-10.397,10.397,2.038,15.531,10.041,front-.844,'#645d53')
  for(const [lo,hi] of [[2.673,6.876],[7.309,11.386],[11.908,15.492]]){
    s.ribbon(-10.337,10.337,lo,hi,front-.812,14,glass,'#5b5551',.082,lo+2.13)
    box(0,lo+.327,front-.687,20.723,.685,.11,'#72665f')
  }
  box(0,deck-.244,13.029,22.358,.487,(f-13.029)*2+1.057,'#c5bbae')
  s.block(-11.114,11.114,deck-.088,deck,10.04,cap,'#b78165',TILES)
  box(0,deck-.264,cap-.115,22.54,.49,.347,white)
  parapet(g,at,grid.angle,-11.219,11.219,deck,cap-.058,1.02)
  for(const sign of signs){
    // Wide Y-shaped supports with an inset soffit at the top.
    for(const [u,w] of [[10.211,1.103],[1.981,.857]]){
      const outer=u>5
      const web=outer?front-.342:front+.599
      pier(g,at,sign*u,[
        [2.18,w+.226,12.589,web],
        [7.167,w+.151,12.612,web],
        [7.466,w,12.621,web],
        [14.639,w,12.601,web],
        [14.991,w+.118,12.383,web+.154],
        [15.224,w+.382,12.241,web+.741],
        [15.38,w+.741,12.097,edge-.843],
        [15.572,w+1.312,11.935,edge-.466],
      ],cast)
    }
    const side=s.turn(sign*11.107,0,-sign*Math.PI/2)
    const d=[-sign*15.945,-sign*cap].sort((a,b)=>a-b)
    parapet(g,side.at,side.grid.angle,d[0],d[1],deck,.026)
    box(sign*6.088,15.386,front+.162,7.72,.377,.562,cast)
    for(let i=0;i<5;i++){
      const u=sign*(2.677+1.686*i)
      box(u,15.386,edge-2.451,.135,.169,3.608,soffit)
      if(i%2) {
        box(u,11.256,front-.205,.26,.107,.274,metal)
        box(u,11.202,front-.205,.207,.037,.208,'#ffedce',LIGHT)
      }
    }
  }
  if(braced&&text)entrance(s,text,cap-.407)
  if(!braced&&text)text.put(at(0,12.156,cap+.063),grid.angle,'ENGINEERING  TOWER',2.951,.213,'#3f3938')
}

function shaft(s:Section,edge:number,braced:boolean,detailed:boolean){
  const {box}=s
  const recess=edge-(braced?1.241:1.82)
  s.block(-1.871,1.871,15.192,41.176,10.931,recess-.113,side)
  s.face(-1.882,1.882,15.475,40.915,recess,glass,GLASS,3,6)
  if(braced){
    box(0,22.477,recess+.132,3.775,13.009,.373,'#bea997',PRECAST)
    if(!detailed)return
    const mid=edge-.055
    for(const sign of signs)box(sign*1.73,36.308,mid,.123,15.387,.154,metal)
    for(let i=0;i<11;i++){
      const h=28.635+i*1.388
      box(0,h,mid,3.55,.118,.162,metal)
      for(const sign of signs){
        s.pipe([sign*1.675,h,mid+.036],[-sign*1.675,h+1.365,mid+.036],.06,'#8f8d87',5)
        box(sign*.777,h+.677,mid-.166,.742,1.253,.037,'#6c7171',LOUVER)
      }
    }
  }else{
    for(let j=0;j<=6;j++){
      const y=slab+j*step
      box(0,y-.501,recess+.06,3.847,1.131,.273,j%2?side:bone)
      if(detailed)box(0,y+.28,recess+.083,3.775,.492,.167,'#656564')
    }
    if(detailed)
      for(const u of [-.66,.66])box(u,28.88,recess+.031,.081,23.958,.183,metal)
  }
}

export function engineeringTower(g:Batch,text?:Inscriptions){
  const s=new Section(g,engineeringGrid),detail=!!text
  s.box(0,8.756,0,25.611,13.293,25.611,'#605954',GLASS,15,3)
  corners(s,detail)
  for(let k=0;k<4;k++){
    const arm=s.turn(0,0,k*Math.PI*.5),braced=k%2===1,edge=braced?22.98:20.535
    for(const sign of signs)windowWall(arm,sign,edge,detail)
    shaft(arm,edge,braced,detail)
    if(detail)podium(arm,edge,braced,text)
    else arm.box(0,8.734,(edge+7.27)/2,21.18,13.53,edge-13.367,cast,RIBS,12,3)
  }
  if(detail){
    for(const u of signs)for(const v of signs){
      s.box(u*13.569,11.609,v*13.64,5.418,.452,5.398,bone)
      s.box(u*13.569,11.838,v*13.64,5.313,.038,5.349,'#b58470',TILES)
      const a=s.turn(0,0,v===1?0:Math.PI)
      const b=s.turn(0,0,u===-1?Math.PI/2:-Math.PI/2)
      const left=[11.164,16.26].map(x=>x*u*v).sort((a,b)=>a-b)
      parapet(g,a.at,a.grid.angle,left[0],left[1],11.832,16.207)
      parapet(g,b.at,b.grid.angle,-left[1],-left[0],11.832,16.207)
    }
  }
  towerRoof(s,detail)
}
