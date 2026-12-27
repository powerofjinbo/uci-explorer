import {Section} from './construction'
import {GLASS,WINDOWS,ALUMINUM,SANDSTONE,BRICK,LOUVER,shade} from './mesh'

// Calit2's two wings share brick coursing and joints, but their floor
// to ceiling openings are different. All heights refer to the same datum.
export const sand='#c2a794', brick='#9e5f48', stone='#c5ad99', mortar='#b99884'
export const alloy='#a8aca9', ink='#50565b', glass='#668390'
const edging='#a9775d',dark='#794833'
export const edgingColour=edging
export const masonry=19.537
type Pattern='labs'|'corner'|'office'|'slot'|'back'|'blank'|'loggia'|'plant'
type Row={lo:number,top:number,pier:number,end:number,width:number,centers:number[],lights:number,
  colour:string,small?:boolean}
function positions(n:number,pitch:number,x0:number){
  return Array.from({length:n},(_,i)=>x0+i*pitch)
}

function layout(length:number,kind:Pattern):Row[]{
  if(kind==='blank')return []
  let bays=kind==='back'?16:kind==='labs'?9:kind==='slot'?4:kind==='office'?5:3
  if(kind==='plant')bays=6
  if(kind==='loggia')bays=4
  const narrow=kind==='slot'
  const low=kind==='corner'||kind==='office'
  const rows:Row[]=[]
  for(let j=0;j<3;j++){
    const small=narrow||low&&j===0
    const pitch=length/bays
    const high=kind==='back'&&j===2
    const y=small?21.947+j*4.417:high?29.754:low?20.783+j*4.376:20.762+j*4.379
    let center=positions(bays,pitch,pitch*.5)
    if(low&&j===0)center=center.flatMap((x,i)=>
      i%2?[x-.864,x,x+.864]:[x-.548,x+.548])
    const clear=small?.568:high?2.034:low?2.605:1.644
    const width=small?.568:Math.min(high?2.47:low?3.048:2.513,pitch*(low?.669:.716))
    rows.push({lo:y,top:y+clear,pier:0,end:length,width,centers:center,
      lights:small?1:low?3:2,small,colour:high?'#788c95':glass})
  }
  return rows
}

function gallery(s:Section,length:number,kind:Pattern,material:string){
  const rows=layout(length,kind)
  const height=kind==='back'?34.358:34.764
  const wall=(x:number,e:number,y:number,h:number)=>{
    if(e-x<.002||h-y<.002)return
    s.block(x,e,y,h,-.351,0,material,SANDSTONE)
  }
  let last=masonry
  for(const row of rows){
    wall(0,length,last,row.lo)
    let edge=row.pier
    for(const center of row.centers){
      const lo=center-.5*row.width,hi=center+.5*row.width
      wall(edge,lo,row.lo,row.top)
      const y0=row.lo+.026,y1=row.top-.034
      s.face(lo,hi,y0,y1,-.182,row.colour,GLASS,row.lights)
      const d=(row.top+row.lo)/2
      if(!row.small){
        // Narrow graphite gaskets sit immediately behind brushed caps.
        for(let j=0;j<=row.lights;j++){
          const u=lo+row.width*j/row.lights
          const cap=j===0||j===row.lights
          s.box(u,d,-.169,cap?.074:.043,row.top-row.lo,.107,cap?ink:alloy,ALUMINUM)
        }
        if(row.lights===3){
          s.box(center,y0+.699,-.148,row.width,.047,.128,ink)
          s.face(lo,hi,y0,y0+.684,-.167,'#889297',GLASS,3)
        }
      }
      s.box(center,row.lo+.018,-.078,row.width+.086,.071,.318,alloy,ALUMINUM)
      s.box(center,row.top-.027,-.154,row.width,.065,.149,ink)
      edge=hi
    }
    wall(edge,row.end,row.lo,row.top)
    last=row.top
  }
  wall(0,length,last,height)
  // Run the thin ceramic inlays around outside corners. On the
  // projecting wing the last strip stops short of the tall glazing.
  const tall=kind==='corner'||kind==='office'
  for(let j=0;j<3;j++){
    const h=19.537+4.387*j
    const bands=tall?[[.741,.12],[2.981,.087],[3.733,.099],[4.076,.231]]:
      [[.523,.094],[3.348,.106],[3.816,.231]]
    for(const [dy,th] of bands){
      const y=h+dy
      if(rows.some(r=>y>=r.lo-.057&&y<=r.top+.057))continue
      s.face(0,length,y,y+th,.008,edging,BRICK)
      s.face(0,length,y-.021,y+.002,.011,'#946c54')
    }
  }
  const pitch=length/Math.ceil(length/3.596)
  for(let i=1;i<length/pitch-.1;i++){
    const x=pitch*i
    for(const [lo,hi] of [[masonry,20.731],[23.547,25.118],[28.021,29.489],[32.327,height]]){
      s.face(x-.009,x+.017,lo,hi,.013,'#99806e')
    }
  }
  if(kind==='back'){
    s.block(-.018,length+.018,33.765,34.24,-.038,.681,mortar,SANDSTONE)
    s.box(length/2,34.295,.217,length+.229,.126,.972,alloy,ALUMINUM)
    s.box(length/2,33.772,.52,length,.042,.29,ink)
  }else{
    s.face(0,length,33.317,33.471,.008,edging,BRICK)
    s.box(length/2,height+.028,-.106,length+.034,.059,.475,'#e0d8ce',ALUMINUM)
  }
}

