import type {Section} from './construction'
import {pane} from './isebPanes'
import {GLASS,COATED_GLASS,SANDSTONE,FORMED,LIGHT,ALUMINUM,WOOD,LOUVER,shade} from './mesh'
import {levels,west,east,north,south,annexLeft,annexRight,annexBack,annexFace,links,returnGlass,foldStart,
  steel,light,stone,cement,bone,dark,glass,border,visor,zinc,slab} from './isebPlan'

const black='#394451'
const desk='#bebfaf'
const partitions=['#d1c9bb','#c4c6b9','#abb9bc','#e2dbd2']

// Continuous curtain wall. The clear storeys are backed by shallow
// interiors, with actual ceilings, desks, blinds and strips of light.
export function curtain(s:Section,film:Section|undefined,w:number,bays:number,first:number,last:number,
    variant:'office'|'fin'|'labs'|'link'|'entry',colour=glass){
  const {box}=s
  const y=levels[first],top=levels[last],step=w/bays
  const lobby=variant==='entry', bridge=variant==='link'
  const l=variant==='labs',fin=variant==='fin'
  const detail=!!film
  if(!detail){
    s.face(0,w,y,top,0,colour,GLASS,bays,last-first)
    for(let j=first;j<last;j++)s.face(0,w,levels[j],levels[j]+.33,.047,border)
  }
  for(let j=first;j<last;j++){
    const base=levels[j],h=levels[j+1],sill=base+(lobby?.052:bridge?.134:.393)
    const head=h-(lobby?.338:bridge?.328:.686)
    if(!film)continue
    if(!lobby){
      s.face(0,w,base-.019,sill,-.021,border,GLASS,bays)
      box(w/2,base+.046,-.071,w,.099,.196,dark,ALUMINUM)
      box(w/2,h-.536,-.29,w,.472,.418,black)
    }
    s.face(0,w,head,h,-.018,visor,GLASS,bays)
    pane(s,film,0,w,sill,head,-.027,colour,lobby?GLASS:COATED_GLASS,bays)
    if(bridge)for(const h of [base+.675,head-.767]){
      box(w*.5,h,.012,w,.063,.104,dark,ALUMINUM)
    }
    if(!bridge&&!lobby){
      const d=l?4.283:3.663
      s.face(.006,w-.006,base,h,-d,partitions[(j+Math.floor(w))%4])
      box(w*.5,base-.111,-d*.5,w,.264,d,'#8b9185')
      box(w*.5,head+.056,-d*.5,w,.102,d,'#e3e2d9')
      for(let k=0;k<bays;k+=2){
        const x=k*step, width=Math.min(w-x,step*2), mid=x+width*.5
        const n=(k*741+j*2389+Math.floor(w*100))%97
        const wall=k%6===0||!l&&k%4===0
        if(wall){
          box(x+.051,base+1.682,-d*.509,.102,3.378,d*.961,partitions[(k+j)%4])
          box(x+.046,base+1.509,-.392,.266,3.388,.498,'#b6bbba')
        }
        box(mid,head-.04,-d*.454,.119,.076,2.296,n<18?'#d2cfc5':light,n<18?0:LIGHT)
        if(!l)box(mid,head-.026,-d*.853,1.86,.068,.139,light,LIGHT)
        if(n%11<4){
          const drop=.232+2.786*(n%19)/19
          box(mid,head-drop/2,-.244,width-.093,drop,.05,shade('#d6d4c9',.711+.328*n/97))
          box(mid,head-drop,-.24,width-.066,.038,.074,dark)
        }
        if(n<12||n>88)continue
        if(l){
          box(mid,base+.478,-2.078,.866,.956,2.83,n%2?'#bebfb7':'#abaca9')
          box(mid,base+.986,-2.078,.943,.067,2.932,'#515455')
          for(const dz of [-1.42,-2.84])box(mid,base+1.471,dz,.096,1.134,.074,steel)
          box(mid,base+1.886,-2.108,.493,.065,2.572,desk)
          box(mid+.111,base+1.244,-1.381,.434,.468,.445,n%4?'#979f9e':'#b8a679')
        }else{
          box(mid,base+.758,-1.341,.78*width,.064,.784,desk,WOOD)
          box(x+.689,base+.391,-1.344,.392,.718,.673,'#868989')
          box(mid+.227,base+1.106,-1.368,.634,.427,.064,black)
          box(mid+.227,base+.888,-1.368,.112,.222,.112,steel)
        }
      }
    }
    for(const q of [sill,head])box(w/2,q,.022,w+.014,.047,.101,dark,ALUMINUM)
    if(!lobby)box(w/2,head+.572,.036,w+.014,.052,.143,border,ALUMINUM)
  }
  const h=top-y
  for(let k=0;k<=bays;k++){
    const x=k*step
    if(film){
      const m=k===0||k===bays
      box(x,(top+y)/2,-.053,m?.084:.053,h,m?.335:.184,m?steel:dark)
      box(x,(top+y)/2,.044,m?.061:.029,h,.052,black,ALUMINUM)
    }
    if(fin&&k!==0&&k!==bays){
      const depth=k%2?.304:.144
      for(let i=first;i<last;i++){
        const lo=levels[i]+.487,hi=levels[i+1]-.446
        box(x,(hi+lo)*.5,depth*.45,.084,hi-lo,depth+.114,k%2?zinc:steel,ALUMINUM)
        if(detail&&k%2)box(x-.024,(hi+lo)*.5,depth,.139,hi-lo,.037,bone,ALUMINUM)
      }
    }
  }
}

