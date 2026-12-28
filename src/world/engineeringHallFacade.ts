import {type Section} from './construction'
import {GLASS,BRICK,ALUMINUM,FORMED,LIGHT,PRECAST,AGGREGATE,WALL} from './mesh'
import {faces,coping,overhang,wallTop,windowRows,joints,openingWidth,storefront,canopySpan,
  greyWall,pier,type Face} from './engineeringHallPlan'

export const buff='#bf9a7b',brick='#9b7060',pale='#ddd8cd',frame='#3d4346',gold='#c8923f'
const glass='#5f7785',smoke='#3a4d55',seam='#80604c',flute='#cbaa8b'
const half=openingWidth/2,wall=.38,reveal=.25,tie=.16
const storeSill=16.55,storeHead=19.48,lightHead=15.3
type Piece={l:number,r:number,foot:number,window?:number}

// The passage leaves both the street corner and the court end open
// beneath the upper storeys.
const openings:Partial<Record<string,[number,number]>>={
  street:[29.51,34.75],courtEast:[0,3.75],
}
export const entry={from:17.4,to:24.1,floor:12.51,head:15.62}

// Divide an elevation at the jambs and wherever its lower edge changes.
export function pieces(f:Face):Piece[]{
  const store=f.name==='north'?storefront():[]
  const open=openings[f.name]
  const stops=[0,f.length,...f.windows.flatMap(x=>[x-half,x+half]),...(open??[]),...store.flatMap(b=>[b.from,b.to])]
  const at=[...new Set(stops.map(x=>+x.toFixed(4)))].filter(x=>x>=0&&x<=f.length+.001).sort((a,b)=>a-b)
  const base=f.foot>coping?f.foot:f.name==='street'||f.name==='return'||f.name==='notch'?15.7:coping
  return at.slice(1).flatMap((r,i)=>{
    const l=at[i],x=(l+r)/2
    if(r-l<.002)return []
    const window=f.windows.findIndex(c=>Math.abs(c-x)<half)
    const foot=open&&x>open[0]&&x<open[1]?overhang:store.some(b=>x>b.from&&x<b.to)?storeHead:base
    return [{l,r,foot,window:window<0?undefined:window}]
  })
}
// The first three court bays stand over the passage and its corner leg.
const present=(f:Face,row:number,window:number)=>row>=f.first&&!(f.name==='courtEast'&&row===0&&window===0)
const rowsAt=(f:Face,p:Piece)=>p.window===undefined?[]:windowRows.filter((r,i)=>present(f,i,p.window!)&&r[0]>p.foot)

const insideStart=new Set(['exit','courtEast','return','portal','slotEnd'])
const insideEnd=new Set(['step','courtNorth','notch','end','slot'])

