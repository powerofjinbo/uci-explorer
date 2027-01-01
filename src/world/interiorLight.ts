import {pippinLight} from './pippinLight'
import {naturalDropLight} from './naturalDropLight'
import {continuingLight} from './continuingLight'
import {phoenixLight} from './phoenixLight'
import {administrationLight} from './administrationLight'
import {clubLight} from './universityClubLight'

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
// Read from the same tilted plan as the building. Keep the light in
// the space behind the glass so the folded window can still mirror sky.
vec3 scienceLight(vec3 pos,vec3 n){
  mat2 m=mat2(.9998955,.0144595,-.0144595,.9998955);
  vec2 p=m*(pos.xz-vec2(-352.53,7.589));
  vec2 t=m*n.xz;
  vec3 q=vec3(t.x,n.y,t.y);
  vec3 lit=vec3(.0);
  float r=length(p);
  vec3 tungsten=vec3(1.,.714,.417);
  float y=pos.y;
  if(y>8.339&&y<28.156){
    float j=clamp(floor((y-8.52)*.2547),.0,4.);
    float top=12.31+3.933*j;
    if(p.x>38.47&&p.x<45.62&&y>=16.1){
      // Three banks of task lights behind each east oriel.
      float dz=abs(p.y)-8.8375;
      if(abs(dz)<4.663){
        float z=2.761*clamp(round(dz/2.761),-1.,1.);
        vec3 d=vec3(41.251-p.x,top-.623-y,(z-dz)*sign(p.y));
        float bay=1.-smoothstep(3.956,4.541,abs(dz));
        float stop=smoothstep(38.24,38.91,p.x)*(1.-smoothstep(44.692,45.645,p.x));
        float intensity=bay*stop*(.037+.963*night);
        vec3 f=fixtureIrradiance(q,d,1.215)*4.6;
        lit+=tungsten*intensity*(.37+f);
      }
    }
    if(r>=15.012&&r<19.223){
      float angle=atan(p.y,p.x);
      float along=round(angle*4.774648)*.20943951;
      vec3 d=vec3(17.021*cos(along)-p.x,top-.571-y,17.021*sin(along)-p.y);
      float falloff=smoothstep(15.,15.42,r)*(1.-smoothstep(18.422,19.223,r));
      lit+=vec3(1.,.806,.539)*falloff*(.044+.761*night)*(.279+fixtureIrradiance(q,d,1.142)*3.271);
    }
    if(p.x> -41.94&&p.x< -34.89&&abs(p.y)<3.598&&y>16.145){
      vec3 d=vec3(-37.501-p.x,top-.614-y,2.34*round(p.y/2.34)-p.y);
      lit+=tungsten*(.033+.884*night)*(.357+fixtureIrradiance(q,d,1.143)*4.188);
    }
  }
  if(y<8.6&&r>9.671&&r<15.047){
    // The sconces are mounted on the arc, above the small square
    // reading-room openings. Use the nearest fitting on either side.
    float angle=clamp(atan(abs(p.y),abs(p.x)),.447,1.163);
    float a=.447+.2385*round((angle-.447)/.2385);
    vec2 spot=sign(p)*14.289*vec2(cos(a),sin(a));
    vec3 d=vec3(spot.x-p.x,7.104-y,spot.y-p.y);
    lit+=tungsten*night*fixtureIrradiance(q,d,.616)*1.654;
  }
  if(abs(p.y)<3.485&&y<7.251&&(p.x< -14.07||p.x>14.07)){
    float a=p.x>0.?15.795:-40.104;
    float spacing=p.x>0.?3.361:3.47;
    float x=a+spacing*clamp(round((p.x-a)/spacing),.0,p.x>0.?3.:7.);
    vec3 d=vec3(x-p.x,7.036-y,-p.y);
    float fade=1.-smoothstep(2.,6.54,abs(x-p.x));
    lit+=vec3(1.,.834,.626)*fade*(.034+.891*night)*fixtureIrradiance(q,d,.871)*3.689;
  }
  if(abs(p.y)<9.163&&p.x>26.87&&p.x<48.687&&y<11.6){
    float x=43.409-3.659*clamp(round((43.409-p.x)/3.659),.0,4.);
    vec3 d=vec3(x-p.x,11.421-y,6.306*sign(p.y)-p.y);
    lit+=tungsten*(.015+.975*night)*fixtureIrradiance(q,d,.961)*5.82;
  }
  return lit;
}
// ALP. Each row of pendants follows the rake of the east curtain
// wall. Use the actual slab levels so that adjoining storeys stay dark
// above the ceiling, including the higher third-floor ceiling.
vec3 pavilionLight(vec3 pos,vec3 n){
  mat2 axis=mat2(.447069,-.894499,.894499,.447069);
  vec2 p=axis*(pos.xz-vec2(-163.81,-127.50));
  vec3 q=vec3((axis*n.xz).x,n.y,(axis*n.xz).y);
  float y=pos.y;
  float ceiling=y>11.25?16.327:(y>6.833?11.032:6.6);
  float high=ceiling-y;
  vec3 glow=vec3(0.);
  if(p.x>28.42&&p.y<2.56&&p.y> -25.31&&p.x<49.){
    vec2 span=vec2(2.183,4.788);
    vec2 from=vec2(32.442,-18.638)-p;
    float k=clamp(round(-dot(from,span)/dot(span,span)),0.,3.);
    vec2 delta=from+span*k;
    vec3 cell=vec3(delta.x,high-(ceiling>15.?1.245:1.021),delta.y);
    vec3 pendants=fixtureIrradiance(q,cell,1.075);
    vec3 strips=fixtureIrradiance(q,vec3(delta.x,high-.194,delta.y-1.625),.984);
    float edge=min(min(p.x-30.81,45.812+.5*p.y-p.x),min(p.y+22.99,-1.047-p.y));
    float cover=smoothstep(-2.44,.91,edge);
    glow+=(.421+pendants*5.73+strips*2.17)*vec3(1.,.833,.619)*cover;
  }
  if(p.x> -32.26&&p.x<38.115&&p.y> -9.1&&p.y<10.72){
    float dx=p.x-1.945;
    float du=2.145*round(dx/2.145)-dx;
    float inRoom=1.-smoothstep(-1.76,-.53,p.y);
    float z=mix(ceiling>9.?2.831:1.624,-4.561,inRoom);
    vec3 lamp=vec3(du,high-.251,z-p.y);
    vec3 beam=fixtureIrradiance(q,lamp,.838);
    float end=min(p.x+29.362,36.47-p.x);
    float falloff=smoothstep(-1.96,.985,end)*smoothstep(-2.114,2.418,6.849-abs(p.y+.119));
    glow+=(vec3(.142+.116*inRoom)+beam*3.39)*vec3(1.,.815,.609)*falloff;
  }
  // Concealed warm fixtures wash the setback above the terra cotta.
  vec2 ellipse=(p-vec2(-3.004,17.588))/vec2(17.383,12.826);
  float r=length(ellipse);
  if(r>.97&&r<1.246&&p.y>6.4&&y>7.48&&y<12.08){
    float slope=smoothstep(7.48,8.641,y)*(1.-smoothstep(9.818,11.781,y));
    float t=atan(ellipse.y,ellipse.x);
    float pattern=.824+.227*cos(22.*t+.663);
    glow+=vec3(1.,.703,.401)*slope*pattern*(1.-smoothstep(1.015,1.22,r))*.962;
  }
  return glow*(.027+.807*night);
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
  if(pos.x> -397.&&pos.x< -302.&&pos.z> -14.&&pos.z<29.&&pos.y<28.24){
    rgb+=scienceLight(pos,n);
  }
  if(pos.x> -211.&&pos.x< -114.&&pos.z> -163.&&pos.z< -78.&&pos.y<16.515){
    rgb+=pavilionLight(pos,n);
  }
  ${pippinLight}
  ${administrationLight}
  ${phoenixLight}
  ${naturalDropLight}
  ${clubLight}
  ${continuingLight}
  return rgb;
}
`
