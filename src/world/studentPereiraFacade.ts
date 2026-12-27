import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,BUFF_BLOCK,GLAZED_TILE,SANDED} from './mesh'
import {conferenceFloor as floor} from './studentMainPlan'
import {check,straw,cream,bronze,pale,reveal} from './studentDetails'
import {shopfront} from './studentStorefront'

const metal='#223364',haze='#38525b',rust='#97614b',stucco='#c8976b'
const sand='#cea87d',dark='#5c342b',band='#ae8165',stone='#bba186'
const crown=4.531

function cornice(s:Section,w:number,y:number){
  s.box(.5*w,y-.05,-.121,w+.045,.1,.275,'#66534c',ALUMINUM)
  s.box(.5*w,y-.147,-.104,w,.104,.227,band,SANDED)
}

function base(s:Section,a:number,b:number){
  s.block(a,b,-8.443,floor+.724,-.426,0,stone,BUFF_BLOCK)
  s.block(a,b,floor+.724,.334,-.394,0,straw,BUFF_BLOCK)
  for(const q of [floor+.74,floor+1.874])
    s.box((a+b)*.5,q,.011,b-a,.088,.027,dark,GLAZED_TILE)
}

// The conference lobby is on the street grade at the landing, one
// storey below the upper gallery. Its lintel sits below a pair of lights.
function conference(s:Section,w:number,detail:boolean,text?:Inscriptions){
  const doorA=.926,doorB=7.424
  const head=-2.869
  base(s,0,doorA)
  base(s,doorB,w)
  s.block(doorA,doorB,-8.281,floor-.013,-.527,0,stone,BUFF_BLOCK)
  s.block(doorA,doorB,head,.334,-.365,0,straw,BUFF_BLOCK)
  s.box(w/2,.346,-.134,w,.091,.318,stone)
  reveal(s,doorA,doorB,floor,head,.482,straw)
  shopfront(s,doorA,doorB,floor,head,-.484,6,detail,2,metal)
  check(s,doorA,doorB,head+.015)
  if(detail)text?.put(s.at(4.207,head-.172,-.367),s.grid.angle,'CONFERENCE CENTER',2.74,.164,cream)
  const openings=[2.047,4.936]
  let edge=0
  for(const u of openings){
    const a=u-.655,b=u+.655
    s.block(edge,a,.338,2.733,-.347,0,stucco,SANDED)
    s.block(a,b,.337,.493,-.347,0,stone,SANDED)
    reveal(s,a,b,.49,2.734,.184,sand)
    s.ribbon(a,b,.49,2.733,-.184,3,haze,metal,.051,2.159)
    s.box(u,2.737,.013,b-a+.13,.143,.083,pale,ALUMINUM)
    edge=b
  }
  s.block(edge,w,.337,2.74,-.326,0,stucco,SANDED)
  s.block(0,w,2.731,4.119,-.316,0,stucco,SANDED)
  cornice(s,w,4.119)
}

// The three tall slit windows have paired indigo corner tiles. Their
// actual spacing is independent of the elevator face above the roof.
function shaft(s:Section,w:number,detail:boolean){
  const sill=-3.04,head=2.439
  let last=0
  s.block(0,w,-7.94,-4.977,-.41,0,stone,BUFF_BLOCK)
  s.block(0,w,-4.977,sill,-.39,0,sand,SANDED)
  for(const x of [4.824,9.435,13.878]){
    const a=x-.345,b=x+.345
    s.block(last,a,sill,head,-.346,0,sand,SANDED)
    reveal(s,a,b,sill,head,.179,stone)
    s.ribbon(a,b,sill,head,-.181,1,'#263e4d',metal,.047,-1.456)
    s.box(x,sill-.017,-.059,.828,.096,.19,bronze,ALUMINUM)
    if(detail){
      for(const k of [-1,1])for(const [d,h] of [[.613,2.146],[.941,2.479]])
        s.box(x+k*d,h,.013,.158,.157,.031,metal,GLAZED_TILE)
    }
    last=b
  }
  s.block(last,w,sill,head,-.347,0,sand,SANDED)
  s.block(0,w,head,crown,-.385,0,sand,SANDED)
  cornice(s,w,crown)
  if(!detail)return
  for(const x of [1.776,3.859,4.435,5.186,5.769,8.427,9.029,9.847,10.446,12.897,13.479,14.254,14.892]){
    const y=x===1.776||x===8.427||x===12.897?4.34:2.714
    s.box(x,(y-4.981)/2,.004,.016,y+4.98,.014,band)
  }
  for(const y of [3.738,2.714,-3.121,-4.966])
    s.box(w*.5,y,.013,w,.022,.022,band)
  for(const [a,b] of [[0,4.43],[5.239,9.028],[9.846,13.465],[14.274,w]]){
    for(const y of [1.785,2.014,2.248])s.box(.5*(a+b),y,.012,b-a,.017,.022,band)
  }
}

