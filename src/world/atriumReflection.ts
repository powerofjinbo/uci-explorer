import {chord,glassRadius,join,roof} from './sciencePlan'
import {scienceGrid} from './surveySites'

// The terrain height field treats each x,z column as solid. It cannot
// describe the glass under a cantilever. Trace the primary reflection
// against the actual circular wall and three chords there. This fills
// gaps between the live planar mirrors as the viewer turns in the court.
export const atriumReflection=`
uniform vec3 skyFill,earthFill,directLightColor;
const float drumR=${glassRadius};
const float roomD=${chord};
const float parapet=${roof};
const float fascia=${join};
const vec2 rotundaCenter=vec2(${scienceGrid.x},${scienceGrid.z});
const mat2 roomLocal=mat2(${scienceGrid.c},${-scienceGrid.s},${scienceGrid.s},${scienceGrid.c});
float roomDistance(vec2 x) {
  return max(x.x,abs(x.y)*.8660254-x.x*.5)-roomD;
}
float atriumGrid(vec2 uv,float size){
  vec2 delta=abs(fract(uv-.5)-.5);
  return 1.-smoothstep(.002,size*1.77,min(delta.x,delta.y));
}
vec3 courtReflection(vec3 pos,vec3 dir,vec3 sky){
  vec2 p=roomLocal*(pos.xz-rotundaCenter);
  vec2 ray=roomLocal*dir.xz;
  vec2 light=roomLocal*sunDir.xz;
  float ray2=max(.0001,dot(ray,ray));
  float dp=dot(p,ray);
  float d=(-dp+sqrt(max(.0,dp*dp+(drumR*drumR-dot(p,p))*ray2)))/ray2;
  float floorY=4.42, ceiling=fascia-.484;
  vec3 colour=vec3(.0);
  float transmission=1.;
  if(dir.y>.0001&&pos.y<ceiling){
    float t=(ceiling-pos.y)/dir.y;
    if(t<d&&roomDistance(p+t*ray)>.0){
      float edge=smoothstep(0.,2.,roomDistance(p+t*ray));
      return vec3(.685,.526,.356)*(skyFill*.137+earthFill*.548+.039*night)*(1.-.49*edge);
    }
  }
  if(dir.y<-.0001){
    float t=(floorY-pos.y)/dir.y;
    if(t>.0&&t<d){
      vec2 q=p+t*ray;
      vec2 sunPoint=q+light*(parapet-floorY)/max(.001,sunDir.y);
      float exposed=1.-smoothstep(-.086,.086,max(roomDistance(sunPoint),length(sunPoint)-drumR));
      return vec3(.441,.147,.082)*(.45*skyFill+directLightColor*max(.0,sunDir.y)*exposed);
    }
  }
  vec2 wallAxis=vec2(.0);
  for(int j=0;j<3;j++){
    vec2 k=j==0?vec2(1.,0.):vec2(-.5,j==1?.8660254:-.8660254);
    float denominator=dot(ray,k);
    if(denominator>.00001){
      float t=(roomD-dot(p,k))/denominator;
      float y=pos.y+dir.y*t;
      if(t>.01&&t<d&&y>=ceiling&&y<=parapet){
        wallAxis=k;
        d=t;
      }
    }
    // The columns continue just below the three projecting rooms.
    vec2 u=p-k*roomD;
    float m=dot(u,ray),h=m*m-(dot(u,u)-.642*.642)*ray2;
    if(h>.0){
      float t=(-m-sqrt(h))/ray2,y=pos.y+t*dir.y;
      if(t>.04&&t<d&&y<15.49){
        vec2 n=normalize(u+ray*t);
        colour=vec3(.754,.511,.361)*(.38*skyFill+.24*earthFill+.197*directLightColor*max(.0,dot(n,light)));
        transmission=.0;
        d=t;
      }
    }
  }
  if(transmission==0.)return colour;
  vec2 q=p+ray*d;
  float y=pos.y+dir.y*d;
  if(y>parapet)return sky;
  float open=smoothstep(7.2,25.1,y);
  if(dot(wallAxis,wallAxis)>.5){
    float x=dot(q,vec2(-wallAxis.y,wallAxis.x));
    vec2 projected=q+light*(parapet-y)/max(.0001,sunDir.y);
    float occlusion=max(roomDistance(projected),length(projected)-drumR);
    float ndl=max(.0,dot(-wallAxis,light))*(1.-smoothstep(-.18,.18,occlusion));
    float joints=atriumGrid(vec2(x+10.656,y-fascia)/vec2(1.513,1.478),.024);
    float trim=y<fascia?.294:1.;
    vec3 plane=vec3(.78,.766,.731)*trim*(1.-.241*joints);
    return plane*((.29+.293*open)*skyFill+.219*earthFill+ndl*directLightColor);
  }
  if(y<8.6)return vec3(.307,.123,.073)*(.31*skyFill+.163*earthFill);
  float a=atan(q.y,q.x);
  float frame=atriumGrid(vec2(a*9.54929659+.5,(y-8.583)/1.941),.045);
  vec3 wall=mix(vec3(.042,.086,.107),vec3(.236,.321,.39),open);
  wall=mix(wall,vec3(.611,.621,.594),frame);
  return wall*(skyFill*.739+.17*earthFill)+vec3(.191,.14,.086)*night*(1.-frame);
}
`
