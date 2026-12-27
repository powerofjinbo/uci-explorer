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
const vec2 ringCentre=vec2(38.956,38.878);
bool ringLane(vec2 p){
  return p.x<35.908&&abs(p.y-ringCentre.y)<3.048;
}
bool oldMall(vec2 p){
  return (p.x>29.812&&p.y>29.734||p.x>35.908&&p.y>19.)&&!ringLane(p);
}
// Two fissures cross the approach in the wide reference. Their coarse
// paths are registered to the four corners of the first 12-foot inset.
// Vary width and direction at the scale of exposed chips, then integrate
// the narrow line over the pixel footprint to avoid shimmer in motion.
float repairTrace(vec2 p,vec2 foot){
  if(abs(p.x-.25)>1.1||p.y< -7.6||p.y>4.1)return 0.;
  float a=.09-.385*smoothstep(1.23,2.79,p.y);
  float b=.83-.331*smoothstep(1.32,3.13,-p.y)-.58*smoothstep(2.94,6.13,-p.y);
  vec3 noise=texture2D(noiseMap,p*.094).rgb-.5;
  vec2 delta=vec2(a,b)+noise.rg*.146+.042*noise.br;
  vec2 endFade=vec2(smoothstep(.57,1.42,p.y)*(1.-smoothstep(3.33,4.09,p.y)),
    smoothstep(-7.53,-5.77,p.y)*(1.-smoothstep(.08,.59,p.y)));
  float fw=max(.001,foot.x+.24*foot.y);
  vec2 w=vec2(.004,.005)+.005*noise.gb;
  vec2 line=clamp((min(delta+w,p.x+.5*fw)-max(delta-w,p.x-.5*fw))/fw,0.,1.);
  return dot(line,endFade)*(.74+.409*noise.r);
}
vec3 ringTint(vec3 col,vec2 p,vec2 foot,float stain,float wear){
  vec2 delta=p-ringCentre;
  vec2 grid=floor(delta/6.096+.5);
  vec2 d=abs(delta-6.096*grid);
  float warm=1.-smoothstep(1.817-.5*foot.x,1.837+.5*foot.x,d.x);
  warm*=1.-smoothstep(1.817-.5*foot.y,1.837+.5*foot.y,d.y);
  if(oldMall(p)){
    // Oxide bleaches fastest at the surface. Measure the colour of a
    // square relative to the concrete in its own pour to remove exposure.
    // The foreground pair in the wide photograph gives linear .78/.70/.72.
    float repair=texture2D(noiseMap,delta*.094-vec2(.12,.31)).g;
    float patina=.43*stain+.18*repair+.39*texture2D(noiseMap,delta*.009).g;
    float fade=clamp(1.001-.361*wear+.397*(patina-.48),.374,1.);
    // The older field is browner than the replacement concrete. The
    // stain in its squares takes out mostly green and blue.
    vec3 tint=vec3(.562,.476,.47)+.11*(hash21(grid)-.5);
    col*=mix(vec3(.868,.824,.748),tint,warm*fade);
    vec2 groove=abs(d-1.829);
    vec2 line=1.-smoothstep(vec2(.0),.009+.55*foot,groove);
    col*=1.-.31*max(line.x,line.y)*step(max(d.x,d.y),1.834);
    // Pale sealant fills most expansion joints midway between squares.
    vec2 q=3.048-d;
    vec2 seal=clamp((min(q+.5*foot,vec2(.009))-max(q-.5*foot,vec2(-.009)))/foot,0.,1.);
    vec2 cell=floor(delta/6.096);
    vec2 fill=step(vec2(.27),vec2(hash21(vec2(cell.x,grid.y)),hash21(vec2(grid.x,cell.y)+17.)));
    if(grid.y==0.&&abs(cell.x+.5)<1.)fill.x=step(.0,cell.x);
    if(grid.x==0.&&abs(cell.y+.5)<1.)fill.y=1.;
    seal*=fill;
    col*=1.-repairTrace(delta,foot);
    col=mix(col,vec3(.708,.695,.648),.916*max(seal.x,seal.y));
  }else{
    col*=vec3(1.074,1.114,1.197);
    if(ringLane(p)){
      vec4 edges=pairEdges(p.x);
      vec2 dist=max(edges.xz-p.x,p.x-edges.yw);
      vec2 m=vec2(min(dist.x,dist.y),abs(delta.y)-.915);
      vec2 inside=1.-smoothstep(-.011-foot*.5,.011+foot*.5,m);
      // The western pairs have faded to rose in the 2026 orthophoto.
      // Those next to the entrance keep their deeper oxide red.
      float faded=1.-smoothstep(-9.,12.,p.x);
      col*=mix(vec3(1.),vec3(.393,.183,.248),inside.x*inside.y*(1.-.16*wear-.17*faded));
    }
  }
  return col*(.933+.133*stain+.109*(wear-.5));
}`