function front(s:Section,w:number,visitor:boolean,detail:boolean,text?:Inscriptions){
  const a=visitor?.652:.947,b=w-(visitor?.64:1.124)
  const high=visitor?4.652:4.595
  const doorTop=-1.644,top=2.328
  base(s,0,a)
  base(s,b,w)
  for(const [l,r] of [[0,a],[b,w]]){
    s.block(l,r,.334,top,-.59,0,stucco,SANDED)
    s.box((l+r)*.5,.331,-.278,r-l,.142,.593,stone,BUFF_BLOCK)
  }
  s.block(a,b,-8.362,floor-.016,-.535,0,stone,BUFF_BLOCK)
  s.block(0,w,top,high,-.569,0,stucco,SANDED)
  cornice(s,w,high)
  const depth=visitor?.381:.554
  reveal(s,a,b,floor,top,depth,rust)
  const z=-depth
  const n=4
  shopfront(s,a,b,floor,doorTop,z,n,detail,visitor?-1:1,metal,2.198)
  s.box((a+b)/2,doorTop,z+.047,b-a,.371,.197,metal,ALUMINUM)
  s.ribbon(a,b,doorTop+.169,top,z,n,'#3a5961',metal,.094,.752)
  for(let j=0;j<=n;j++){
    const u=a+(b-a)*j/n
    s.box(u,(top+floor)*.5,z+.129,.106,top-floor,.124,metal,ALUMINUM)
    if(detail)s.box(u-.019,(top+floor)*.5,z+.193,.013,top-floor,.009,'#546899',ALUMINUM)
  }
  if(visitor)text?.put(s.at(w/2,doorTop,z+.169),s.grid.angle,'VISITOR CENTER',2.065,.188,cream)
  if(!detail)return
  for(const u of [a,b]){
    s.box(u,doorTop,z*.5,.179,.394,-z+.091,metal,ALUMINUM)
    s.box(u,floor+1.316,z*.57,.137,.092,-z-.034,dark)
  }
  if(!visitor){
    for(const j of [0,1,2,3]){
      const x=a+(b-a)*(j+.5)/4
      s.box(x,2.117,z+.022,(b-a)/4-.107,.353,.078,'#bcc3ad')
    }
    s.box(w-.386,-4.796,.01,.137,.133,.023,cream,GLAZED_TILE)
  }
}

function capReturn(s:Section,w:number,height:number,full:boolean){
  if(full)base(s,0,w)
  else s.block(0,w,-7.367,.33,-.413,0,sand,SANDED)
  s.block(0,w,.332,height,-.444,0,full?stucco:sand,SANDED)
  cornice(s,w,height)
}

export function pereiraFacade(s:Section,i:number,w:number,detail:boolean,text?:Inscriptions){
  switch(i){
    case 3:conference(s,w,detail,text);break
    case 4:capReturn(s,w,crown,false);break
    case 5:shaft(s,w,detail);break
    case 6:capReturn(s,w,4.595,true);break
    case 7:front(s,w,false,detail,text);break
    case 8:capReturn(s,w,4.652,true);break
    case 9:front(s,w,true,detail,text);break
    case 10:capReturn(s,w,4.665,true);break
  }
}
