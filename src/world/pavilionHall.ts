import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {
  GLASS,MEMBRANE,ALUMINUM,WOOD,FORMED,TERRAZZO,CONCRETE,LIGHT,COATED_GLASS,LOUVER,type XYZ,
} from './mesh'
import {
  front,first,second,third,levels,ellipse,upperOval,neck,framePosts,stone,
  wall,iron,silver,ink,steel,light,glass,aqua,white,smoke,timber,ash,plinth,concrete,
} from './pavilionPlan'

function lobby(s:Section,film:Section|undefined,u:number,end:number,y:number,t:number,v:number,n:number,doors:number[]){
  const w=(end-u)/n
  if(!film){
    s.ribbon(u,end,y,t,v,n,glass,iron,.071,y+2.581)
    return
  }
  film.face(u,end,y,t,v-.031,aqua,GLASS,n)
  for(let k=0;k<=n;k++){
    s.box(u+k*w,(y+t)*.5,v,.072,t-y,.151,steel,ALUMINUM)
    s.box(u+k*w,(y+t)*.5,v+.089,.059,t-y,.028,silver,ALUMINUM)
    if(k===n)continue
    const door=doors.includes(k),mid=u+(k+.5)*w
    if(door){
      s.box(mid,y+.149,v+.011,w-.063,.247,.173,'#8a938d',ALUMINUM)
      s.box(mid,y+1.127,v+.022,w-.073,.068,.168,silver,ALUMINUM)
      const x=mid+(doors.includes(k+1)?1:-1)*(w*.5-.162)
      s.pipe([x,y+.772,v+.209],[x,y+1.412,v+.209],.018,ink)
      for(const h of [y+.78,y+1.402])s.pipe([x,h,v+.067],[x,h,v+.209],.017,iron)
    }
  }
  for(const h of [y+.084,y+2.541,t-.046])s.box(.5*(u+end),h,v+.023,end-u,.091,.172,steel,ALUMINUM)
  if(t-y>3.67)s.box(.5*(u+end),t-.751,v+.014,end-u,.061,.129,steel,ALUMINUM)
}

function study(s:Section,film:Section|undefined,i:number,j:number){
  const a=framePosts[i],b=framePosts[i+1],w=b-a
  const x=(a+b)*.5,y=levels[j],h=levels[j+1]
  const top=j===2?16.264:h-.341
  const v=j===2?1.773:front
  const open=i===7||i===1||j===0
  if(j===2&&i<6){
    s.box(x,(top+y)*.5,v-.073,w,top-y,.243,ash,FORMED)
    s.ribbon(a+.346,b-.331,y+2.658,top-.171,v+.059,5,smoke,ink,.059,top-.762)
    s.box(x,y+.098,v+.032,w,.305,.196,concrete,FORMED)
    if(i===3||i===5)s.ribbon(a+.463,a+2.323,y+.094,y+2.563,v+.087,2,glass,steel,.058)
    return
  }
  if(!film){
    s.ribbon(a,b,y,top,v,5,glass,ink,.064,top-.679)
    s.box(x,top+.154,v-.101,w,.363,.312,steel)
    return
  }
  const left=a+.358,right=b-.383
  if(open)lobby(s,film,left,right,y,top,v,6,i===7?[4,5]:i===1?[0,1]:[2,3])
  else{
    film.face(left,right,y+.079,top,v-.032,glass,COATED_GLASS,6)
    for(let k=0;k<=6;k++)s.box(left+(right-left)*k/6,.5*(y+top),v,.063,top-y,.126,iron)
    for(const t of [y+.068,y+1.074,top-.774])s.box(x,t,v,w-.669,.074,.144,steel)
  }
  for(const u of [a+.171,b-.186])s.box(u,(top+y)*.5,v-.161,.408,top-y,.421,ash,FORMED)
  s.box(x,top+.177,v-.135,w,.381,.373,steel,ALUMINUM)
  s.box(x,y-.135,v-3.444,w,.311,6.863,ash,TERRAZZO)
  s.box(x,top-.082,v-3.382,w,.149,6.81,white,CONCRETE)
  s.box(x,(top+y)*.5,v-6.707,w,top-y,.229,'#b2a696')
  for(let j=0;j<3;j++){
    const u=x+w*(j-1)*.313
    s.box(u,top-.248,v-3.512,.123,.079,3.68,light,LIGHT)
    if(j!==1)s.box(u,y+.073,v-5.911,.637,.15,.852,timber,WOOD)
  }
  s.ribbon(x-1.627,x+1.627,y+.065,top-.691,v-6.547,3,smoke,iron,.069,y+2.277)
  if(i===1||i===4||i===6){
    const p=i===1?a+1.337:b-1.761
    s.box(p,y+.431,v-2.191,2.376,.887,.641,timber,WOOD)
    s.box(p,y+.924,v-2.192,2.54,.055,.816,'#d0c4a4')
    s.box(p+.428,y+1.285,v-2.233,.547,.642,.068,iron)
  }
}

