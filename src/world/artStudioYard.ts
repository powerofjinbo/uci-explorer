import type {Section} from './construction'
import {ALUMINUM,CONCRETE,FORMED,LOUVER,MEMBRANE,SANDED,STANDING_SEAM} from './mesh'
import {beam,east,frame,lowRoof,louvres,north,putty,steel,stone} from './artStudioConcrete'
import {leaf,lights} from './artStudioOpenings'
import {floor,nixonFloor,terraceLip} from './artStudioPlan'

// The north annex stands on the same bearings as the older studios.
// A lower return screens the west service yard. Two high roofs wrap
// around the recessed equipment on the south-west corner.
export function northAnnex(s:Section,detail:boolean){
  s.block(32.082,46.617,-1.816,4.997,-29.793,-15.787,stone,CONCRETE)
  lowRoof(s,32.082,46.704,-29.864,-15.825,5.137,'#c9c9bf',.116)
  s.block(30.263,32.081,-1.451,3.635,-31.543,-20.689,putty,CONCRETE)
  s.block(32.081,43.735,-1.536,3.637,-31.543,-29.794,putty,CONCRETE)
  s.lid(30.263,43.735,-31.543,-29.794,3.639,'#b1aca3',MEMBRANE)
  s.block(27.729,32.083,-1.456,3.584,-20.711,-15.742,stone,CONCRETE)
  s.lid(27.729,32.083,-20.711,-15.742,3.593,'#b7b3ab',MEMBRANE)
  // Front of the lower connector, seen from the raised Nixon terrace.
  s.block(22.335,34.618,-1.593,5.021,-15.661,-11.859,putty,SANDED)
  s.block(34.612,38.145,-1.593,4.083,-15.661,-11.859,putty,SANDED)
  lowRoof(s,22.267,34.636,-15.742,-11.831,5.138,'#bcb8ae',.149)
  s.block(34.611,38.124,3.847,4.094,-15.738,-11.877,stone,CONCRETE)
  s.curb(34.608,38.224,-15.742,-11.831,4.062,5.228,putty,steel,.186)
  // The lower equipment deck behind this parapet is recessed by
  // about a metre. Three small cap returns are above the wall line.
  s.box(36.331,4.966,-13.938,1.032,1.787,1.414,'#8d908a',LOUVER,3,7)
  s.post(36.331,5.833,-13.938,.391,1.619,steel,12,.376,ALUMINUM)
  s.post(36.331,7.441,-13.938,.613,.158,'#919796',12,.533,ALUMINUM)
  s.post(36.331,7.568,-13.938,.241,.723,'#b5bbb7',10,.213,ALUMINUM)
  s.block(38.138,39.597,1.343,1.559,-15.606,-11.848,stone,CONCRETE)
  s.block(39.219,39.491,-1.369,5.263,-15.794,-12.526,putty,CONCRETE)
  const t=s.turn(0,-11.859)
  t.face(29.359,31.769,nixonFloor,4.773,.018,'#21272b')
  t.block(29.307,29.426,nixonFloor,4.837,.021,.426,beam,CONCRETE)
  t.block(29.392,31.864,4.719,4.853,.022,.424,stone,CONCRETE)
  t.block(29.384,31.784,nixonFloor-.057,nixonFloor+.013,.021,.447,'#8b8a7c')
  leaf(t,32.885,1.719,nixonFloor,2.226,detail,'#626b6e')
  const outside=s.turn(46.617,0,east)
  lights(outside,16.137,29.448,3.629,4.752,8,detail,'#455a65')
  leaf(outside,20.821,2.676,-1.098,2.893,detail,'#6a716f',true)
  leaf(outside,27.211,1.056,-1.121,2.238,detail,frame)
  const service=s.turn(0,-31.543,north)
  leaf(service,-38.613,2.226,floor,2.528,detail,'#787875',true)
  louvres(service,-33.348,2.326,.279,2.157,detail)
  louvres(s.turn(0,-15.787),42.146,3.025,1.35,2.512,detail)
  // Three sides of the outside maintenance compound. A low open
  // shelter at the west edge is visible in both sets of orthoimagery.
  s.block(22.224,30.263,-1.416,1.449,-31.485,-31.397,beam,FORMED,6,2)
  s.block(22.224,22.326,-1.416,1.453,-31.416,-17.134,beam,FORMED,1,2)
  s.block(22.224,22.318,-1.391,1.453,-17.134,-15.698,steel,LOUVER,1,8)
  s.lid(22.324,30.812,-31.402,-15.74,-1.076,'#b6aa91',CONCRETE)
  s.box(24.032,.446,-24.751,3.358,.148,6.249,'#c1c2b8',ALUMINUM)
  for(const x of [22.389,25.611])for(const z of [-27.771,-21.727])s.box(x,-.307,z,.067,1.516,.075,steel)
  for(const [l,r,n,v,h] of [[31.096,34.495,-20.287,-18.511,6.557],
    [31.082,34.529,-18.516,-17.057,6.029],[34.427,37.296,-19.966,-16.778,6.672]]){
    s.block(l,r,5.033,h-.066,n,v,'#808988',LOUVER,4,9)
    s.block(l-.018,r+.018,h-.066,h,n-.026,v+.026,'#b8bfbb',ALUMINUM)
    if(detail){
      for(const x of [l+.021,r-.021])s.box(x,5.596,v+.037,.057,h-5.114,.061,'#aeb8b4',ALUMINUM)
      for(const z of [n+.079,v-.079])s.box((l+r)*.5,h+.012,z,r-l,.029,.037,'#8e948e',ALUMINUM)
    }
  }
  s.curb(33.267,39.923,-22.477,-15.756,5.129,6.606,'#b3b5ac','#d1cfc2',.143)
  for(const x of [23.726,32.797]){
    s.post(x,5.141,-14.113,.487,1.183,'#828989',12,.379,ALUMINUM)
    s.post(x,6.252,-14.113,.526,.217,'#b6bbb8',12,.497,ALUMINUM)
  }
  if(!detail)return
  for(const z of [-21.697,-20.876,-17.82,-16.465]){
    s.pipe([33.343,5.151,z],[33.343,6.715,z],.034,steel)
    s.pipe([39.846,5.151,z],[39.846,6.715,z],.034,steel)
  }
  for(const z of [-30.175,-28.867,-26.277,-22.612]){
    s.box(24.491,-.595,z,1.863,.863,.831,'#848884',LOUVER,2,4)
    s.box(24.491,-.134,z,1.932,.073,.875,'#b1b3a9',ALUMINUM)
  }
  for(const x of [23.282,24.959])s.pipe([x,5.131,-13.419],[x,6.711,-13.419],.072,steel)
  t.box(34.378,3.684,.093,.367,.754,.169,'#8a4841')
  t.box(34.378,3.684,.186,.252,.624,.021,'#483b38')
  t.pipe([26.31,4.947,.113],[34.852,4.947,.113],.026,steel)
  for(const x of [27.156,29.316,31.71,34.64])t.box(x,4.932,.076,.038,.132,.118,steel)
  s.block(terraceLip-.099,terraceLip,nixonFloor+.981,nixonFloor+1.099,-11.895,1.472,putty,CONCRETE)
}