function upper(a:Section,f:Face){
  const all=pieces(f)
  for(const p of all){
    // Leave a hairline at a convex corner so two end faces never coincide.
    // At an inside corner the two walls overlap and close the angle.
    const l=p.l<.01?insideStart.has(f.name)?-.03:.004:p.l
    const r=p.r>f.length-.01?f.length-(insideEnd.has(f.name)?-.03:.004):p.r
    let y=p.foot
    // A passage jamb below may divide the wall under one undivided window.
    const c=f.windows[p.window??0]??0,first=Math.abs(l-c+half)<.01,last=Math.abs(r-c-half)<.01
    for(const [sill,head,transom] of rowsAt(f,p)){
      a.block(l,r,y,sill-.1,-wall,0,buff,FORMED)
      a.face(l,r,sill-.02,head+.01,-reveal,glass,GLASS)
      a.box((l+r)/2,head-.03,-reveal+.045,r-l,.06,.1,frame,ALUMINUM)
      if(transom)a.box((l+r)/2,transom,-reveal+.05,r-l,.07,.11,frame,ALUMINUM)
      for(const [x,jamb] of [[l+.033,first],[r-.033,last]] as const)
        if(jamb)a.box(x,(sill+head)/2,-reveal+.045,.066,head-sill,.1,frame,ALUMINUM)
      a.block(first?l-tie:l,last?r+tie:r,sill-.105,sill,-.27,.1,pale)
      y=head
    }
    a.block(l,r,y,wallTop,-wall,0,buff,FORMED)
    if(p.window!==undefined||f.foot>coping&&f.length<4)continue
    // Shallow horizontal flutes occupy only the solid parts of the top floor.
    if(r-l>.25&&f.length>4)for(let j=0;j<11;j++)
      a.box((l+r)/2,30.02+j*.186,.013,r-l-.02,.083,.026,flute)
    // Upright saw joints meet the ends of each sill.
    for(const [x,c] of [[l+tie,p.l-half],[r-tie,p.r+half]])
      if(r-l>.5&&f.windows.some(w=>Math.abs(w-c)<.01))a.box(x,(p.foot+29.7)/2,.003,.018,29.7-p.foot,.01,seam)
  }
  // Continuous shadow joints follow the actual lower edge of each run.
  const runs:Piece[]=[]
  for(const p of all){
    const last=runs[runs.length-1]
    if(last&&Math.abs(last.foot-p.foot)<.001)last.r=p.r
    else runs.push({...p})
  }
  for(const y of joints)for(const run of runs)if(y>run.foot+.07)
    a.box((run.l+run.r)/2,y,.003,run.r-run.l,.024,.012,seam)
}

const gaps=(length:number,cuts:[number,number][])=>{
  const result:[number,number][]=[]
  let from=0
  for(const [l,r] of cuts.slice().sort((a,b)=>a[0]-b[0])){
    if(l>from+.01)result.push([from,l])
    from=Math.max(from,r)
  }
  if(from<length-.01)result.push([from,length])
  return result
}

function plinth(a:Section,f:Face){
  if(f.foot>=coping||['street','return','notch'].includes(f.name))return
  const cuts:[number,number][]=f.name==='north'?storefront().map(b=>[b.from,b.to]):[]
  const open=openings[f.name]
  if(open)cuts.push(open)
  const court=f.name==='courtNorth'
  if(court)cuts.push([entry.from,entry.to])
  for(const [start,end] of gaps(f.length,cuts)){
    // The projecting base turns every outside corner without a notch.
    const out=(d:number)=>[start<.01&&!insideStart.has(f.name)?start-d:start,
      end>f.length-.01&&!insideEnd.has(f.name)?end+d:end]
    const [l,r]=out(.048),[cl,cr]=out(.096)
    a.block(cl,cr,coping-.1,coping+.012,-.42,.1,pale)
    // Low laboratory windows share the grid but end below the coping.
    const holes=court?f.windows.filter(x=>x-half>l&&x+half<r):[]
    let from=l
    for(const x of holes){
      a.block(from,x-half,f.foot,coping-.1,-.42,.052,brick,BRICK)
      a.block(x-half,x+half,f.foot,13.05,-.42,.052,brick,BRICK)
      a.block(x-half-.04,x+half+.04,13.05,13.155,-.3,.13,pale)
      a.ribbon(x-half,x+half,13.17,14.42,-.24,2,smoke,frame,.06)
      from=x+half
    }
    a.block(from,r,f.foot,coping-.1,-.42,.052,brick,BRICK)
  }
}

// A tapered blade: its underside rises to a thin leading edge.
function blade(a:Section,l:number,r:number,y:number,back:number,front:number,root:number,nose:number){
  const p=(u:number,h:number,v:number)=>a.at(u,h,v),{g}=a
  g.quad(p(l,y,back),p(l,y,front),p(r,y,front),p(r,y,back),gold,ALUMINUM)
  g.quad(p(r,y-root,back),p(r,y-nose,front),p(l,y-nose,front),p(l,y-root,back),'#7a5530',ALUMINUM)
  g.quad(p(r,y-nose,front),p(r,y,front),p(l,y,front),p(l,y-nose,front),gold,ALUMINUM)
  g.quad(p(l,y-nose,front),p(l,y,front),p(l,y,back),p(l,y-root,back),gold,ALUMINUM)
  g.quad(p(r,y-root,back),p(r,y,back),p(r,y,front),p(r,y-nose,front),gold,ALUMINUM)
}

