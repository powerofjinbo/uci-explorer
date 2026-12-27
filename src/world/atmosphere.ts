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
  vec3 dusk=textureLod(duskSky,vec2(.595+u+drift,.5+height*.85),lod).rgb;
  vec3 sunset=mix(vec3(1.35,.36,.092),vec3(1.35,1.13,.87),w);
  vec3 twilight=mix(vec3(.82,.235,.12),vec3(.23,.18,.36),smoothstep(0.,.44,h));
  float afterglow = 1.-smoothstep(.035,.34,sunDir.y);
  vec3 golden=dusk*mix(vec3(1.64,.92,.58),vec3(.83,.78,1.),smoothstep(.035,.49,h));
  golden=mix(golden,twilight,.21);
  sky = mix(sky*vec3(.92,1.12,1.31),topColor,.17);
  sky = mix(sky,golden,afterglow);
  sky=mix(sky,grey*vec3(.85,.924,1.)*(1.36-.58*cloud),smoothstep(.03,.96,cloud));
  sky += (1.-cloud*.93)*sunset*(.17*pow(sd,8.)+.35*pow(sd,96.)+.82*pow(sd,614.));
  sky *= 1.+.16*(1.-spread);
  vec3 starsky=mix(fogTint,vec3(.005,.010,.029),smoothstep(.0,.64,h));
  starsky+=grey*.04*cloud;
  sky=mix(starsky,sky,daylight);
  sky=mix(fogTint,sky,.10+.90*horizon);
  return max(vec3(0.),sky);
}
`
export const skyFragment = `
varying vec3 dir;
${skyFunctions}
void main(){
  vec3 d=normalize(dir);
  vec3 c=lightSky(d,0.);
  float sd=clamp(dot(d,sunDir),0.,1.);
  vec3 glow=mix(vec3(1.,.28,.039),vec3(1.,.906,.68),smoothstep(-.015,.21,sunDir.y));
  float atten=daylight*(1.-.96*cloud)*smoothstep(-.031,.019,sunDir.y);
  // A small hot disc with a wide aureole. The HDR pass blooms bright sources.
  c+=glow*(smoothstep(.999942,.999978,sd)*10.+pow(sd,1484.)*1.75+pow(sd,33.)*.29)*atten;
  vec3 moon=normalize(vec3(-sunDir.x,-sunDir.y,-sunDir.z+.25));
  float md=clamp(dot(d,moon),0.,1.);
  c+=vec3(.72,.84,1.)*night*(1.-cloud)*(
       2.5*smoothstep(.999935,.999973,md)+pow(md,420.)*.26+pow(md,36.)*.04);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}
`
