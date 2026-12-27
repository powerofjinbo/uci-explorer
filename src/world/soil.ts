import {ovalShade} from './studentOval'

// The field has two resolutions in one R8 image, with +Z pointing south.
// Blend across the useful interior of each layer so mipmaps never bleed
// between the two surveys. The values are a proxy for vegetation cover.
export const meadowCode = `
  uniform sampler2D meadow,noiseMap;
  uniform vec4 bloomCycle;
  float lawnCover(vec2 p) {
    float radius=max(abs(p.x),abs(p.y));
    float closeUp=texture2D(meadow,p/vec2(384.,768.)+vec2(.5,.25)).r;
    float campus=texture2D(meadow,p/vec2(1920.,3840.)+vec2(.5,.75)).r;
    float response=mix(closeUp,campus,smoothstep(171.,190.,radius));
    return mix(response,.48,smoothstep(881.,948.,radius));
  }
  // Irrigated lawn stays green in summer. The same dry islands and
  // mowing passes drive the individual blades and the more distant turf.
  vec3 turfTone(vec2 p,float cover) {
    vec2 q=mat2(.863,.505,-.505,.863)*p;
    vec3 patchwork=texture2D(noiseMap,q*.000363).rgb-.5;
    vec3 clump=texture2D(noiseMap,(p+patchwork.xy*.94)*.001335).rgb-.5;
    vec3 seed=texture2D(noiseMap,q*.00684).rgb-.5;
    float stress=.781-cover+.236*bloomCycle.w+.477*patchwork.r+.336*clump.g+.195*seed.b;
    float straw=smoothstep(.281,.721,stress);
    float dry=clamp(.147+.577*stress+.617*straw,.0,1.);
    float cut=sin(q.y*1.447+.37*patchwork.b+.036*clump.x);
    vec3 tint=mix(vec3(1.066,1.051,.972),vec3(1.763,.992,.843),dry);
    tint*=1.+.033*cut+.282*patchwork.g+.176*clump.x+.119*seed.g;
    return tint+straw*vec3(.294,.119,.29);
  }
`