function shed(s:Section,l:number,r:number,n:number,f:number,a:number,b:number,y:number,tint:string,detail:boolean){
  const p=s.at
  s.g.quad(p(l,a,n),p(l,a,f),p(r,b,f),p(r,b,n),tint,STANDING_SEAM,(r-l)/.391,f-n)
  s.g.quad(p(l,y,f),p(r,y,f),p(r,b,f),p(l,a,f),stone,CONCRETE)
  s.g.quad(p(r,y,n),p(l,y,n),p(l,a,n),p(r,b,n),stone,CONCRETE)
  s.g.quad(p(l,y,n),p(l,y,f),p(l,a,f),p(l,a,n),stone,CONCRETE)
  s.g.quad(p(r,y,f),p(r,y,n),p(r,b,n),p(r,b,f),stone,CONCRETE)
  if(!detail)return
  for(const z of [n,f])s.pipe([l,a,z],[r,b,z],.048,steel)
}

export function sculptureSheds(s:Section,detail:boolean){
  const pale='#b8b7ac'
  s.block(28.014,34.337,-1.683,5.201,1.382,13.621,putty,SANDED)
  s.block(34.307,39.386,-1.691,4.831,8.308,13.601,stone,CONCRETE)
  shed(s,28.243,31.183,1.427,4.327,6.801,7.379,5.191,'#a58a77',detail)
  shed(s,31.183,34.489,1.427,4.327,7.379,6.771,5.191,'#b0967c',detail)
  shed(s,28.261,34.461,4.327,13.716,6.233,5.382,5.098,pale,detail)
  shed(s,34.461,36.783,8.267,13.716,5.382,5.078,4.81,pale,detail)
  shed(s,36.783,39.479,8.267,13.716,5.078,5.078,4.81,pale,detail)
  // The faceted hood is quite distinct from the shallow mono-pitch
  // roof under it. Its tip runs parallel to the long theatre wall.
  const p=s.at,L=28.339,R=30.788,X=29.701
  for(const [start,z,end,h] of [[6.008,7.681,8.404,8.401],[8.404,9.042,10.864,8.629]]){
    const a=p(L,6.913,start),b=p(L,6.913,end)
    const c=p(R,6.832,end),d=p(R,6.832,start),e=p(X,h,z)
    s.block(L,R,5.825,6.855,start,end,'#888880',LOUVER,2,6)
    for(const [u,v,tint] of [[a,b,'#b0aca2'],[b,c,'#8b9290'],[c,d,'#878b86'],[d,a,'#a7a8a1']] as const)
      s.g.tri(u,v,e,tint,ALUMINUM)
    if(detail){
      s.pipe([L,6.918,start],[X,h+.009,z],.037,steel)
      s.pipe([R,6.838,start],[X,h+.009,z],.037,steel)
    }
  }
  s.block(28.254,29.718,5.927,7.766,10.851,13.828,'#999d99',ALUMINUM)
  s.block(28.244,29.731,7.754,7.807,10.83,13.857,'#b4b5ae',ALUMINUM)
  s.block(28.116,29.781,2.256,2.518,14.327,17.297,beam,CONCRETE)
  s.block(28.117,29.788,6.548,6.792,14.314,17.31,stone,CONCRETE)
  s.box(29.678,3.057,15.807,.151,1.076,2.987,putty,CONCRETE)
  for(const z of [14.392,17.218])s.box(29.671,4.49,z,.161,4.141,.173,stone,CONCRETE)
  s.block(34.315,38.603,-1.624,1.547,1.574,8.307,stone,CONCRETE)
  shed(s,34.489,38.656,1.52,8.267,1.682,1.56,1.492,'#aeb3b0',detail)
  leaf(s.turn(38.603,0,east),-4.883,2.391,-1.292,2.46,detail,'#595f5f',true)
  leaf(s.turn(39.386,0,east),-10.78,1.034,-1.367,2.273,detail)
  louvres(s.turn(39.386,0,east),-11.047,3.331,2.648,1.276,detail)
  lights(s.turn(0,13.621),29.628,34.21,3.307,4.973,3,detail,'#576963')
  s.block(28.001,34.447,-1.444,8.536,19.424,19.743,stone,CONCRETE)
  s.box(31.219,8.583,19.582,6.512,.097,.346,'#b2b0a7',ALUMINUM)
  if(detail){
    louvres(s.turn(0,19.743),32.147,3.821,-.882,1.814,detail)
    for(const x of [29.932,33.515])s.box(x,3.573,19.394,.178,9.872,.215,stone)
    for(const z of [2.173,7.841])s.pipe([38.656,-1.288,z],[38.656,1.569,z],.049,steel)
  }
}
