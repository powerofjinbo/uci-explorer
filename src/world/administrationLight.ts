// Local geometric fixtures. The glass is a separate optical layer.
// Avoid lighting the ceiling of the lower lobby from a lamp upstairs.
export const administrationLight = `
  if(pos.x>105.&&pos.x<175.&&pos.z> -269.&&pos.z< -233.&&pos.y> -1.45&&pos.y<6.26){
    mat2 basis=mat2(.60303566,.79771423,-.79771423,.60303566);
    vec2 p=basis*(pos.xz-vec2(139.99,-275.21));
    vec2 normal2=basis*n.xz;
    vec3 normal=vec3(normal2.x,n.y,normal2.y);
    vec3 warm=vec3(1.,.767,.496);
    bool lower=pos.y<2.82;
    bool west=p.x< -25.;
    if(lower&&!west&&p.x> -12.718&&p.x< -5.674&&p.y>18.137&&p.y<24.93){
      vec2 xy=vec2(p.x+9.196,p.y-22.78);
      float light=2.295*clamp(round(xy.x/2.295),-1.,1.);
      float z=xy.y< -2.416?-3.893:-.94;
      vec3 delta=vec3(light-xy.x,2.198-pos.y,z-xy.y);
      float fade=(1.-smoothstep(3.398,3.52,abs(xy.x)))*(1.-smoothstep(-.2,2.02,xy.y));
      rgb+=warm*(.177+2.82*fixtureIrradiance(normal,delta,.67))*fade*(.379+.728*night);
    }
    if(pos.y>3.378&&(west||(p.y>15.81&&p.y<24.653&&abs(p.x-1.88)<3.615))){
      vec2 xy=west?vec2(p.y-1.3,-31.95-p.x):vec2(p.x-.89,p.y-19.75);
      float width=west?10.145:1.348;
      float depth=west?4.612:3.827;
      float span=west?2.532:1.34;
      float side=clamp(round(xy.x/span-.5)+.5,west?-3.5:-.5,west?3.5:.5);
      float column=side*span;
      float z=xy.y< -depth*.5?.736-depth:-.94;
      vec3 q=west?vec3(normal.z,normal.y,-normal.x):normal;
      if(abs(xy.x)<width&&xy.y> -depth-.016&&xy.y<1.738){
        vec3 ceiling=vec3(column-xy.x,6.139-pos.y,z-xy.y);
        float fall=1.-smoothstep(-.352,1.738,xy.y);
        rgb+=vec3(1.,.848,.655)*(.141+fixtureIrradiance(q,ceiling,.537)*1.934)*fall*(.18+.96*night);
      }
      if(xy.y>0.&&xy.y<4.197&&abs(xy.x)<(west?10.287:4.211)){
        float x=west?3.66*clamp(round(xy.x/3.66-.5)+.5,-2.5,2.5):.99+sign(xy.x-.99)*1.3;
        vec3 delta=vec3(x-xy.x,6.154-pos.y,(west?1.05:1.075)-xy.y);
        rgb+=warm*fixtureIrradiance(q,delta,.584)*2.7*night;
      }
    }
    if(night>.001&&abs(p.x-1.88)<3.63&&p.y>25.477&&p.y<32.828&&pos.y>.393){
      float v=p.y<29.42?27.084:31.56;
      float x=1.88+sign(p.x-1.88)*3.29;
      float h=3.754-(v-26.659)*.49174;
      vec3 light=vec3(x-p.x,h-pos.y,v-p.y);
      rgb+=warm*.92*fixtureIrradiance(normal,light,.35)*night*(1.-smoothstep(1.,4.,dot(light,light)));
    }
  }
`
