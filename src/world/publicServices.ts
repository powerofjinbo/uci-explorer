import type {Inscriptions} from './craft'
import {Section} from './construction'
import {courtPaving} from './highBayPaving'
import {ALUMINUM,BUFF_BLOCK,LOUVER,MEMBRANE,MULCH,SANDED,type Batch} from './mesh'
import {curtain,side} from './continuingGlass'
import {publicServicesGrid,policeGrid,outlineAt,type XY} from './surveySites'
import {beds,field} from './publicServicesSite'
import {back,canopy,elbow,face,far,foyer,hall,hip,intoPS,joint,links,near,ridge,roof,walk,outer,last} from './publicServicesPlan'

const tan='#c7b398',stucco='#dbcfb9',glass='#53707b',rim='#d2c6b4',gravel='#a9655b',metal='#afb2ac'
// The wall returns are strongest on the diagonal court. The window
// groups approximate the interruptions between those returns. No
// lettering or interior layout is inferred from the old map labels.
type Opening=[number,number,number,number,number?]
const upper=(a:number,b:number):Opening=>[a,b,7.071,8.568]
const lower=(a:number,b:number):Opening=>[a,b,3.026,4.778]
const entry=(a:number,b:number):Opening=>[a,b,foyer,4.838,1]
function facade(s:Section,f:Section|undefined,start:number,end:number,
  list:Opening[]=[],lo=1.2,hi=9.628){
  const horizontal=[lo,5.361,5.604,6.075,hi]
  const heights=[...new Set([...horizontal,...list.flatMap(([, ,a,b])=>[a,b])])].filter(y=>y>=lo&&y<=hi).sort((a,b)=>a-b)
  for(let j=1;j<heights.length;j++){
    const y=heights[j-1],h=heights[j],band=y>=5.361&&h<=5.604
    const part=(x:number,b:number)=>{
      if(b-x<.01)return
      s.face(x,b,y,h,0,band?'#a69380':y>5.54?stucco:tan,band?SANDED:BUFF_BLOCK)
    }
    let x=start
    for(const [a,b,t,r] of list){
      if(y>=r||h<=t)continue
      part(x,a)
      x=b
    }
    part(x,end)
  }
  for(const [a,b,y,h,doors] of list){
    const n=Math.max(1,Math.round((b-a)/1.19))
    curtain(s,f,a,b,y,h,n,{depth:1.177,inset:.156,hue:glass,doors:doors?[1]:[],splits:doors?[4.553]:[]})
    if(!doors)s.block(a-.037,b+.037,y-.081,y,-.143,.072,rim,ALUMINUM)
  }
  if(hi>8.9)s.block(start,end,hi-.138,hi,-.084,.062,rim,SANDED)
}

function machine(s:Section,x:number,z:number,width:number,d:number,top:number,detail:boolean){
  s.block(x-width/2,x+width/2,9.772,top-.093,z-d/2,z+d/2,'#878579',LOUVER,1,18)
  s.box(x,top-.046,z,width+.056,.092,d+.069,metal,ALUMINUM)
  if(detail)for(const i of [-1,1])s.post(x+i*width*.275,top,z,.345,.065,'#515451',9)
}

export function publicServices(batch:Batch,text?:Inscriptions,glass?:Batch){
  const s=new Section(batch,publicServicesGrid),f=glass&&new Section(glass,publicServicesGrid)
  const detail=!!(text||f)
  // Use outward-facing edges to keep bays behind the correct side of
  // each chamfer. The two diagonal soffits share a 6.12 m datum.
  s.edges(hall,(t,i,w)=>{
    const g=f&&new Section(f.g,t.grid)
    const bays:Opening[]=[]
    if(i===0)bays.push(lower(20.841,26.854),upper(20.533,27.149))
    if(i===2||i===5){
      const x=i===2?2.197:2.397
      bays.push(lower(x,w-.716),upper(x,w-.716))
    }
    if(i===3)bays.push(entry(1.138,5.311))
    if(i===4)bays.push(lower(3.159,7.496),upper(3.159,7.496))
    if(i===7){
      bays.push(lower(3.812,8.053),upper(3.812,8.053),lower(14.543,19.518),upper(14.543,19.518))
    }
    facade(t,g,0,w,bays)
    t.face(0,w,9.621,roof,0,tan,BUFF_BLOCK)
    t.box(w/2,roof+.067,0,w+.058,.134,.128,rim)
  })
  s.g.cap(outlineAt(s.grid,hall),[],roof,gravel,MEMBRANE)
  s.block(5.117,9.493,4.81,4.977,3.124,4.586,rim,SANDED)
  s.block(-4.583,4.737,roof,10.042,-3.24,2.02,'#685954')
  for(const u of [-2.46,1.479]){
    machine(s,u,-1.021,3.796,2.385,10.929,detail)
    if(detail)for(const a of [u-.781,u+.78])s.box(a,10.356,.898,1.185,.811,1.249,metal,ALUMINUM)
  }
  if(detail)for(const x of [4.782,17.049])s.box(x,10.057,-7.493,1.295,.365,1.377,metal)
  const q=new Section(batch,policeGrid)
  for(const [l,r] of links){
    q.block(l,r,6.116,6.342,walk-.026,face+.021,stucco,SANDED)
    q.block(l,r,9.593,9.899,walk-.026,face+.021,gravel,MEMBRANE)
    for(const x of [l,r]){
      const t=q.turn(x,0,x===l?side:-side)
      const a=x===l?walk:-face,b=x===l?face:-walk
      t.face(a,b,6.342,9.594,0,tan,BUFF_BLOCK)
      t.box((a+b)/2,9.961,0,b-a,.123,.127,rim)
    }
  }
}

