import {croulGrid as frame} from './surveySites'

// Each row gives the four edges of one pair, measured along the
// walk. The western bays narrow at the ISEB crossings. A regular grid
// would put the last two motifs in the middle of those crossings.
export const ringPairs=[
  [-60.92,-58.81,-58.23,-56.08],[-51.83,-50,-49.41,-47.66],
  [-43.29,-41.5,-40.87,-39.08],[-34.71,-32.64,-32.02,-30.03],
  [-25,-23.4,-22.85,-20.59],[-16.38,-14.31,-13.76,-11.53],
  [-7.25,-5.11,-4.48,-2.46],[1.95,3.92,4.64,6.74],
  [11.02,13.12,13.75,15.85],[20.72,22.7,23.45,25.47],
]
// Select the two insets in at most four comparisons per fragment.
function bay(lo:number,hi:number):string{
  if(hi===lo+1)return 'vec4('+ringPairs[lo].map(x=>x.toFixed(2)).join(',')+')'
  const mid=(lo+hi)>>1
  const cut=(ringPairs[mid-1][3]+ringPairs[mid][0])*.5
  return '(x<'+cut.toFixed(3)+'?'+bay(lo,mid)+':'+bay(mid,hi)+')'
}

// The two walks have different pour sizes. On the west the small paired
// panels stop short of the two ends of the walk. On the east a continuous
// strip of pale concrete cuts through the grid. Work in metres throughout
// so the narrow saw cuts retain their width when the camera pulls back.
export const ringFinish=`
vec2 toCroul(vec2 pt){
  vec2 axis=vec2(${frame.c},${frame.s});
  vec2 p=pt-vec2(${frame.x},${frame.z});
  return vec2(dot(p,axis),dot(p,vec2(-axis.y,axis.x)));
}
vec4 pairEdges(float x){
  return ${bay(0,ringPairs.length)};
}
vec3 ringTint(vec3 col,vec2 p,vec2 foot,float stain,float wear){
  vec2 centre=vec2(38.956,38.878);
  vec2 delta=p-centre;
  vec2 grid=floor(delta/6.096+.5);
  vec2 d=abs(delta-6.096*grid);
  float warm=1.-smoothstep(1.817-.5*foot.x,1.837+.5*foot.x,d.x);
  warm*=1.-smoothstep(1.817-.5*foot.y,1.837+.5*foot.y,d.y);
  bool lane=p.x<35.908&&abs(delta.y)<3.048;
  bool field=(p.x>29.812&&p.y>29.734||p.x>35.908&&p.y>19.)&&!lane;
  if(field){
    float fade=clamp(1.037-.534*wear+.292*(stain-.48),.413,1.);
    // The older field is browner than the replacement concrete. The
    // stain in its squares takes out mostly green and blue.
    vec3 tint=vec3(.742,.507,.436)+.058*(hash21(grid)-.5);
    col*=mix(vec3(.868,.824,.748),tint,warm*fade);
    vec2 groove=abs(d-1.829);
    vec2 line=1.-smoothstep(vec2(.0),.009+.55*foot,groove);
    col*=1.-.31*max(line.x,line.y)*step(max(d.x,d.y),1.834);
    // Pale sealant fills most expansion joints midway between squares.
    vec2 seal=1.-smoothstep(vec2(.007),.009+foot,3.048-d);
    seal*=min(vec2(1.),.016/max(foot,vec2(.0005)));
    vec2 cell=floor(delta/6.096);
    seal*=step(vec2(.27),vec2(hash21(vec2(cell.x,grid.y)),hash21(vec2(grid.x,cell.y)+17.)));
    col=mix(col,vec3(.655,.627,.566),.78*max(seal.x,seal.y));
  }else{
    col*=vec3(1.129,1.136,1.16);
    if(lane){
      vec4 edges=pairEdges(p.x);
      vec2 dist=max(edges.xz-p.x,p.x-edges.yw);
      vec2 m=vec2(min(dist.x,dist.y),abs(delta.y)-.915);
      vec2 inside=1.-smoothstep(-.011-foot*.5,.011+foot*.5,m);
      // The western pairs have faded to rose in the 2026 orthophoto.
      // Those next to the entrance keep their deeper oxide red.
      float faded=1.-smoothstep(-9.,12.,p.x);
      col*=mix(vec3(1.),vec3(.54,.217,.206),inside.x*inside.y*(1.-.16*wear-.17*faded));
    }
  }
  return col*(.926+.143*stain+.093*(wear-.5));
}`
