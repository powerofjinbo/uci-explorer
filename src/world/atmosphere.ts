// Match the azimuth and altitude in the source hemispheres to the position
// of the in-game sun. The horizon and zenith stay fixed as the sun moves.
// The same functions are used for the visible sky and architectural glass.
export const skyFunctions = `
uniform sampler2D fairSky, duskSky, greySky;
uniform vec3 topColor;
uniform vec3 sunDir;
uniform vec3 fogTint;
uniform float daylight;
uniform float night;
uniform float windTime;
uniform float cloud;

vec3 lightSky(vec3 d, float lod) {
  const float invPI = 0.318309886;
  float h = clamp(d.y,0.,.99999);
  float altitude=asin(h);
  float sunElev=max(0.,asin(clamp(sunDir.y,-1.,1.)));
  float sd = clamp(dot(d,sunDir),0.,1.);
  float u = atan(d.z*sunDir.x - d.x*sunDir.z, dot(d.xz,sunDir.xz)+.00001) * .5*invPI;
  float height = altitude * invPI;
  float w = smoothstep(.01,.32,sunDir.y);
  float spread = smoothstep(.0,.7,altitude);
  // A positive spherical scale preserves the order of cloud layers even at noon.
  float scale=clamp(1.105/max(.34,tan(sunElev)),.715,1.47);
  float fairY=atan(h*scale,sqrt(max(.0,1.-h*h)))*invPI;
  float drift=windTime*.00019*(1.-sd*sd);
  float horizon=smoothstep(.0,.084,h);
  vec3 sky = textureLod(fairSky,vec2(.598+u+drift,.5+clamp(fairY,0.,.499)),lod).rgb;
  vec3 grey=textureLod(greySky,vec2(.59+u+drift,.5+height),lod).rgb;
  vec2 twilightCoord=vec2(.595+u+drift,.5+height*.91);
  vec3 dusk=textureLod(duskSky,twilightCoord,lod).rgb;
  vec3 sunset=mix(vec3(1.35,.36,.092),vec3(1.35,1.13,.87),w);
  vec3 twilight=mix(vec3(.82,.235,.12),vec3(.23,.18,.36),smoothstep(0.,.44,h));
  float afterglow = 1.-smoothstep(.035,.34,sunDir.y);
  vec3 golden=dusk*mix(vec3(1.64,.92,.58),vec3(.83,.78,1.),smoothstep(.035,.49,h));
  golden=mix(golden,twilight,.21);
  sky = mix(sky*vec3(.92,1.12,1.31),topColor,.17);
  // The band of last light is confined to low elevations on the solar
  // side of the sky. As the Earth's shadow rises the opposite horizon
  // and the zenith turn blue, while cloud detail remains visible.
  float blueHour=1.-smoothstep(-.044,.052,sunDir.y);
  float horizonBand=exp(-h*7.72);
  float west=pow(max(.0,cos(u*6.283185)),3.);
  float bound=west*horizonBand;
  float cloudRelief=dot(dusk,vec3(.2126,.7152,.0722));
  vec3 cobalt=mix(vec3(.142,.242,.618),vec3(.017,.067,.277),smoothstep(.012,.519,h));
  // The panorama carries the real cloud structure. Subtract its broad
  // gradient before applying the elevation-dependent blue-hour tint.
  if(blueHour>0.&&daylight>0.){
    vec3 coarse=textureLod(duskSky,twilightCoord,max(lod,5.76)).rgb;
    float local=(.036+cloudRelief)/(.036+dot(coarse,vec3(.2126,.7152,.0722)));
    float shade=clamp(.56+.77*cloudRelief+.896*(local-1.),.29,1.49);
    cobalt*=shade;
    cobalt+=vec3(.176,.164,.124)*min(.41,max(.0,local-1.))*horizonBand;
  }
  cobalt+=vec3(.157,.045,.022)*horizonBand;
  cobalt+=bound*vec3(.884,.251,.067);
  golden=mix(golden,cobalt,blueHour*(1.-.472*bound));
  sky = mix(sky,golden,afterglow);
  sky=mix(sky,grey*vec3(.85,.924,1.)*(1.36-.58*cloud),smoothstep(.03,.96,cloud));
  sky += (1.-cloud*.93)*(1.-.862*blueHour)*sunset*(.17*pow(sd,8.)+.35*pow(sd,96.)+.82*pow(sd,614.));
  sky *= 1.+.16*(1.-spread);
  vec3 starsky=mix(fogTint*mix(.58,1.,cloud),vec3(.005,.010,.029),smoothstep(.0,.425,h));
  starsky+=grey*.04*cloud;
  sky=mix(starsky,sky,daylight);
  vec3 rim=fogTint+vec3(.613,.121,.018)*west*daylight*afterglow*(1.-cloud);
  sky=mix(rim,sky,.10+.90*horizon);
  return max(vec3(0.),sky);
}
`
export const skyFragment = `
varying vec3 dir;
uniform vec3 moonDir;
uniform float sunRadius,moonRadius;
uniform mat3 worldToMoon;
uniform sampler2D moonAlbedo;
${skyFunctions}
void main(){
  vec3 d=normalize(dir);
  vec3 c=lightSky(d,0.);
  float sd=clamp(dot(d,sunDir),0.,1.);
  vec3 glow=mix(vec3(1.,.23,.032),vec3(1.,.904,.681),smoothstep(-.013,.212,sunDir.y));
  float atten=daylight*(1.-.82*cloud)*smoothstep(-.012,.021,sunDir.y);
  float sunDistance=length(d-sunDir);
  float halfPixel=max(.000004,.5*fwidth(sunDistance));
  float disc=1.-smoothstep(sunRadius-halfPixel,sunRadius+halfPixel,sunDistance);
  c+=glow*(disc*19.7*(1.-smoothstep(.32,.81,cloud))+pow(sd,1484.)*1.641+pow(sd,33.)*.295)*atten;

  // Draw a sphere in the sky at its current angular radius. Longitude
  // zero is centred in the equirectangular LROC mosaic.
  float md=clamp(dot(d,moonDir),0.,1.);
  float distanceToMoon=length(d-moonDir);
  halfPixel=max(.000004,.51*fwidth(distanceToMoon));
  float alpha=1.-smoothstep(moonRadius-halfPixel,moonRadius+halfPixel,distanceToMoon);
  float moonlight=.5-.5*dot(moonDir,sunDir);
  float air=smoothstep(-.012,.178,d.y);
  float shade=(1.-cloud)*air;
  if(alpha>0.&&shade>0.){
    vec3 q=(d-md*moonDir)/moonRadius;
    vec3 n=normalize(q-moonDir*sqrt(max(0.,1.-dot(q,q))));
    vec3 uvn=worldToMoon*n;
    vec2 uv=vec2(.5+atan(uvn.y,uvn.x)*.159154943,.5+asin(clamp(uvn.z,-1.,1.))*.318309886);
    float px=256.*halfPixel/moonRadius;
    vec3 albedo=textureLod(moonAlbedo,uv,clamp(log2(max(1.,px)),.0,7.)).rgb;
    float incidence=max(0.,dot(n,sunDir));
    float earthshine=.013+.074*(1.-moonlight);
    float lunar=incidence/(incidence+max(.0,-dot(n,d))+.03);
    vec3 light=albedo*vec3(1.059,1.045,.997)*(earthshine+lunar*(2.93+2.59*night));
    c=mix(c,c*(.043+.927*daylight)+light,shade*alpha);
  }
  c+=vec3(.786,.869,.978)*night*shade*moonlight*(pow(md,4819.)*.042+pow(md,139.)*.009);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}
`