// Static lighting and the software motion preview share the same material
// coordinates, canopy masks, path edges and colour. Relief is applied only
// in the full pass. The blade shader samples the same vegetation field.
export const soilCode = `
  ${meadowCode}
  uniform sampler2D core,survey,ambientMap;
  uniform highp sampler2DArray groundColor;
  float contour(vec2 st,float width) {
    vec2 f=abs(fract(st-.5)-.5);
    vec2 pixel=max(fwidth(st),vec2(.0001));
    vec2 d=1.-smoothstep(vec2(width)-.57*pixel,vec2(width)+.57*pixel,f);
    return max(d.x,d.y)*(1.-smoothstep(.07,.35,max(pixel.x,pixel.y)));
  }

  ${ovalShade}
  float groundShade(vec2 p) {
    float locality=1.-smoothstep(471.,511.,max(abs(p.x),abs(p.y)));
    return 1.-.92*locality*(1.-texture2D(ambientMap,(p+512.)/4096.).r);
  }
  vec3 substrateAt(vec2 uv,out float lawn) {
    vec4 cell=texture2D(core,uv);
    float cover=(1.-cell.a)*(255./127.);
    float band=clamp(.62*fwidth(cover),.002,.17);
    lawn=smoothstep(.5-band,.5+band,cover);
    return cell.rgb*mix(vec3(1.),vec3(.443,.655,.252),lawn);
  }
  struct Soil {
    vec3 color;
    vec2 grassUV;
    vec2 stoneUV;
    vec2 roadUV;
    vec2 mulchUV;
    float grass;
    float walk;
    float road;
    float bare;
    float nearFade;
    float pooling;
    float wet;
  };
  Soil soilAt(vec2 p,vec2 uv,vec3 c,float dist) {
    Soil s;
    vec3 aerial=texture2D(survey,uv).rgb;
    float k=1.-smoothstep(68.,102.,dist);
    float greenField,roadField,walkField,marginField;
    float lawn;
    vec3 substrate=substrateAt(uv,lawn);
    vec3 local=pathsAt(p,substrate,lawn,greenField,roadField,walkField,marginField);
    float mask=greenSurface(c);
    float road=(1.-smoothstep(.161,.249,c.r))*(1.-mask);
    float walk=clamp(1.-mask-road,.0,1.);
    c=mix(c,local,k);
    s.grass=mix(mask,greenField,k);
    s.road=mix(road,roadField,k);
    s.walk=mix(walk,walkField,k);
    float oval=ovalAt(p,c);
    s.grass*=1.-oval;
    s.road*=1.-oval;
    s.walk=mix(s.walk,1.,oval);
    s.nearFade=1.-smoothstep(30.,108.,dist);
    vec3 contact=contactField(p);
    vec3 broad=texture2D(noiseMap,p*.000149).rgb-.5;
    vec3 detail=texture2D(noiseMap,p*.00153).rgb-.5;
    vec2 tiles=mat2(.7986,-.6018,.6018,.7986)*p;
    s.grassUV=p*.572;
    s.stoneUV=tiles*.385;
    s.roadUV=p*.501;
    s.mulchUV=p*.481;
    float turf=dot(texture(groundColor,vec3(s.grassUV,0.)).rgb,vec3(.92,1.84,.51));
    float aggregate=dot(texture(groundColor,vec3(s.stoneUV,1.)).rgb,vec3(.71,1.45,.46));
    float gravel=dot(texture(groundColor,vec3(s.roadUV,2.)).rgb,vec3(1.33,1.88,.91));
    vec3 wood=texture(groundColor,vec3(s.mulchUV,3.)).rgb;
    float chips=dot(wood,vec3(1.2,2.2,1.2));
    float joint=contour(tiles/1.84,.0026)+.52*contour(tiles/7.36,.003);
    c*=max(.38,1.-s.walk*(1.-oval)*joint*.54*(1.-k*marginField));

    // Only tint the grass fraction. A canopy can cross the road without
    // turning the pavement into soil or scattering grass into slab joints.
    float cover=lawnCover(p);
    vec3 tint=turfTone(p,cover);
    vec3 green=c*vec3(.627,.684,.767)*tint;
    green+=vec3(.031,.009,.005)*max(0.,tint.r-1.09);
    float leafBed=contact.b*(.24+.46*(1.-cover))*(1.+.51*(chips-1.)+.27*detail.z);
    s.bare=clamp(1.31*contact.g+leafBed,0.,1.);
    vec3 bark=vec3(.144,.077,.031)+.146*(wood-vec3(.315,.22,.105));
    green=mix(green,bark,s.bare);
    c=mix(c,green,s.grass);
    float grain=s.grass*mix(turf,chips,s.bare)+s.walk*aggregate+s.road*gravel;

    // Orthophotography supplies broad zones of colour, with the dark
    // shadows and trees already present in the aerial image suppressed.
    float leaf=clamp((aerial.g-aerial.r+.014)*12.,0.,1.);
    float sunValue=dot(aerial,vec3(.23,.58,.19));
    float falloff=smoothstep(18.,246.,dist);
    c*=clamp(.96+(.25+falloff*.86)*(sunValue-.44),.57,1.32);
    vec3 earth=pow(aerial,vec3(2.08))*vec3(1.19,1.28,1.07);
    c=mix(c,earth,falloff*(.115+s.grass*.37+s.road*.16)*(1.-leaf*.41));
    c*=max(.24,1.+s.nearFade*(grain-1.)*(.89+s.grass*.57)+.091*broad.x+.095*detail.z);
    c*=1.-s.road*.15;
    c*=mix(1.,contact.r,k*.82);
    c+=.003*max(0.,broad.z);
    s.pooling=smoothstep(.019,.33,detail.y*.35+broad.x*.85+broad.z*.48);
    s.wet=(.32+.68*s.pooling)*smoothstep(.72,1.,cloud)*(1.-s.grass*.79);
    s.color=max(vec3(.0015),c*(1.-.39*s.wet));
    return s;
  }
`
