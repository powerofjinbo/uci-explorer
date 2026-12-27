import type {Section} from './construction'
import {pier,type Inscriptions} from './craft'
import {ALUMINUM,CONCRETE,FORMED,LIGHT,SANDSTONE,type XYZ} from './mesh'
import {socialGrid,plan,type XY} from './surveySites'
import {access,accessEnd,accessFoot,across,back,east,edge,first,flights,foot,front,guards,
  inner,north,risers,stairMouth,supports,walk,west} from './socialSite'
import {chalk,cream,floor,fog,grey,grout,iron,labU,labV,light,ninety,parapet,
  plusMinus,shade,white,zinc} from './socialPlan'

const slabBase=floor-.362,slabTint='#c0b6a4', thickness=.364

// Extrude a section up or down an incline. Each exposed side, including
// the soffit over the lower pedestrian court, is a receiving surface.
export function incline(s:Section,a:number,b:number,z:number,v:number,y:number,h:number,
  depth:number,tint:string,mode=0){
  const {at,g}=s
  const low:XYZ[]=[at(a,y-depth,z),at(a,y-depth,v),at(b,h-depth,v),at(b,h-depth,z)]
  const top:XYZ[]=[at(a,y,z),at(a,y,v),at(b,h,v),at(b,h,z)]
  g.quad(top[0],top[1],top[2],top[3],tint,mode)
  g.quad(low[3],low[2],low[1],low[0],tint,mode)
  for(let i=0;i<4;i++){
    const k=(i+1)%4
    g.quad(top[i],low[i],low[k],top[k],tint,mode)
  }
}
function pavement(s:Section,a:number,b:number,z:number,v:number){
  const {at,g}=s
  s.lid(a,b,z,v,floor,slabTint,CONCRETE)
  g.mapUV(a,z,a,v,b,v,b,z)
  g.quad(at(b,slabBase,z),at(b,slabBase,v),at(a,slabBase,v),at(a,slabBase,z),cream,FORMED)
}
function promenades(s:Section){
  // Rectangular rings with a deeper reveal at the stair towers and
  // entrance glazing. The two long side decks cross over the lower paths.
  pavement(s,west,east,north,-8.136)
  pavement(s,west,east,8.136,edge)
  pavement(s,west,-28.325,-8.136,8.136)
  pavement(s,28.325,east,-8.136,8.136)
  pavement(s,walk,inner,edge,front)
  pavement(s,across,east,edge,front)
  pavement(s,walk,east,front,labV-15.436)
  pavement(s,walk,east,labV+15.436,back)
  pavement(s,walk,labU-12.079,labV-15.436,labV+15.436)
  pavement(s,labU+12.079,east,labV-15.436,labV+15.436)
  for(const sign of plusMinus){
    const x=sign===-1?-3.061:33.517
    s.block(x-.337,x+.337,9.627,slabBase+.018,10.002,45.141,cream,FORMED)
    s.box(x,9.663,27.371,.708,.129,34.964,shade)
    for(let i=0;i<5;i++){
      const v=15.245+6.096*i
      const u=x+1.343*sign
      s.post(u,slabBase-.068,v,.214,.077,grey,12)
      s.post(u,slabBase-.092,v,.168,.031,light,12,.168,LIGHT)
    }
  }
  for(const [u,v] of supports){
    const q=s.turn(u,v)
    pier(q.g,q.at,0,[[5.501,.691,-.346,.346],[9.332,.691,-.346,.346],
      [9.647,.847,-.424,.424],[10.341,1.586,-.793,.793],[slabBase+.036,1.586,-.793,.793]],white)
    q.box(0,6.568,0,.723,.28,.722,fog,FORMED)
  }
  for(const [a,b,z] of [[-35.171,34.807,10.052],[-4.257,34.282,44.597]]){
    s.block(a,b,9.942,slabBase+.028,z-.214,z+.214,cream,FORMED)
    for(let u=a+2.518;u<b-1.54;u+=6.096){
      s.post(u,slabBase-.041,z+.917,.144,.053,grey,9)
      s.post(u,slabBase-.053,z+.917,.113,.029,light,9,.113,LIGHT)
    }
  }
  // Shallow ribs support the cantilever past each beam. Their tapered
  // ends stop short of the continuous outer reveal.
  for(const [a,b,c,d]of guards){
    const t=s.turn(a,b,Math.atan2(d-b,c-a))
    const span=Math.hypot(c-a,d-b)
    for(let u=2.73;u<span-1.54;u+=6.096){
      pier(t.g,t.at,u,[[10.027,.268,-2.841,-.522],[slabBase+.036,.464,-2.841,-.084]],cream)
    }
  }
}

