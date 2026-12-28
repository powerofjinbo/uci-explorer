import type {Section} from './construction'
import {ALUMINUM,CONCRETE,LOUVER,MEMBRANE,ROOF} from './mesh'
import type {XY} from './surveySites'
import {downlight,fascia,steel,waffle} from './artStudioConcrete'
import {eastEdge,edge,membrane,overpass,slab,throat,westEdge} from './artStudioPlan'

function duct(s:Section,l:number,r:number,n:number,f:number,h:number,detail:boolean){
  s.block(l,r,h-.793,h,n,f,'#c1c7c4',ALUMINUM)
  for(const u of [.16,.83]){
    const support=h-.766-membrane
    s.box(l+(r-l)*u,membrane+support/2,n+(f-n)*u,.094,support,.09,'#737873')
  }
  if(!detail)return
  const across=r-l>f-n
  const count=Math.floor((across?r-l:f-n)/1.22)
  for(let i=1;i<=count;i++){
    const x=across?l+i*1.22:(l+r)*.5,z=across?(n+f)*.5:n+i*1.22
    s.box(x,h-.397,z,across?.025:r-l+.03,.822,across?f-n+.03:.025,'#a2a9a7',ALUMINUM)
  }
}

function plant(s:Section,detail:boolean){
  for(const [x,v,h] of [[-9.29,-13.642,9.593],[-9.291,-6.216,9.552],[-9.158,2.968,9.581]]){
    s.box(x,8.812,v,1.694,.344,1.83,'#766e69',ROOF)
    s.box(x,(h+8.931)*.5,v,1.637,h-8.931,1.726,'#a5afac',LOUVER,1,4)
    s.box(x,h-.058,v,1.709,.116,1.787,'#d0d4d1',ALUMINUM)
    if(detail)for(const d of [-.647,-.353,0,.353,.647])s.box(x+d,h+.006,v,.017,.021,1.783,steel)
  }
  for(const [x,v] of [[-11.983,-17.349],[-11.989,-12.651],[-11.98,-3.574],[-11.987,1.015]]){
    s.post(x,membrane,v,.329,.092,'#958e82',10)
    s.post(x,membrane+.072,v,.192,.196,steel,10)
    s.post(x,membrane+.232,v,.291,.077,'#d6d9d1',10,.276,ALUMINUM)
  }
  duct(s,-12.119,-11.291,4.537,10.732,10.114,detail)
  duct(s,-11.293,-10.389,4.535,5.934,10.124,detail)
  duct(s,-11.291,-2.174,6.34,7.235,10.071,detail)
  duct(s,-11.291,-2.174,9.788,10.642,10.052,detail)
  duct(s,-2.174,-.466,5.691,12.15,10.459,detail)
  s.block(-10.762,-10.259,9.003,9.572,5.125,9.68,'#acb4ad',ALUMINUM)
  s.block(-10.264,-4.803,9.002,9.576,9.182,9.68,'#b2b9ae',ALUMINUM)
  // The three dark areas inside the perimeter have returns at the
  // membrane elevation. They are shadows cast by a raised louvre
  // screen, its steel frame and the two transmission ducts.
  for(const [x,z,angle,length] of [[-4.628,3.841,0,4.346],[-4.628,13.858,0,4.346],
    [-4.628,3.841,Math.PI/2,10.017]]){
    const t=s.turn(x,z,angle),count=Math.round(length/1.424)
    for(let i=0;i<=count;i++)t.box(i*length/count,9.805,0,.062,2.323,.069,'#818989',ALUMINUM)
    for(const h of [8.761,10.338,10.917])t.box(length/2,h,0,length,.074,.091,steel,ALUMINUM)
    if(!detail){
      t.box(length/2,9.748,0,length,2.177,.047,'#757979',LOUVER,count,12)
      continue
    }
    for(let j=0;j<15;j++){
      const y=8.83+j*.141
      t.box(length/2,y,.038,length,.083,.074,'#9ca5a2',ALUMINUM)
      t.box(length/2,y-.046,.072,length,.017,.059,'#737b7d',ALUMINUM)
    }
  }
  const rail=s.turn(.651,5.657,-Math.PI/2)
  for(const h of [9.048,9.389,9.715])rail.box(2.758,h,0,5.568,.046,.044,'#727b7c',ALUMINUM)
  for(let i=0;i<=4;i++)rail.post(i*1.379,8.635,0,.027,1.091,steel,6)
  if(detail){
    for(const x of [-11.489,-8.084,-6.605])s.post(x,8.633,11.266,.36,.392,'#bec0b9',10,.236,ALUMINUM)
    for(const z of [6.218,8.988,11.441])s.box(-1.303,8.969,z,1.634,.681,.069,'#878f91')
  }
}

export function studioRoof(s:Section,detail:boolean){
  const [n,f]=overpass,w=-21.776,X=westEdge,U=eastEdge,e=throat
  const shell:XY[]=[[X,-20.552],[U,-20.552],[U,n],[e,n],[e,f],[U,f],[U,20.151],
    [X,20.151],[X,f],[w,f],[w,n],[X,n]]
  // The west roof has a weathered russet coating. It continues over
  // the passage, ending at the pale membrane of the theatre.
  const coat='#ac7063'
  s.lid(X,U,-20.552,20.151,membrane,coat,MEMBRANE)
  s.lid(w,X,n,f,membrane,coat,MEMBRANE)
  s.lid(U,e,n,f,membrane,'#ab796d',MEMBRANE)
  fascia(s,shell,slab,membrane,edge,detail)
  waffle(s,w,X,n,f,detail)
  waffle(s,X,U,n,20.151,detail)
  waffle(s,U,e,n,f,detail)
  waffle(s,X,U,-20.552,-17.372,detail)
  waffle(s,X,U,-17.372,n,false)
  if(detail){
    for(const x of [-18.412,-15.891,-7.114,-3.62,2.144,11.71])downlight(s,x,8.938)
    for(const x of [-9.588,-4.085])for(const z of [13.67,17.44])downlight(s,x,z)
    for(const z of [-16.782,-9.187,-1.894,4.246,14.857])s.box(-5.928,membrane+.003,z,13.294,.006,.024,'#966457',CONCRETE)
  }
  plant(s,detail)
}
