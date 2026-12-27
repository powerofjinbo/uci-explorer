// Local irradiance for circulation spaces that are modelled through
// transparent wall sections. Work in the axis of the structure, so all
// materials, including the undersides of steps, sample the same source.
export const interiorLight=`
vec3 fixtureIrradiance(vec3 n, vec3 d, float radius) {
  float r2=dot(d,d)+.001;
  float ndl=max(.0,dot(n,d)*inversesqrt(r2));
  float aim=smoothstep(-.6,1.,d.y*inversesqrt(r2));
  float rolloff=1./(r2+radius*radius);
  return vec3((.22+.78*ndl)*(.213+.787*aim)*rolloff);
}

// Model the illuminance below each pair of fixtures rather than adding
// emission to the glass. Desks, blinds and the soffit interrupt the view.
vec3 suiteLight(vec3 n,vec3 p,vec2 dims,float bays,float floorNo,bool laboratory){
  float width=dims.x*2./bays;
  float k=2.*clamp(floor(p.x/width),.0,ceil(bays*.5)-1.);
  float bay=(k+min(1.,(bays-k)*.5))*width*.5;
  float seed=mod(k*741.+floorNo*2389.+floor(dims.x*100.+.001),97.);
  vec3 d=vec3(bay-p.x,3.537-p.y,.454*dims.y-p.z);
  float edge=min(min(p.x,dims.x-p.x),min(p.z,dims.y-p.z));
  float occupied=seed<18.?.072:.71+.37*seed/97.;
  vec3 f=fixtureIrradiance(n,d,.785)*2.42;
  if(!laboratory) {
    d.z+=.399*dims.y;
    f+=fixtureIrradiance(n,d,1.021);
  }
  vec3 white=laboratory?vec3(.957,1.,1.028):vec3(1.,.874,.713);
  return white*(.345+f)*occupied*smoothstep(-.082,.163,edge);
}
vec3 samueliLight(vec3 pos,vec3 n){
  mat2 m=mat2(.887912,-.460013,.460013,.887912);
  vec2 p=m*(pos.xz-vec2(-105.98,330.49));
  vec3 q=vec3((m*n.xz).x,n.y,(m*n.xz).y);
  float j=clamp(floor((pos.y-14.372)/4.267),.0,5.);
  float y=pos.y-14.372-j*4.267;
  vec3 lamp=vec3(0.);
  if(j>=1.){
    if(p.x> -41.419&&p.x<38.398&&p.y>=-9.752&&p.y< -5.38){
      lamp=suiteLight(vec3(-q.x,q.y,q.z),vec3(38.398-p.x,y,p.y+9.676),vec2(79.817,4.283),48.,j,true);
    }
    if(p.x>=3.18&&p.x<=30.685&&p.y> -35.558&&p.y<=-18.06){
      if(p.y< -31.746)lamp=suiteLight(vec3(-q.x,q.y,q.z),vec3(30.621-p.x,y,p.y+35.481),vec2(27.37,3.663),17.,j,false);
      else if(p.y> -21.866)lamp=suiteLight(vec3(q.xy,-q.z),vec3(p.x-3.251,y,-18.121-p.y),vec2(27.37,3.663),16.,j,false);
      if(p.x<6.982){
        vec3 west=suiteLight(q.zyx,vec3(p.y+35.481,y,p.x-3.251),vec2(17.36,3.663),9.,j,false);
        lamp=max(lamp,west);
      }else if(p.x>26.89){
        vec3 east=suiteLight(vec3(-q.z,q.y,-q.x),vec3(-18.121-p.y,y,30.621-p.x),vec2(17.36,3.663),10.,j,false);
        lamp=max(lamp,east);
      }
    }
  }
  if(p.x>3.211&&p.x<30.367&&p.y> -18.449&&p.y< -9.613){
    float u=p.x<17.29?9.421:25.286;
    vec2 d=p-vec2(u,-17.417);
    float beside=1.-smoothstep(2.61,4.36,abs(d.x));
    d.y-=1.4075*clamp(round(d.y/1.4075),0.,5.);
    vec3 glow=fixtureIrradiance(q,vec3(-d.x,3.778-y,-d.y),1.166);
    lamp+=vec3(1.,.816,.628)*beside*(.284+1.99*glow);
  }
  if(j==.0&&p.x> -43.61&&p.x<6.12&&p.y> -13.537&&p.y< -4.18){
    float dx=p.x+38.538;
    dx-=6.6514*clamp(round(dx/6.6514),0.,6.);
    lamp+=vec3(1.,.795,.592)*fixtureIrradiance(q,vec3(-dx,3.855-y,-7.932-p.y),.684)*3.473;
  }
  if(p.x> -44.34&&p.x< -41.176&&p.y>12.491&&p.y<20.123){
    vec3 d=vec3(-42.877-p.x,3.917-y,13.761-p.y);
    if(d.y<-.036)d.y+=4.267;
    lamp+=vec3(1.,.866,.663)*(.098+1.941*fixtureIrradiance(q,d,1.127));
  }
  return lamp*smoothstep(14.297,14.46,pos.y)*(1.-smoothstep(39.77,40.048,pos.y))*(.012+.76*night);
}
vec3 entranceIrradiance(vec3 pos,vec3 n) {
  vec3 rgb=vec3(.0);
  vec2 a=pos.xz-vec2(143.54,250.5);
  if(abs(a.x)<38.&&abs(a.y)<42.){
    mat2 m=mat2(.78881,.61464,-.61464,.78881);
    vec2 p=m*a;
    vec3 localN=vec3((m*n.xz).x,n.y,(m*n.xz).y);
    vec2 delta=max(vec2(.0),abs(p-vec2(14.119,-16.057))-vec2(5.365,5.379));
    float d2=dot(delta,delta);
    if(d2<8.5&&pos.y<39.44){
      float y=pos.y;
      float height=14.061+4.4*clamp(ceil((y-14.061)*.227273),.0,5.);
      // Two rows of suspended strips in the gallery and a linear
      // luminaire above the return landing of every flight.
      vec3 shift=vec3(11.914-p.x,height-y,-12.006-p.y);
      shift.z+=4.018*clamp(round((p.y+12.006)/4.018),-2.,.0);
      vec3 stair=vec3(16.124-p.x,height-1.841-y,-19.573-p.y);
      if(stair.y<-.48)stair.y+=4.398;
      float cap=1.-smoothstep(38.479,39.218,y);
      float falloff=exp(-d2*.792)*cap;
      vec3 bounce=fixtureIrradiance(localN,shift,.719)*1.95+
                  fixtureIrradiance(localN,stair,.963)*1.184;
      float warm=smoothstep(-20.,-11.,p.y);
      vec3 white=mix(vec3(.983,1.,1.132),vec3(1.,.849,.696),warm);
      rgb+=white*falloff*(.53+2.16*bounce)*(.014+.984*night);
    }
    if(p.x>1.&&p.x<32.&&p.y> -11.28&&p.y<6.18&&pos.y<19.826){
      vec2 d=p-vec2(5.552,-6.686);
      vec2 fromSpot=vec2(3.054,3.17)*clamp(round(d/vec2(3.054,3.17)),vec2(.0),vec2(7.,2.))-d;
      vec3 spill=fixtureIrradiance(localN,vec3(fromSpot.x,19.391-pos.y,fromSpot.y),.466);
      float landing=exp(-dot(fromSpot,fromSpot)/8.);
      rgb+=vec3(1.,.738,.513)*(spill*2.462+.245*landing)*(.015+.87*night);
    }
  }
  vec2 foyer=pos.xz-vec2(139.69,338.41);
  if(abs(foyer.x)<45.&&abs(foyer.y)<38.&&pos.y<36.514){
    mat2 m=mat2(.950225,.311565,-.311565,.950225);
    vec2 p=m*foyer;
    vec3 q=vec3((m*n.xz).x,n.y,(m*n.xz).y);
    // Suspended lamps are centred on the two table banks.
    if(p.x> -3.&&p.x<21.&&p.y> -20.5&&p.y< -5.632) {
      vec3 l1=vec3(12.126-p.x,31.883-pos.y,-12.037-p.y);
      vec3 l2=vec3(4.372-p.x,31.883-pos.y,-10.137-p.y);
      vec3 d=vec3(15.827-p.x,20.033-pos.y,-12.947-p.y);
      float cover=(1.-smoothstep(16.714,20.841,p.x))*smoothstep(-15.424,-13.762,p.y+.328*p.x);
      vec3 spill=fixtureIrradiance(q,l1,2.147)+fixtureIrradiance(q,l2,2.147);
      rgb+=vec3(1.,.802,.57)*cover*(.015+.918*night)*(.347+spill*9.7);
      rgb+=vec3(1.,.766,.473)*fixtureIrradiance(q,d,1.528)*2.734*night;
    }
    if(p.x>16.1&&p.x<41.66&&p.y> -20.13&&p.y< -2.486&&pos.y<21.541){
      vec2 wall=vec2(18.628+2.957*clamp(round((p.x-18.628)/2.957),0.,7.),p.x<32.?-6.031:-3.032);
      vec2 l=wall-p;
      rgb+=vec3(1.,.787,.507)*fixtureIrradiance(q,vec3(l.x,18.261-pos.y,l.y),.662)*2.81*night;
    }
  }
  vec2 d=pos.xz-vec2(75.08,296.18);
  if(abs(d.x)<27.&&abs(d.y)<37.&&night>.001&&pos.y<36.6){
    mat2 b=mat2(.976026,.217664,-.217664,.976026);
    vec2 p=b*d;
    vec2 margin=max(vec2(.0),abs(p-vec2(8.364,-2.161))-vec2(2.416,2.474));
    float dist2=dot(margin,margin);
    if(dist2<6.7){
      float dy=14.41+4.18*clamp(ceil((pos.y-14.41)/4.18),0.,5.)-pos.y;
      float shade=1./(1.+.471*dy*dy);
      rgb+=vec3(1.,.827,.596)*exp(-.783*dist2)*(.323+.648*shade)*night;
    }
  }
  if(pos.x> -156.&&pos.x< -54.&&pos.z>291.&&pos.z<369.&&pos.y<40.1){
    rgb+=samueliLight(pos,n);
  }
  return rgb;
}
`