function guard(s:Section,span:number){
  const mid=span*.5,head=parapet-.126
  s.block(0,span,slabBase-.028,floor-.032,-.235,.019,cream,FORMED)
  s.block(0,span,floor-.049,floor+.736,-.211,.022,white,SANDSTONE)
  s.box(mid,floor-.04,.025,span,.017,.01,grout)
  s.box(mid,floor+.736,-.083,span,.041,.246,chalk)
  s.box(mid,head+.068,-.015,span,.137,.306,chalk,SANDSTONE)
  s.box(mid,head-.004,-.021,span,.023,.247,shade)
  const count=Math.max(1,Math.round(span/1.522)),size=span/count
  for(let i=0;i<count;i++){
    const u=(i+.5)*size
    pier(s.g,s.at,u,[[floor+.464,.14,-.166,.071],[floor+.693,.203,-.181,.094],
                    [head+.012,.272,-.151,.129]],chalk)
    if(i>0&&i%2===0){
      s.face(i*size-.009,i*size+.009,slabBase,floor+.733,.027,'#b7ae9d')
      s.box(i*size,parapet-.048,-.015,.012,.134,.315,'#beb5a7')
    }
  }
}

// The stair sides have narrow luminaires at tread height, a pipe return
// toward the steps and a second continuous sloping concrete handrail.
function stair(s:Section,[a,b]:XY){
  const d=(stairMouth-first)/risers,r=(floor-foot)/risers
  s.block(east,first,slabBase,floor,a,b,slabTint,CONCRETE)
  s.block(stairMouth,stairMouth+.552,foot-.432,foot-.007,a,b,slabTint,CONCRETE)
  incline(s,first,stairMouth,a,b,floor-.119,foot-.119,.294,cream,FORMED)
  for(let i=0;i<risers;i++){
    const x=first+i*d,y=floor-i*r
    s.block(x,x+d,y-.241,y,a+.083,b-.083,slabTint,CONCRETE)
    s.box(x+d-.052,y+.006,(a+b)*.5,.067,.013,b-a-.307,iron)
    s.box(x+d-.136,y+.005,(a+b)*.5,.013,.01,b-a-.31,grout)
    s.box(x+d-.012,y-.029,(a+b)*.5,.041,.052,b-a-.269,'#d5cdbf')
  }
  for(const sign of plusMinus){
    const v=sign<0?a:b
    const t=s.turn(0,v)
    const outside=sign*.174,inside=-sign*.195
    const ranges=[[east,first,floor,floor],[first,stairMouth,floor,foot],[stairMouth,43.753,foot,foot]]
    for(const [u,q,y,h] of ranges){
      incline(t,u,q,-.176,.176,y+.749,h+.749,1.151,white,SANDSTONE)
      incline(t,u,q,-.221,.221,y+1.117,h+1.117,.159,chalk)
      incline(t,u,q,outside-.009,outside+.009,y-.044,h-.044,.019,grout)
      incline(t,u,q,inside-.011,inside+.011,y+.724,h+.724,.041,cream)
      t.pipe([u,y+.879,-sign*.284],[q,h+.879,-sign*.284],.028,iron,7)
    }
    for(const u of [37.088,38.821,40.524,42.171,43.544]){
      const y=floor-Math.max(0,Math.min(risers,(u-first)/d))*r
      pier(t.g,t.at,u,[[y+.388,.124,-.205,.204],[y+.764,.219,-.218,.219],[y+1.025,.283,-.218,.224]],chalk)
      t.pipe([u,y+.689,inside],[u,y+.856,-sign*.284],.023,grey)
      if(u>first&&u<stairMouth){
        t.box(u,y+.316,-sign*.185,.309,.128,.072,grey)
        t.box(u,y+.308,-sign*.226,.232,.049,.027,light,LIGHT)
      }
    }
    t.pipe([43.753,foot+.88,-sign*.284],[43.753,foot+.715,-sign*.185],.027,iron)
    pier(t.g,t.at,43.692,[[foot-.306,.398,-.247,.237],[foot+.692,.321,-.23,.231],[foot+1.106,.229,-.206,.202]],white)
  }
}