export function groundGlass(s:Section,f:Section|undefined,w:number,bays:number,door:number){
  const p=w/bays
  if(!f){s.face(0,w,slab,18.432,0,glass,GLASS,bays);return}
  pane(s,f,0,w,slab,18.423,-.05,glass,GLASS,bays,2)
  for(let i=0;i<=bays;i++){
    const x=i*p
    s.box(x,16.386,-.019,.087,4.109,.172,border,ALUMINUM)
    if(i===bays)continue
    if(i===door||i===door+1){
      const sign=i===door?1:-1
      s.box(x+p/2,14.493,.004,p-.04,.242,.107,steel,ALUMINUM)
      s.box(x+p/2,17.157,.011,p-.043,.131,.098,zinc,ALUMINUM)
      const a=x+p/2+sign*(p*.5-.156)
      s.box(a,15.444,.163,.039,.849,.044,zinc)
      for(const y of [15.108,15.801])s.box(a,y,.076,.031,.032,.171,steel)
      s.box(x+p/2,15.904,-.024,.199,.252,.031,'#29638a')
    }
  }
  for(const y of [14.394,17.25,18.378])s.box(w*.5,y,-.014,w,.079,.179,dark)
}

// A cast outer frame and a narrow cantilevered light shelf on every
// opening. Leave out two bays at the plant riser on the south elevation.
export function sunWall(s:Section,detailed:boolean){
  const a=s.turn(west,south),w=east-west,p=w/24
  const {box}=a
  a.block(0,w,13.015,17.234,-.794,-.409,stone,SANDSTONE)
  a.face(0,w,17.227,18.664,-.427,glass,GLASS,48)
  a.face(0,w,18.661,35.529,-.256,'#5a8591',GLASS,48,4)
  a.face(0,w,35.525,40.261,-.466,'#487181',GLASS,48)
  for(let i=0;i<24;i++){
    const u=i*p
    if(i===14||i===15){
      if(i===14){
        a.block(u,u+2*p,12.86,39.912,-.32,.037,cement,FORMED)
        a.block(u+.554,u+2*p-.583,17.948,39.943,.019,.267,stone,SANDSTONE)
        box(u+p,15.953,.078,3.357,3.124,.169,steel,LOUVER,2)
        box(u+p,15.954,.17,.087,3.188,.096,dark)
        box(u+p,17.646,.238,4.156,.194,.528,cement)
      }
      continue
    }
    const left=u+.094,right=u+1.261
    const tint=shade(bone,.972+(i%5)*.009)
    a.block(right,u+p+.112,18.654,35.521,-.249,.297,tint,SANDSTONE)
    a.block(right+.017,right+.164,18.681,35.517,.296,.552,tint,SANDSTONE)
    box(u+.074,27.096,.038,.193,16.951,.712,dark,ALUMINUM)
    a.block(u+.062,u+1.307,34.501,35.563,-.238,.076,black,ALUMINUM)
    if(i%2===0)box(u+.083,16.145,-.219,.451,4.898,.69,cement,FORMED)
    if(!detailed)continue
    for(let j=0;j<4;j++){
      const y=18.604+j*4.267
      box((left+right)*.5,y+.503,-.115,right-left,.985,.261,visor,ALUMINUM)
      box((left+right)*.5,y+3.214,.238,right-left+.035,.089,.978,'#676f73',ALUMINUM)
      for(const delta of [1.017,3.109])
        box((left+right)*.5,y+delta,-.167,right-left,.074,.176,border)
      box((left+right)*.5,y+3.161,.725,right-left+.035,.084,.045,steel)
      box(right+.401,y+2.123,.303,.019,4.252,.027,'#8c8170')
    }
    for(const h of [27.164,35.434])box(right+(p-1.187)*.5,h,.302,p-1.16,.026,.023,'#817565')
    for(const x of [u+.089,u+.5*p]){
      box(x,17.842,-.304,.067,1.543,.238,dark)
      box(x,37.589,-.377,.078,4.606,.232,border,ALUMINUM)
    }
    if(i%3===0)box(u+.116,37.68,-.093,.411,4.532,.936,cement,FORMED)
  }
  box(w/2,39.946,-.363,w+.984,.576,1.693,cement,FORMED)
  box(w/2,18.592,-.29,w,.155,1.037,border,ALUMINUM)
}