// The far jambs, head and sill retain the depth of every opening.
function recess(a:Section,l:number,r:number,sill:number,head:number,tint:string,grid?:number){
  const q=a.at,{g}=a
  a.face(l,r,sill,head,-reveal,tint,GLASS,grid)
  g.quad(q(l,sill,-reveal),q(l,head,-reveal),q(l,head,0),q(l,sill,0),seam)
  g.quad(q(r,sill,0),q(r,head,0),q(r,head,-reveal),q(r,sill,-reveal),seam)
  g.quad(q(l,head,-reveal),q(r,head,-reveal),q(r,head,0),q(l,head,0),seam)
  a.lid(l,r,-reveal,.08,sill,pale)
}

function northRooms(a:Section,near:boolean){
  const bays=storefront()
  if(!near){
    for(const b of bays){
      recess(a,b.from,b.to,storeSill,storeHead,glass,b.columns.length*2-1)
      a.face(b.from,b.to,lightHead,storeSill,-.05,'#a99680')
      recess(a,b.from,b.to,11.05,lightHead,smoke,b.columns.length*2-1)
      a.face(b.from,b.to,9.9,11.05,0,brick,BRICK)
    }
    blade(a,...canopySpan,15.5,0,1.36,.3,.09)
    return
  }
  for(const [i,b] of bays.entries()){
    const edges=b.columns.flatMap(c=>[c-half,c+half]),mid=(b.from+b.to)/2,w=b.to-b.from
    a.block(b.from,b.to,storeSill-.85,storeSill-.09,-.36,-.055,'#a99680',PRECAST)
    a.block(b.from-.04,b.to+.04,storeSill-.1,storeSill,-.3,.07,pale)
    a.block(b.from,b.to,lightHead,storeSill-.85,-.38,0,buff,FORMED)
    a.block(b.from,b.to,9.9,10.95,-.42,.052,brick,BRICK)
    a.block(b.from-.04,b.to+.04,10.95,11.05,-.3,.1,pale)
    for(const [y,h,transom,tint] of [[storeSill,storeHead,18.72,glass],[11.05,lightHead,14.28,smoke]] as const){
      a.face(b.from,b.to,y,h,-reveal,tint,GLASS,edges.length-1)
      for(const x of edges)a.box(x+(x===b.from?.035:x===b.to?-.035:0),(y+h)/2,-reveal+.05,.07,h-y,.12,frame,ALUMINUM)
      for(const level of [y+.035,transom,h-.035])a.box(mid,level,-reveal+.05,w,.07,.12,frame,ALUMINUM)
    }
    if(i===bays.length-1)continue
    // Rectangular wall lanterns stand on the wide piers between shops.
    const x=(b.to+bays[i+1].from)/2
    a.box(x,13.76,.13,.31,.92,.16,pale,ALUMINUM)
    a.box(x,13.76,.214,.24,.8,.012,'#fff2d8',LIGHT)
  }
  blade(a,...canopySpan,15.5,-.02,1.36,.3,.09)
  const [from,to]=canopySpan,n=26
  for(let j=0;j<=n;j++)a.box(from+.09+j*(to-from-.18)/n,15.26,.55,.07,.13,1.02,'#8d6236',ALUMINUM)
}