// A transparent two-level neck joins the straight gallery to the two
// lecture halls. The exterior walls aim at the tangent of the oval.
function link(s:Section,f:Section|undefined,text?:Inscriptions){
  const g=s.g
  const a:XYZ=[-19.071,0,front],b:XYZ=[13.211,0,front]
  const l=ellipse(Math.PI-neck),r=ellipse(neck)
  const c:XYZ=[r[0],0,r[1]],d:XYZ=[l[0],0,l[1]]
  const p=(pt:XYZ,y:number)=>s.at(pt[0],y,pt[2])
  for(const [y,top] of [[first,second],[second,third]]){
    g.quad(p(a,y),p(d,y),p(c,y),p(b,y),'#b1a897',TERRAZZO)
    g.mapUV(a[0],a[2],d[0],d[2],c[0],c[2],b[0],b[2])
    g.quad(p(a,top-.297),p(b,top-.297),p(c,top-.297),p(d,top-.297),wall,FORMED)
    for(const x of [-14.432,-10.905,-7.19,-3.818,.685,4.504,8.254]){
      s.box(x,top-.396,1.694,.147,.083,2.781,light,LIGHT)
    }
  }
  // The neck has its own low roof below the screen. The returns at
  // 12.12 m continue past the gallery until they hit the upper oval.
  const rim:XYZ[]=[[-17.777,0,4.158],[-15.212,0,9.545],[9.193,0,9.545],[11.79,0,4.158]]
  const pt=(i:number,h:number)=>p(rim[i],h)
  g.quad(pt(0,12.096),pt(1,12.154),pt(2,12.154),pt(3,12.096),'#c3c0b0',MEMBRANE)
  for(const [a,b]of [[0,1],[1,2],[2,3],[3,0]]){
    g.quad(pt(a,third-.183),pt(b,third-.183),pt(b,12.174),pt(a,12.174),steel,ALUMINUM)
    s.run(rim[a][0],rim[a][2],rim[b][0],rim[b][2],12.186,.197,.063,silver,ALUMINUM)
  }
  g.quad(p(a,third-.007),p(d,third-.007),p(c,third-.007),p(b,third-.007),ash,TERRAZZO)
  g.mapUV(a[0],a[2],d[0],d[2],c[0],c[2],b[0],b[2])
  for(const [A,B] of [[c,b],[a,d]]){
    const x=B[0]-A[0],z=B[2]-A[2],w=Math.hypot(x,z),theta=Math.atan2(z,x)
    const face=s.turn(A[0],A[2],theta)
    const film=f?.turn(A[0],A[2],theta)
    lobby(face,film,0,w,first,second-.311,0,7,[3,4])
    lobby(face,film,0,w,second,third-.312,0,7,[2,3])
    for(const h of [first,second,third]){
      face.box(w*.5,h-.188,-.122,w+.105,.339,.405,steel,ALUMINUM)
      face.box(w*.5,h-.042,.08,w+.095,.066,.077,silver,ALUMINUM)
    }
    for(const x of [0,w])face.box(x,(third+first)*.5,-.021,.182,third-first,.216,steel)
    if(text){
      face.box(w*.562,first+2.894,.091,3.842,.486,.111,ink)
      text.put(face.at(w*.562,first+2.894,.161),face.grid.angle,'ANTEATER LEARNING PAVILION',3.55,.218,'#e2e1d9')
    }
  }
  // Stair and lift core, visible through the two pairs of doors.
  s.block(-6.599,2.027,first,third,-6.714,-.886,'#ae9c84',FORMED)
  for(const y of [first,second])for(const x of [-5.334,-2.873,-.415]){
    s.box(x,y+1.243,-.83,2.109,2.486,.174,ink)
    for(const j of [-1,1])s.box(x+j*.458,y+1.193,-.716,.891,2.377,.108,steel,ALUMINUM)
  }
  for(const u of [-10.943,4.866]){
    s.box(u,4.283,3.953,1.633,4.782,1.455,ash,FORMED)
    s.box(u,4.556,3.13,1.301,.747,.196,iron,LOUVER)
  }
  const upper=upperOval(neck)
  const q=s.turn(upper[0]-.603,upper[1]-1.614,-.416)
  q.box(0,9.036,0,1.438,4.22,.396,concrete)
}

export function classroomGallery(s:Section,f:Section|undefined,text?:Inscriptions){
  for(let i=1;i<framePosts.length-1;i++){
    for(let j=0;j<3;j++)study(s,f,i,j)
  }
  // Concrete cheeks support the inset gallery on level three.
  s.block(-21.801,-21.561,third-.221,16.39,front,1.9,ash,FORMED)
  for(const x of [-21.646,36.248])s.box(x,9.123,front,.47,14.677,.48,steel,ALUMINUM)
  s.box(-1.51,first-.328,front-.159,52.81,.655,.285,plinth)
  // The third-floor strip is set back from the parapet. Continue
  // the slab under it right across the two long bays at the stairs.
  s.block(-21.619,19.123,third-.289,third,front-.244,1.647,stone,FORMED)
  s.block(-31.366,31.113,16.384,16.573,-24.574,front,wall,FORMED)
  s.block(-29.516,31.113,16.384,16.573,front,1.746,wall,FORMED)
  link(s,f,text)
}