export function calFacade(s:Section,length:number,kind:Pattern,detail:boolean,inside=false){
  const base=inside?15.169:12.202,groundColour=inside?'#aa6a4e':brick
  const front=kind==='corner'||kind==='office'
  const cap=kind==='back'?34.358:34.764
  if(!detail){
    s.face(0,length,base,masonry,0,groundColour,BRICK)
    s.face(0,length,masonry,cap,0,sand,kind==='blank'?SANDSTONE:WINDOWS,Math.max(1,Math.round(length/3.59)),3)
    return
  }
  if(kind==='loggia'){
    // The covered walk exposes the entire ground-floor facade.
    const pitch=length/5
    for(let j=0;j<5;j++){
      const x=j*pitch,width=pitch-1.108
      const y=16.011
      s.block(x,x+pitch-0.001,base,y,-.344,0,groundColour,BRICK)
      s.block(x,x+.548,y,18.326,-.331,0,groundColour,BRICK)
      s.block(x+pitch-.56,x+pitch,y,18.326,-.331,0,groundColour,BRICK)
      s.block(x,x+pitch,18.326,masonry,-.331,0,groundColour,BRICK)
      s.ribbon(x+.548,x+.548+width,y,18.333,-.158,2,'#385160',ink,.051,17.821)
      s.box(x+pitch*.5,y,-.066,width+.095,.077,.318,alloy)
    }
  }else{
    s.block(0,length,base,masonry,-.347,-.088,groundColour,BRICK)
    // Two shallow recesses per bay interrupt the low brick plinth.
    const n=Math.ceil(length/(front?2.325:3.669)),pitch=length/n
    const low=front?17.79:18.408
    for(let k=0;k<=n;k++){
      const u=pitch*k
      const w=k===0||k===n?.306:.152
      s.block(Math.max(0,u-w),Math.min(length,u+w),base,low,-.127,0,groundColour,BRICK)
    }
    s.block(0,length,low,masonry,-.137,.012,groundColour,BRICK)
    s.face(0,length,low-.091,low,.015,dark,BRICK)
    if(kind==='plant'){
      for(let i=0;i<5;i++){
        const x=(i+.5)*length/5
        s.box(x,17.1,.019,2.233,2.307,.172,ink)
        s.face(x-1.092,x+1.092,16.026,18.168,.112,'#737676',LOUVER)
      }
    }
  }
  s.face(0,length,masonry-.104,masonry+.003,.021,shade(groundColour,.8),BRICK)
  gallery(s,length,kind,inside?'#c8b19a':front?stone:sand)
}
