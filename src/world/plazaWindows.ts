import type {Section} from './construction'
import {ALUMINUM,BOND,GLASS,LOUVER,TILE_BASE} from './mesh'
import {buff,chocolate,coal,denim,flashing,glass,putty,sill,skyBlue,soldier,white,whiteSteel,
  floors,halfSide,moduleWidth,signs} from './plazaPlan'

const bay=moduleWidth
const slat='#a3b4bb'

// The ground plinth has two orientations of glazed tile. A soldier
// course of ochre masonry separates it from the matte running bond.
export function brickPier(s:Section,x:number,v:number,w:number,d:number,level:number,top:number) {
  const y=level+1.067
  s.block(x-w/2,x+w/2,level-2.13,y,v-d,v,chocolate,TILE_BASE)
  s.block(x-w/2,x+w/2,y,y+.193,v-d,v,soldier,BOND)
  s.block(x-w/2,x+w/2,y+.193,top,v-d,v,buff,BOND)
}

function sash(s:Section,x:number,v:number,y:number,top:number,w:number,cols:number,tall:boolean,seed:number){
  const a=x-w/2,b=x+w/2
  const z=v-.183,bottom=y+.049,head=top-.054
  const field=seed%7===2?skyBlue:seed%6===1?'#3b4e55':glass
  s.face(a,b,y,top,z-.047,slat)
  s.face(a+.044,b-.044,bottom,head,z,field,GLASS,cols===4?2:1)
  // Powder-coated returns and the operable lower sash. Open vents
  // project slightly on their bottom hinges.
  s.face(a,b,y,y+.078,z+.032,sill)
  s.face(a,b,top-.071,top,z+.026,putty)
  s.face(a,a+.062,bottom,head,z+.023,white)
  s.face(b-.062,b,bottom,head,z+.023,white)
  for(let k=1;k<cols;k++){
    const p=a+w*k/cols,r=cols===4&&k===2?.048:.028
    s.face(p-r,p+r,bottom,head,z+.047,sill)
  }
  const h=tall?y+.714:y+.571
  s.box(x,h,z+.04,w,.081,.068,whiteSteel,ALUMINUM)
  if(tall)s.face(a,b,y+1.146,y+1.213,z+.032,sill)
  if(seed%9===6){
    const low=y+.066,p=b-.065,mid=x+.044
    s.g.quad(s.at(p,low,z+.107),s.at(p,h-.033,z+.014),
      s.at(mid,h-.033,z+.014),s.at(mid,low,z+.107),'#32474e',GLASS)
    s.box((p+mid)*.5,low,z+.115,p-mid,.052,.06,putty,ALUMINUM)
  }else{
    s.face(x+.011,b-.039,h-.147,h-.097,z+.046,sill)
  }
}

function reveal(s:Section,x:number,v:number,y:number,h:number,width:number,paired:boolean,seed:number){
  const a=x-width/2,b=x+width/2,top=y+h,back=v-.237
  // Cast shadows into the reveals without an opaque face hiding the glass.
  const {at,g}=s
  g.quad(at(a,y,back),at(a,top,back),at(a,top,v),at(a,y,v),buff,BOND)
  g.quad(at(b,y,v),at(b,top,v),at(b,top,back),at(b,y,back),buff,BOND)
  g.quad(at(a,top,back),at(b,top,back),at(b,top,v),at(a,top,v),'#a78668')
  s.lid(a,b,back,v+.043,y,putty,ALUMINUM)
  if(paired){
    const half=(width-.174)*.5
    for(const dir of signs)sash(s,x+dir*(width-half)*.5,v,y,top,half,2,h>1.5,seed+dir)
    s.box(x,(y+top)/2,v-.119,.174,h,.241,buff,BOND)
  }else{
    sash(s,x,v,y,top,width,4,h>1.5,seed)
  }
}

// Draw a row of one to four modules. The top row has paired tall
// openings. The two middle bays have recessed spandrels on lower floors.
export function row(s:Section,v:number,start:number,n:number,index:number,tall:boolean,
  detail:boolean,vents=false){
  const y=floors[index]+(tall?.933:.987)
  const h=tall?1.731:1.127,top=y+h
  const end=start+n*bay
  const cap=(x:number,u:number,k:number)=>s.face(x,u,k,k+.19,v+.003,soldier,BOND)
  const band=top-.038
  if(!detail){
    s.face(start,end,y-.159,top+.131,v,buff,9,n)
    return
  }
  cap(start,end,band)
  for(let k=0;k<n;k++){
    const x=start+bay*(k+.5)
    const mid=(n===4&&(k===1||k===2))
    const paired=tall||!mid&&!vents
    const w=paired?2.237:2.047
    const margin=(bay-w)/2
    const a=x-.5*bay,b=x+.5*bay
    for(const p of [a,b-margin]){
      s.face(p,p+margin,y,top,v,buff,BOND)
      cap(p,p+margin,y-.187)
    }
    const seed=3*k+index*7+Math.abs(Math.round(s.grid.x))
    reveal(s,x,v,y,h,w,paired,seed)
    if(mid&&!tall){
      const d=vents?.974:.373
      s.box(x,y-d*.5-.012,v+.015,w,d,.07,whiteSteel,ALUMINUM)
      s.face(x-w/2,x+w/2,y-d,y-d+.036,v+.056,flashing)
      if(vents)for(const p of [.238,.517,.784])
        s.box(x,y-p,v+.058,w,.079,.039,slat,LOUVER)
    }else{
      s.box(x,y-.038,v+.018,w,.078,.102,putty,ALUMINUM)
    }
  }
}

// A full end wall with four columns of glazing and continuous masonry
// between storeys. Short cheeks outside the window grid hold the returns.
export function fourBay(s:Section,v:number,highest:number,head:number,first:number,rows:number,
  detail:boolean,vents=false,bandOnly=false){
  const w=2*bay
  let prev=head
  for(let j=first;j<first+rows;j++){
    const tall=j===first+rows-1
    const y=floors[j]+(tall?.933:.987),top=y+(tall?1.731:1.127)
    s.face(-halfSide,halfSide,prev,y,v,buff,BOND)
    for(const dir of signs){
      const side=s.turn(0,0)
      const p=dir>0?w:-halfSide,q=dir>0?halfSide:-w
      side.face(p,q,y,top,v,buff,BOND)
      if(detail)for(const h of [y-.19,top-.038])side.face(p,q,h,h+.19,v+.005,soldier,BOND)
    }
    row(s,v,-w,4,j,tall,detail,vents&&!bandOnly)
    prev=top
  }
  if(highest>prev)s.face(-halfSide,halfSide,prev,highest,v,buff,BOND)
  if(!detail)return
  for(let i=-2;i<=2;i++){
    const x=i*bay
    if(highest-prev>1.621)
      s.face(x-.086,x+.086,highest-.783,highest-.597,v+.028,coal)
    if(i!==0)s.face(x-.091,x+.091,head+.834,head+1.022,v+.014,'#533c30')
    s.face(x-.005,x+.005,head,highest,v+.013,'#96765c')
  }
}

export function lobby(s:Section,a:number,b:number,base:number,top:number,v:number,detail:boolean){
  s.face(a,b,base-1,base+1.596,v,denim,TILE_BASE)
  s.face(a,b,base+1.596,top,v,buff,BOND)
  if(!detail)return
  const x=(a+b)*.5
  s.ribbon(x-1.169,x+1.169,base,base+2.912,v+.041,2,'#203b49',sill,.077,base+2.248)
  for(const side of signs)s.box(x+.166*side,base+1.046,v+.189,.058,.624,.068,white,ALUMINUM)
}
