// Keep the paint on the same triangles as the sloping yard. The UV
// origin is common to every strip. Pitch and skew come from the shared
// peaks in two orthos, independent of the vehicles parked in each year.
export const yardFinish=/* glsl */`
  float yardEdge(float d,float w,float aa){
    float feather=max(.0024,aa*.618);
    return (1.-smoothstep(w-feather,w+feather,d))*min(1.,1.57*w/feather);
  }
  float periodicLine(float a,float stepLength){
    return abs(fract(a/stepLength+.5)-.5)*stepLength;
  }
  float yardPanel(vec2 p,vec2 h){
    vec2 d=abs(p)-h;
    return max(d.x,d.y);
  }
  vec3 servicePaint(vec3 color,vec2 p,float mineral,vec2 grit,float glaze){
    vec2 aa=max(fwidth(p),vec2(.004));
    // An oil-darkened strip of repaired paving follows the tyre paths.
    vec2 lane=vec2(p.x-1.571,p.y+22.957);
    float sweep=length(lane-vec2(10.083,-8.965))-9.035;
    float swing=(1.-smoothstep(1.2,4.5,abs(sweep)))
      *smoothstep(-.25,2.,lane.y+9.)*(1.-smoothstep(10.,14.,lane.x));
    float traffic=max(swing,1.-smoothstep(.79,3.7,abs(lane.x-1.316)));
    color*=1.-.083*traffic-.041*glaze;

    float edge=yardPanel(p-vec2(29.413,-22.859),vec2(2.91,7.997));
    float hatch=periodicLine(p.y+30.569-.263*(p.x-26.51),1.232);
    float paint=max(yardEdge(hatch,.049,aa.y+.263*aa.x)*(1.-smoothstep(-.048,.046,edge)),
      yardEdge(abs(edge),.053,max(aa.x,aa.y)));
    float west=yardPanel(p-vec2(-1.746,-22.745),vec2(1.383,4.893));
    float worn=periodicLine(p.y-p.x*1.089+1.36,3.234);
    float amber=max(yardEdge(worn,.079,aa.y+aa.x)*(1.-smoothstep(-.044,.063,west)),
      yardEdge(abs(west),.046,max(aa.x,aa.y)));
    float st=periodicLine(p.x-26.466,2.492);
    float stalls=yardEdge(st,.043,aa.x)*(1.-smoothstep(-.11,.09,
      yardPanel(p-vec2(17.697,-30.846),vec2(8.799,2.891))));
    float end=yardEdge(abs(p.y+27.897),.049,aa.y)*(1.-smoothstep(7.586,7.694,abs(p.x-16.424)));
    float marks=max(paint,max(.48*stalls,.348*end));
    float wear=clamp(.738+.711*grit.x+.224*grit.y+.148*(mineral-1.)+.237*glaze,.282,.994);
    color=mix(color,vec3(.551,.521,.436),marks*wear);
    color=mix(color,vec3(.496,.304,.095),.613*amber*wear);

    // Inset access slab and four cast lids. Both the rings and the
    // diagonal pattern are filtered at their projected footprint.
    vec2 q=p-vec2(9.735,-17.741);
    float joint=yardPanel(q,vec2(3.653,1.424));
    float block=1.-smoothstep(-aa.x,aa.x,joint);
    vec3 slab=vec3(.331,.285,.219)*(.832+.117*mineral+.206*grit.y+.099*glaze);
    slab*=1.-.52*yardEdge(abs(joint),.021,max(aa.x,aa.y));
    float lid=min(min(length(q-vec2(-2.86,.446)),length(q-vec2(-1.862,-.219))),
                  min(length(q-vec2(1.24,-.219)),length(q-vec2(2.88,.006))));
    float foot=max(aa.x,aa.y);
    float hatchPlate=yardEdge(periodicLine(q.x+q.y,.061),.008,foot)
       +yardEdge(periodicLine(q.x-q.y,.061),.008,foot);
    vec3 iron=vec3(.068,.064,.058)*(.884+.218*hatchPlate+.323*grit.y);
    iron*=1.+.521*yardEdge(abs(lid-.256),.018,foot)-.49*yardEdge(abs(lid-.281),.016,foot);
    slab=mix(slab,iron,yardEdge(lid,.304,foot));
    return mix(color,slab,block);
  }
`