function ramp(s:Section){
  const [a,b]=access
  incline(s,east,accessEnd,a,b,floor,accessFoot,thickness,slabTint,CONCRETE)
  for(const v of [a,b]){
    incline(s,east,accessEnd,v-.113,v+.113,floor+.738,accessFoot+.738,1.141,white,SANDSTONE)
    incline(s,east,accessEnd,v-.155,v+.155,parapet,accessFoot+1.098,.131,chalk)
    for(let j=0;j<=4;j++){
      const u=east+.286+j*1.477
      const y=floor+(accessFoot-floor)*(u-east)/(accessEnd-east)
      s.box(u,y+.852,v,.214,.342,.231,white)
    }
  }
}

function escape(s:Section){
  // Independent steel flight on the outside of the southeast core.
  // In this frame u increases along the stair toward the landing.
  const a=s.turn(33.591,7.859,-ninety)
  const y=13.886,run=4.814,n=18
  const plate='#a6a7a1',paint='#e4e4db'
  a.block(run,6.675,y-.164,y,-.056,1.499,plate,ALUMINUM)
  for(let k=0;k<n;k++){
    const low=k*run/n,q=floor+(k+1)*(y-floor)/n
    a.block(low,low+run/n+.01,q-.056,q,.065,1.43,plate,ALUMINUM)
    a.box(low+.015,q-.051,.747,.032,.091,1.381,white)
  }
  for(const v of [.053,1.43]){
    incline(a,0,run,v-.049,v+.049,floor+.126,y+.126,.322,plate,ALUMINUM)
    for(let i=0;i<=6;i++)a.post(run*i/6,floor-.038+(y-floor)*i/6,v,.031,1.059,paint,6)
    for(const h of [.141,.355,.576,.814,1.032]){
      a.pipe([0,floor+h,v],[run,y+h,v],.02,paint)
      a.pipe([run,y+h,v],[6.635,y+h,v],.02,paint)
      if(v>1)a.pipe([6.635,y+h,1.43],[6.635,y+h,.01],.02,paint)
    }
    a.post(6.635,y-.122,v,.034,1.151,paint,7)
  }
  for(const x of [run+.145,6.541]){
    a.box(x,13.714,.729,.115,.219,1.675,grey)
    a.pipe([x,12.454,0],[x,13.673,1.363],.051,zinc,5)
  }
}

export function socialDeck(s:Section){
  promenades(s)
  for(const [a,b,c,d]of guards)guard(s.turn(a,b,Math.atan2(d-b,c-a)),Math.hypot(c-a,d-b))
  for(const span of flights)stair(s,span)
  ramp(s)
  escape(s)
}
export function socialText(text:Inscriptions){
  {
    const [x,z]=plan(socialGrid,walk-.036,44.047)
    text.put([x,floor+.304,z],socialGrid.angle+ninety,'SOCIAL  SCIENCE  LAB',3.731,.25,'#393837')
  }
  for(const [v,label,width]of [[48.932,'SOCIAL  SCIENCE  LAB',3.576],
    [6.776,'SOCIAL  SCIENCE  TOWER',3.997]] as const){
    const [x,z]=plan(socialGrid,east+.038,v)
    text.put([x,floor+.312,z],socialGrid.angle-ninety,label,width,.238,'#393837')
  }
}
