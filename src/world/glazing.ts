import {studentMainGrid,plan} from './surveySites'
import {dohenyY,dohenyBays} from './studentDohenyPlan'
import {northwest,atrium,hillFloor,hillX,hillOuter,serviceStreet} from './studentMainPlan'

const [studyX,studyZ]=plan(studentMainGrid,38.637,33.065)
// The same glass finish is used in the sunken atrium and in two
// street rooms four metres higher. Centre each ray box on its own run
// of windows, and lay out the furniture once per room across all bays.
export const streetRooms=[6,8].map((i,k)=>{
  const [u,a]=serviceStreet[i],b=serviceStreet[i+1][1]
  const [x,z]=plan(studentMainGrid,u,(a+b)*.5)
  return {x,z,width:(b-a)*.5+.026,top:k?2.993:3.106,depth:k?6.317:9.186}
})
const [reading,coffee]=streetRooms
const [hallX,hallZ]=plan(studentMainGrid,northwest+.275,dohenyBays[1])
// A closed room behind every glass module. Ray-box intersections keep
// ceilings, jambs, blinds and the back wall apart as a visitor walks by.
export const roomShader = `
vec3 interiorView(vec2 q,vec3 dir,float seed,float lit){
  vec3 start=vec3(q,.0);
  vec3 safe=dir+vec3(.00001);
  vec3 bound=vec3(sign(dir.xy),1.95+.89*seed);
  vec3 reach=(bound-start)/safe;
  float distanceIn=min(reach.x,min(reach.y,reach.z));
  vec3 a=start+distanceIn*dir;
  float ceiling=step(.994,a.y);
  float floorSurface=step(a.y,-.994);
  float wall=step(.994,abs(a.x));
  float warm=fract(seed*19.);
  vec3 white=mix(vec3(.68,.8,.97),vec3(1.,.745,.462),smoothstep(.13,.84,warm));
  float inset=max(0.,1.-a.z*.18);
  float edge=1.-smoothstep(.67,1.,abs(a.x)*abs(a.y));
  vec3 room=vec3(.54,.508,.452)*(.72+wall*.14+.17*edge);
  room=mix(room,vec3(.27,.24,.219),floorSurface);
  // Cabinet divisions, notice boards and individual light panels.
  vec2 board=1.-smoothstep(vec2(.35,.185),vec2(.38,.206),abs(vec2(a.x+.21,a.y-.165)));
  room*=1.-board.x*board.y*(1.-wall)*.48;
  float post=step(.79,fract((a.z*1.22+a.x*.067)*2.1))*step(a.y,.31);
  room*=1.-.57*post*wall;
  room*=1.-.41*step(a.y,-.43)*step(.11,abs(a.x))*step(1.3,a.z);
  vec2 grid=abs(fract(vec2(a.x*.91,a.z*.86))-.5);
  float strip=ceiling*(1.-smoothstep(.165,.2,grid.x))*(1.-smoothstep(.31,.35,grid.y));
  room=mix(room,vec3(.61),ceiling);
  return room*(.009+daylight*(.032+.055*inset)+lit*white*(.38+.53*inset))
     +white*lit*strip*1.41;
}

// Behind the paired doors, the projected ceiling, track beams, opposite
// wall and carpet are one room across the whole run of glass. Distances
// use the facade's actual grid and are independent of the pane UVs.
vec3 meetingRoom(vec3 position,vec3 along,vec3 ray,vec3 exterior,float facing){
  vec2 r=position.xz-vec2(${hallX.toFixed(5)},${hallZ.toFixed(5)});
  vec3 start=vec3(dot(r,along.xz),position.y+${(-dohenyY).toFixed(4)},.0);
  vec3 corner=vec3(ray.x>0.?18.08:-12.17,ray.y>0.?4.482:0.,14.708);
  vec3 safe=mix(vec3(-1.),vec3(1.),step(vec3(0.),ray))*max(abs(ray),vec3(.0001));
  vec3 reach=(corner-start)/safe;
  vec3 q=start+min(reach.x,min(reach.y,reach.z))*ray;
  float ceiling=step(4.481,q.y);
  float carpet=1.-step(.001,q.y);
  float rear=step(14.707,q.z);
  vec2 spacing=abs(fract(q.xz/vec2(2.03225,1.829)+vec2(.0,.254))-.5);
  vec2 aa=clamp(fwidth(q.xz),vec2(.018),vec2(.235));
  vec2 lamp=1.-smoothstep(vec2(.133,.161)-.14*aa,vec2(.133,.161)+.14*aa,spacing);
  float truss=1.-smoothstep(.137,.192+aa.x,abs(fract(q.x/8.129)-.5)*8.129);
  float lights=lamp.x*lamp.y*(1.-truss)*ceiling;
  float door=1.-smoothstep(.873,1.04,abs(fract(q.x/8.129+.134)-.5)*8.129);
  door*=rear*(1.-smoothstep(2.05,2.186,q.y));
  float loss=exp(-.082*q.z);
  vec3 inner=mix(vec3(.073,.078,.086),vec3(.164,.171,.181),ceiling);
  inner=mix(inner,vec3(.023,.028,.036),carpet);
  inner*=1.-.523*max(door,ceiling*truss);
  inner*=.31+.83*loss*daylight+night*.739;
  inner+=vec3(1.,.965,.906)*lights*(.361+.92*night);
  // Two glass faces give a cool reflection at grazing angles. Preserve
  // the bright reflection of the open lawn even below the shade line.
  float weight=.289+.666*pow(1.-facing,3.87);
  return inner*(1.-weight)*.68+exterior*vec3(.911,.986,1.025)*weight;
}

// Ma Garden faces an indoor study room across a nine-panel wall.
// All panes use a shared, metre-scaled room. The low soffit, light strips
// and pinboard stay in register as the observer passes the paired doors.
vec3 studyRoom(vec3 position,vec3 along,vec3 ray,vec3 exterior,float facing){
  vec2 axis=vec2(${studentMainGrid.c.toFixed(7)},${studentMainGrid.s.toFixed(7)});
  vec2 delta=position.xz-vec2(${studyX.toFixed(5)},${studyZ.toFixed(5)});
  bool lobby=abs(dot(axis,along.xz))>.8;
  float across=dot(delta,axis);
  bool street=across>21.;
  bool cafe=street&&across<${((hillX+hillOuter)*.5-38.637-.873).toFixed(4)};
  float sill=${atrium.y.toFixed(4)};
  float span=lobby?7.218:6.265;
  float top=lobby?4.019:2.968;
  float end=lobby?9.556:6.739;
  if(street){
    vec2 origin=cafe?vec2(${coffee.x.toFixed(5)},${coffee.z.toFixed(5)}):
                     vec2(${reading.x.toFixed(5)},${reading.z.toFixed(5)});
    delta=position.xz-origin;
    sill=${hillFloor.toFixed(4)};
    span=cafe?${coffee.width.toFixed(5)}:${reading.width.toFixed(5)};
    top=cafe?${coffee.top.toFixed(5)}:${reading.top.toFixed(5)};
    end=cafe?${coffee.depth.toFixed(5)}:${reading.depth.toFixed(5)};
  }
  vec3 o=vec3(clamp(dot(delta,along.xz),.001-span,span-.001),
    clamp(position.y-sill,.001,top-.001),0.);
  vec3 edgeSign=mix(vec3(-1.),vec3(1.),step(vec3(0.),ray));
  vec3 edge=vec3(ray.x>=0.?span:-span,ray.y>=0.?top:0.,end);
  vec3 safe=edgeSign*max(vec3(.00001),abs(ray));
  vec3 reach=(edge-o)/safe;
  vec3 q=o+min(reach.x,min(reach.y,reach.z))*ray;
  float ceiling=step(top-.001,q.y);
  float floorSide=1.-step(.001,q.y);
  float rear=step(end-.001,q.z);
  float wall=1.-ceiling-floorSide;
  vec2 uv=vec2(mix(q.z,q.x,rear),q.y);
  vec2 grid=q.xz/vec2(.6096,1.2192);
  vec2 tile=abs(fract(grid)-.5);
  vec2 aa=clamp(fwidth(grid),vec2(.014),vec2(.39));
  vec2 seam=smoothstep(vec2(.488)-aa*.31,vec2(.497)+aa*.29,tile);
  float shadow=max(seam.x,seam.y);
  vec2 lamp=abs(fract((grid+.5)/vec2(3.,2.))-.5);
  vec2 strip=1.-smoothstep(vec2(.308,.058)-aa*.22,vec2(.308,.058)+aa*.22,lamp);
  vec3 inner=mix(vec3(.106,.087,.071),vec3(.145,.134,.136),ceiling);
  inner=mix(inner,vec3(.035,.031,.033),floorSide);
  inner*=1.-.227*ceiling*shadow;
  inner*=1.-.49*wall*step(uv.y,.126);
  if(lobby){
    // Light from the upper gallery behind the stair, and nosings on
    // the steps leading out of the lower lobby.
    float landing=step(1.627,uv.y)*step(abs(uv.x),4.667)*rear;
    inner=mix(inner,vec3(.175,.206,.232),landing);
    float rail=1.-smoothstep(.021,.047,abs(fract(uv.x/1.145)-.5));
    inner*=1.-.688*rail*landing;
    float stair=rear*step(q.y,.928)*step(abs(q.x+.941),2.054);
    float band=smoothstep(.73,.899,fract(q.y/.153));
    inner=mix(inner,vec3(.084,.079,.073)+band*.176,stair);
  }else{
    vec2 panel=uv/vec2(.489,.541);
    float group=fract(sin(dot(floor(panel),vec2(23.183,7.723)))*37.849);
    vec2 pin=abs(fract(panel)-.5+vec2(.073,-.091)*(group-.5));
    vec2 dv=clamp(fwidth(panel),vec2(.023),vec2(.265));
    vec2 page=1.-smoothstep(vec2(.306,.371)-dv*.5,vec2(.306,.371)+dv*.5,pin);
    float section=fract(uv.x/3.912+.106);
    float board=step(.107,section)*step(section,.861)*wall*step(1.04,q.y)*step(q.y,2.186);
    float sheet=page.x*page.y*step(.42,group);
    inner=mix(inner,vec3(.057,.057,.064)+sheet*vec3(.161,.152,.146)*(.361+group*.771),board);
    float edgeDesk=(1.-smoothstep(.028,.065,abs(q.y-.789)))*wall;
    inner*=1.-edgeDesk*.63;
  }
  if(street){
    // A continuous low worktop and front aprons seen in parallax.
    // Bound every hit to the room so grazing rays leave the cabinet cleanly.
    float height=cafe?.953:.764;
    float depth=cafe?1.356:1.712;
    float endDepth=depth+(cafe?.684:.823);
    float riseT=(height-o.y)/safe.y;
    vec3 slab=o+ray*riseT;
    float frontT=depth/safe.z;
    vec3 face=o+ray*frontT;
    float valid=step(abs(face.x),span-.19);
    float phase=abs(fract((face.x+.314)/3.419)-.5);
    float endPanel=step(.449,phase);
    float rail=step(.41,phase)*step(phase,.431);
    float upright=step(.128,face.y)*step(face.y,height-.053);
    float endGrain=.047*texture2D(noiseMap,face.xy*vec2(.43,.117)).r;
    vec3 wood=vec3(.128,.081,.049)+vec3(.806,.514,.237)*endGrain;
    float returnWall=cafe?1.:max(rail,endPanel);
    float edgeStrip=step(abs(face.y-height+.031),.032);
    float plinth=max(returnWall*upright,edgeStrip)*valid;
    float counter=step(depth,slab.z)*step(slab.z,endDepth)*step(0.,riseT)*step(abs(slab.x),span-.19);
    inner=mix(inner,wood*.741,plinth);
    inner=mix(inner,wood*1.273,counter);
    ceiling*=1.-max(counter,plinth);
  }
  float reachLight=exp(-.145*q.z);
  inner*=.331+reachLight*(.618+.133*daylight);
  inner+=vec3(.986,.947,.889)*ceiling*strip.x*strip.y*(.804+.628*night);
  float blend=(street?.238:.161)+.714*pow(1.-facing,3.473);
  return mix(inner,exterior*vec3(.986,.978,1.041),blend);
}

vec3 glazing(vec3 pos,vec3 normal,vec3 eye,vec3 dye,vec2 maskUV,vec2 fw,float seed,float mode){
  float facing=clamp(-dot(eye,normal),.028,1.);
  float fresnel=.105+.68*pow(1.-facing,4.3);
  vec3 along=normalize(vec3(-normal.z,.0001,normal.x));
  vec3 dir=vec3(dot(eye,along),eye.y,facing);
  vec3 reflected=reflect(eye,normal);
  reflected.y+=(seed-.5)*.014+.0023*sin(pos.y*1.92+pos.z);
  reflected=normalize(reflected);
  vec3 reflection=mix(fogTint,topColor,clamp(reflected.y,.0,1.));
  float dist=distance(cameraPosition,pos);
  if(dist<327.){
    vec3 sky=lightSky(reflected,1.17+min(3.,.009*dist));
    vec3 origin=pos+normal*mix(1.72,.75,facing);
    vec4 hit=reflectedSite(origin,reflected);
    reflection=bounceColor(hit,origin.xz+reflected.xz*hit.w,sky);
    vec2 bend=vec2(sin(seed*6.28),seed-.5)+.256*maskUV;
    if(mode==57.||mode==60.||mode==62.){
      // Small, coherent deformations from the rolling mill. Solar glare
      // and the paving remain aligned across all the pressure plates.
      vec2 p=vec2(dot(pos,along),pos.y);
      bend=vec2(sin(p.x*4.36+p.y*.42),sin(p.x*.648+p.y*2.99))*.378;
    }
    reflection=planarReflection(pos,normal,reflection,bend*.0019,(mode==57.||mode==60.||mode==62.)?.071:.26+.479*seed);
  }else{
    reflection=mix(vec3(.04,.062,.069),reflection,smoothstep(-.18,.25,reflected.y));
  }
  if(mode==1.&&normal.y>.42){
    // A pitched skylight looks into a single dark ceiling plenum.
    // Project the lower framing onto a second plane behind the panes.
    vec3 under=pos+eye*(.294/facing);
    float transverse=dot(under,along);
    float purlin=abs(fract(transverse*.7143+.5)-.5);
    float aa=min(.24,max(fw.x,fw.y)*.637/facing);
    float shade=smoothstep(.021-aa,.068+aa,purlin);
    float falloff=smoothstep(.019,.113,1.-max(abs(maskUV.x),abs(maskUV.y)));
    vec3 lining=mix(vec3(.005,.009,.012),vec3(.017,.026,.031),shade);
    vec3 film=vec3(.69,.825,.935)+.012*(seed-.5);
    float coating=.102+.752*pow(1.-facing,4.66);
    return reflection*film*coating+lining*(.54+.46*falloff)*(1.-coating);
  }
  if(mode==62.)return studyRoom(pos,along,dir,reflection,facing);
  if(mode==60.)return meetingRoom(pos,along,dir,reflection,facing);
  if(mode==57.){
    // A continuous, deep display area with clerestory strip lights and
    // shelving. The glazing reflects the trees and the facing colonnade.
    vec3 hall=normalize(vec3(dir.x*.847,dir.y*1.244,dir.z));
    vec3 ray=vec3(maskUV,0.);
    vec3 reach=(vec3(sign(hall.xy),4.26)-ray)/(hall+vec3(.00001));
    vec3 wall=ray+min(min(reach.x,reach.y),reach.z)*hall;
    float ceiling=step(.999,wall.y),flooring=step(wall.y,-.997);
    float back=step(4.258,wall.z);
    float run=mix(wall.z,wall.x,back);
    float width=clamp(max(fw.x,fw.y)*1.24,.007,.219);
    vec2 led=abs(fract(wall.xz*vec2(1.28,.844)+.5)-.5);
    vec2 strips=1.-smoothstep(vec2(.225,.041)-width,vec2(.225,.041)+width,led);
    float light=ceiling*strips.x*strips.y;
    float bay=fract((run+.063)*2.774);
    float strut=1.-smoothstep(.031,.044+width,abs(bay-.5));
    float shelf=1.-smoothstep(.041,.081+width,abs(fract(wall.y*3.14)-.5));
    float goods=.33+.625*fract(sin(floor(run*22.)+43.*floor(wall.y*3.14))*41.47);
    vec3 interior=vec3(.012,.016,.019)*(.471+goods);
    interior*=1.-.453*max(strut,shelf);
    interior=mix(interior,vec3(.024,.029,.032),max(ceiling,flooring));
    interior*=.653+1.791*night;
    interior+=light*vec3(.639,.587,.491)*(.628+2.147*night);
    vec3 tone=vec3(.758,.895,.991);
    return interior*(.65+.13*seed)+reflection*tone*(.212+.651*pow(1.-facing,4.));
  }
  float daylightGlow=.032+.057*daylight;
  float lit=smoothstep(.481,.54,seed)*night;
  float variation=(.62+.57*fract(seed*71.));
  vec3 behind=vec3(.017,.024,.026)+vec3(1.,.705,.433)*lit*.38;
  if(dist<156.)behind=interiorView(maskUV,dir,seed,lit*variation);
  float topOfBlinds=.91-1.59*fract(seed*4.275);
  float blinds=step(.59,fract(seed*31.))*smoothstep(topOfBlinds-.036,topOfBlinds+.012,maskUV.y);
  float width=max(fw.x,fw.y);
  float stripe=(1.-smoothstep(.008,.04,width))*sin(maskUV.y*92.)*.09;
  vec3 fabric=vec3(.87,.817,.705)*(.83+stripe);
  behind=mix(behind,fabric*(.03+.144*daylight+.53*lit),blinds*.87);
  vec2 distEdge=max(vec2(0.),vec2(1.)-abs(maskUV));
  float surround=smoothstep(.0,.19,min(distEdge.x,distEdge.y));
  behind*=mix(.46,1.,surround);
  if(mode==22.){
    // Hall-height glazing. The illuminated soffit continues across bays
    // and is visible from the upper plaza through the screen of piers.
    vec3 hallDir=normalize(vec3(dir.x*2.37,dir.y*.71,dir.z));
    vec3 hall=interiorView(maskUV,hallDir,.517+seed*.041,.96*night);
    float lum=.788+.134*maskUV.y+.082*seed;
    float high=smoothstep(.13,.298,maskUV.y);
    vec3 wash=vec3(1.,.555,.193)*(.56+.52*high+.106*seed);
    float strip=1.-smoothstep(.058,.119+width,abs(maskUV.y-.795));
    behind=hall*vec3(.853,.631,.39)+vec3(.021,.028,.027)*daylight;
    behind+=night*lum*wash*(.93+strip*.94);
    behind*=mix(.78,1.,surround);
  }
  vec3 transmission=behind*mix(vec3(.58,.76,.84),vec3(1.),night*.76);
  float tone=clamp(dot(dye,vec3(.23,.62,.15)),.05,.48);
  float tintStrength=mix(.27,.46,step(.225,tone));
  vec3 tint=mix(vec3(.64,.878,.99),clamp(dye*2.45,vec3(.19),vec3(1.)),tintStrength);
  float mirror=mix(.304,.864,fresnel)*(.902+.162*seed);
  // Deep bronze and smoke glass reflect less sky at normal incidence.
  float smoke=smoothstep(.013,.149,dot(dye,vec3(.221,.718,.061)));
  transmission*=mix(.59,1.,smoke+night*(1.-smoke));
  tint*=mix(.671,1.,smoke);
  vec3 glass=mix(transmission,reflection*tint,mirror);
  glass+=daylightGlow*dye*.57;
  if(mode==2.||mode==7.){
    float divider=1.-smoothstep(.012-width*.25,.023+width*.61,abs(maskUV.x));
    glass=mix(glass,vec3(.155,.18,.192)*(.15+.77*daylight),divider*.81);
  }
  return glass;
}
`