export function laboratoryWalls(s:Section,f?:Section){
  const w=east-west,d=south-north
  curtain(s.turn(east,north,Math.PI),f?.turn(east,north,Math.PI),w,48,1,6,'labs')
  curtain(s.turn(east,south,-Math.PI/2),f?.turn(east,south,-Math.PI/2),d,18,1,6,'fin')
  sunWall(s,!!f)
  const court=s.turn(west,returnGlass)
  const first=12.327
  groundGlass(court.turn(first,0,Math.PI),f?.turn(west+first,returnGlass,Math.PI),first,9,4)
  groundGlass(s.turn(west,foldStart,Math.PI/2),f?.turn(west,foldStart,Math.PI/2),
    19.58-foldStart,17,2)
  s.block(west+.831,east-.638,11.624,18.412,returnGlass+4.223,19.419,stone,SANDSTONE)
  s.block(west+first,east-.366,11.616,18.428,returnGlass,1.681,stone,SANDSTONE)
  s.block(28.147,east-.378,12.623,18.474,north,-5.726,stone,SANDSTONE)
  s.block(east-.647,east-.294,12.656,18.468,north,19.546,cement,FORMED)
  s.block(west-.073,east,18.334,18.639,north-.457,south-.219,cement,FORMED)
  for(let j=0;j<=12;j++){
    const u=west+.163+j*w/12
    s.box(u,15.918,north+.253,.577,5.047,.577,cement,FORMED)
    if(!f)continue
    s.box(u,14.502,north+.253,.593,.464,.596,'#989792')
    s.box(u,18.369,north+.273,.649,.329,.637,'#c1bcb3')
    if(j>6)continue
    s.box(u+2.718,18.273,-7.932,.139,.084,1.855,dark)
    s.box(u+2.718,18.227,-7.932,.096,.045,1.739,light,LIGHT)
    const x=u+1.293
    if(j>1&&j<6){
      s.box(x,15.979,returnGlass-.048,1.539,3.217,.153,'#65717a',ALUMINUM)
      s.box(x,15.979,returnGlass-.135,1.371,3.013,.081,'#515859',LOUVER)
      s.box(x+.534,15.478,returnGlass-.209,.043,.305,.078,steel)
      s.box(x,17.865,returnGlass-.129,.448,.113,.117,light,LIGHT)
    }
  }
  // Level one continues around the western corner behind the folds.
  s.block(west-.198,west+.043,12.524,18.387,north,foldStart,cement,FORMED)
  s.block(west,west+first,13.924,14.366,returnGlass,19.557,cement,FORMED)
  if(!f)return
  for(let i=0;i<4;i++){
    const v=-4.487+i*5.656
    s.box(west+2.629,16.298,v,.526,4.234,.527,cement,FORMED)
    s.box(west+1.825,15.1,v,.991,.132,3.539,stone,WOOD)
    s.box(west+1.825,18.199,v,.113,.071,2.772,light,LIGHT)
  }
}

export function officeWalls(s:Section,f?:Section){
  const w=annexRight-annexLeft,d=annexFace-annexBack
  curtain(s.turn(annexLeft,annexBack,Math.PI/2),f?.turn(annexLeft,annexBack,Math.PI/2),-21.641-annexBack,9,1,6,'fin')
  curtain(s.turn(annexRight,annexBack,Math.PI),f?.turn(annexRight,annexBack,Math.PI),w,17,1,6,'office')
  curtain(s.turn(annexRight,-18.586,-Math.PI/2),f?.turn(annexRight,-18.586,-Math.PI/2),-18.586-annexBack,11,1,6,'fin')
  curtain(s.turn(links[0],annexFace),f?.turn(links[0],annexFace),links[3]-links[0],13,1,6,'office')
  s.block(annexLeft+.067,annexRight-.462,11.116,18.611,annexBack+.127,annexFace,stone,SANDSTONE)
  const w1=s.turn(annexLeft,annexBack,Math.PI/2)
  w1.face(0,8.921,14.371,18.542,.062,glass,GLASS,6)
  w1.block(8.921,d,14.367,18.568,-.449,.082,stone,SANDSTONE)
  w1.box(d*.5,18.487,.094,d+.052,.283,.714,cement,FORMED)
  s.box((annexLeft+annexRight)*.5,18.409,annexBack,w+.095,.532,.969,cement,FORMED)
  s.box(annexRight,18.476,(annexFace+annexBack)*.5,.712,.346,d+.363,cement,FORMED)
}