function courtEntry(a:Section,near:boolean){
  const {from,to,floor,head}=entry,mid=(from+to)/2
  const slope=(v:number)=>16.506-.0742*(v+1.68)
  // The aluminium court canopy falls away from the building.
  const p=(u:number,v:number,h=0)=>a.at(u,slope(v)+h,v),l=16.87,r=26.03
  a.g.quad(p(l,.06),p(l,5.13),p(r,5.13),p(r,.06),'#cfc8b6',ALUMINUM)
  a.g.quad(p(r,.06,-.15),p(r,5.13,-.15),p(l,5.13,-.15),p(l,.06,-.15),'#978775',ALUMINUM)
  a.g.quad(p(r,5.13,-.15),p(r,5.13),p(l,5.13),p(l,5.13,-.15),'#d8d0bf',ALUMINUM)
  for(const [u,k] of [[l,1],[r,-1]]){
    const q=[p(u,.06,-.15),p(u,5.13,-.15),p(u,5.13),p(u,.06)]
    if(k<0)q.reverse()
    a.g.quad(q[0],q[1],q[2],q[3],'#d8d0bf',ALUMINUM)
  }
  if(!near){a.face(from,to,floor,head,-reveal,smoke,GLASS,6);return}
  a.block(from,to,9.9,floor,-.42,.052,brick,BRICK)
  a.ribbon(from,to,floor,head,-reveal,6,smoke,frame,.08,floor+2.32)
  for(const x of [mid-.12,mid+.12])a.box(x,floor+1.05,-.08,.035,.62,.05,'#c9cbc6',ALUMINUM)
  for(const x of [17.23,21.34,25.49]){
    const g=a.g
    g.quad(p(x-.06,4.9,-.32),p(x-.06,4.9,-.15),p(x-.06,.1,-.15),p(x-.06,.1,-.32),'#927d65')
    g.quad(p(x+.06,.1,-.32),p(x+.06,.1,-.15),p(x+.06,4.9,-.15),p(x+.06,4.9,-.32),'#927d65')
    g.quad(p(x+.06,4.9,-.32),p(x-.06,4.9,-.32),p(x-.06,.1,-.32),p(x+.06,.1,-.32),'#7d6a55')
    g.quad(p(x+.06,4.9,-.32),p(x+.06,4.9,-.15),p(x-.06,4.9,-.15),p(x-.06,4.9,-.32),'#927d65')
    a.box(x,slope(3.6)-.35,3.6,.28,.05,.28,'#f2e8d6',LIGHT)
  }
}

function distant(a:Section,f:Face){
  for(const p of pieces(f)){
    let y=p.foot
    for(const [sill,head] of rowsAt(f,p)){
      a.face(p.l,p.r,y,sill,0,buff)
      recess(a,p.l,p.r,sill,head,glass)
      y=head
    }
    a.face(p.l,p.r,y,wallTop,0,buff)
  }
  if(f.foot<coping){
    const open=openings[f.name]
    for(const [l,r] of gaps(f.length,[...(open?[open]:[]),...(f.name==='north'?storefront().map(b=>[b.from,b.to] as [number,number]):[])]))
      if(!['street','return','notch'].includes(f.name))a.face(l,r,f.foot,coping,0,brick,BRICK)
  }
}

export function hallFacade(s:Section,near:boolean){
  for(const f of faces){
    const a=s.turn(...f.at)
    if(near){upper(a,f);plinth(a,f)}
    else distant(a,f)
    if(f.name==='north')northRooms(a,near)
    if(f.name==='courtNorth')courtEntry(a,near)
    if(f.name==='street'&&near)
      // Finish the exposed jamb where the masonry arc meets this wall.
      a.block(29.46,29.51,greyWall.cap+.05,overhang,-wall,.003,buff,FORMED)
  }
  // Corner pier with a separate brick socle and a thin precast course.
  const {u0,u1,v0,v1,cap}=pier
  s.block(u0,u1-.04,cap,overhang+.02,v0+.06,v1,buff,near?FORMED:WALL)
  s.block(u0-.05,u1+.01,9.9,cap-.1,v0-.01,v1+.05,brick,BRICK)
  s.block(u0-.1,u1+.06,cap-.1,cap,v0-.06,v1+.1,pale,near?AGGREGATE:WALL)
  if(near)s.box((u0+u1)/2,16.75,v0+.058,u1-u0-.04,.024,.012,seam)
}