function triangle(s:Section,path:XY[],top:(u:number,v:number)=>number,base:number,colour:string){
  const vertices=path.map(([x,z])=>s.at(x,top(x,z),z))
  s.g.tri(vertices[0],vertices[2],vertices[1],colour,MEMBRANE)
  s.edges(path,(t,i,w)=>{
    if(i===0&&path===elbow||i===1&&path===canopy)return
    const y=top(...path[i]),h=top(...path[(i+1)%3])
    t.g.quad(t.at(0,base,0),t.at(w,base,0),t.at(w,y,0),t.at(0,h,0),tan,BUFF_BLOCK)
    t.g.rod(t.at(0,h,0),t.at(w,y,0),.081,rim,4)
  })
}

export function policeWing(batch:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(batch,policeGrid),f=film&&new Section(film,policeGrid)
  const detail=!!(text||f)
  const t=s.turn(0,face,Math.PI),g=f?.turn(0,face,Math.PI)
  const lobeA=-canopy[1][0],lobeB=-canopy[2][0]
  facade(t,g,-far,lobeA,[lower(-17.99,-15.376),upper(-14.87,-9.913)])
  facade(t,g,lobeA,lobeB,[upper(-4.113,3.18)],6.046)
  facade(t,g,lobeB,-near,[lower(9.761,12.505),upper(8.738,12.037)])
  const base=s.turn(0,back)
  facade(base,f?.turn(0,back),near,elbow[0][0])
  facade(base,f?.turn(0,back),elbow[1][0],far)
  for(const x of [near,far]){
    const a=x===near?side:-side
    facade(s.turn(x,0,a),f?.turn(x,0,a),x===near?face:-back,x===near?back:-face)
  }
  s.block(near,far,9.627,9.912,face,back,tan,BUFF_BLOCK)
  s.lid(joint,far,face,back,9.914,gravel,MEMBRANE)
  const cover:XY[]=[[near,face],[joint,face],[joint,back],[near,back]]
  const p=cover.map(([u,v])=>s.at(u,ridge(u,v),v))
  batch.quad(p[0],p[3],p[2],p[1],gravel,MEMBRANE)
  s.edges(cover,(t,i,w)=>{
    const y=p[i][1],h=p[(i+1)%4][1]
    batch.quad(t.at(0,9.91,0),t.at(w,9.91,0),t.at(w,y,0),t.at(0,h,0),tan,BUFF_BLOCK)
    batch.rod(t.at(0,h,0),t.at(w,y,0),.088,rim,4)
  })
  for(const z of [face,back])s.box((joint+far)/2,10.443,z,far-joint,1.123,.172,tan,BUFF_BLOCK)
  s.box(far,10.443,(face+back)/2,.167,1.123,back-face,tan,BUFF_BLOCK)
  for(const x of [9.668,16.469])machine(s,x,19.744,2.424,2.394,11.896,detail)
  triangle(s,elbow,hip,9.626,gravel)
  // A smaller third roof in the court at about 6.1 m. Its two faces
  // stay aligned with the other wing despite the diagonal rear wall.
  const q=new Section(batch,publicServicesGrid),l=film&&new Section(film,publicServicesGrid)
  const [first]=intoPS(...elbow[0]),[,v]=intoPS(...elbow[1])
  // The two outer elevations return at the upper band but disappear
  // below it. Retain the corner masses between the lower glazed groups.
  facade(q.turn(0,last),l?.turn(0,last),first,outer,[
    lower(9.542,13.753),upper(9.542,13.753),lower(15.189,19.556),
    lower(21.057,25.397),upper(21.057,25.397),
  ])
  facade(q.turn(outer,0,-side),l?.turn(outer,0,-side),-last,-v,[
    lower(-23.627,-19.532),lower(-18.332,-14.139),lower(-12.815,-8.635),
  ])
  const [x,z]=intoPS(...canopy[0]),w=face*Math.SQRT2-x-z
  facade(q.turn(x,0,side),l?.turn(x,0,side),z,z+w,[entry(z+1.018,z+4.831)],1.383,5.792)
  facade(q.turn(0,z,Math.PI),l?.turn(0,z,Math.PI),-x-w,-x,[lower(-x-5.142,-x-1.541)],1.383,5.792)
  triangle(s,canopy,()=>6.113,5.789,'#d3cfc0')
  if(detail)q.box(x+w-.522,6.263,z+.523,.482,.321,.539,metal)
}

export function servicesCourt(g:Batch){
  const s=new Section(g,publicServicesGrid)
  const stripe=courtPaving(s,field,()=>true)
  for(const u of [-5.893,-2.963,-.039,2.879,5.796,8.719,11.712,19.733,22.613,25.325,27.572,29.826])
    stripe([u,-23.661],[u,-18.617],.071,'#d2ceb9',.017)
  for(const u of [24.117,26.854])stripe([u,-22.821],[u,-21.732],1.113,'#537fa6',.018)
  for(const [x,z] of beds){
    s.lid(x-.627,x+.627,z-.627,z+.627,foyer+.012,'#684936',MULCH)
    for(const sign of [-1,1]){
      s.box(x+sign*.653,foyer+.04,z,.102,.08,1.393,rim,SANDED)
      s.box(x,foyer+.04,z+sign*.653,1.211,.08,.102,rim,SANDED)
    }
  }
}
