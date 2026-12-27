import {cx,cz} from './pslhPlan'
import {pslhGrid} from './surveySites'

// Three brick headers per stripe. Snap only the mortar to a 4-inch
// module. The paths of the stripes are fitted to both orthophotos.
export const header=.1016,innerCourse=12.76,outerCourse=19.91
export const stripeOrigin=[cx,cz]
export const lectureFinish=`
vec2 toLecture(vec2 pt){
  vec2 axis=vec2(${pslhGrid.c},${pslhGrid.s});
  vec2 p=pt-vec2(${pslhGrid.x},${pslhGrid.z});
  return vec2(dot(p,axis),dot(p,vec2(-axis.y,axis.x)));
}
float thinJoint(float d,float dw,float w){
  return clamp((min(w,d+.5*dw)-max(-w,d-.5*dw))/dw,0.,1.);
}
vec3 lecturePaver(vec3 col,vec2 p,vec2 foot,float wear){
  vec2 q=p-vec2(${cx},${cz});
  float a=clamp(atan(max(.00001,q.x),max(.00001,-q.y)),0.,1.5707963);
  vec2 outwards=vec2(sin(a),-cos(a));
  float r=dot(q,outwards);
  // The straight east and north returns continue the same paving
  // pattern, up to the end of the stairs. The last radial crosses both
  // the outer course and the straight margin at the bicycle stands.
  float s=min(q.x,0.)+max(q.y,0.);
  float radius=r<16.33?${innerCourse}:${outerCourse};
  vec2 tr=vec2(r-radius,a*radius+s);
  if(q.x<0.&&p.x< -15.83)tr.x=1.;
  if(q.y>0.&&p.y>13.68)tr.x=1.;
  float bearing=.1328+.33065*clamp(floor((a-.1328)/.33065+.5),.0,4.);
  vec2 span=mat2(cos(bearing),sin(bearing),sin(bearing),-cos(bearing))*q;
  if(q.x<1.){
    float x=.317+5.364*clamp(floor((p.x-.317)/5.364+.5),-3.,0.);
    span=vec2(p.x-x,-q.y);
  }else if(q.y>0.){
    float z=p.y<3.074?.365:(p.y<9.56?5.774:13.622);
    span=vec2(p.y-z,q.x);
  }
  float corner=max(p.x-23.55,-p.y-22.33);
  float side=p.x-23.55> -p.y-22.33?p.y:p.x;
  if(p.x>3.69&&p.y< -2.43&&abs(corner)<abs(tr.x))tr=vec2(corner,side);
  if(p.x>23.35&&p.y> -2.43&&p.y<6.54&&abs(p.x-24.67)<abs(tr.x))tr=vec2(p.x-24.67,p.y);
  if(abs(tr.x)>.3048)tr=span;
  float fw=max(.0005,length(foot)*.745);
  float stripe=thinJoint(tr.x,fw,.3048)*smoothstep(12.32,12.5,r);
  if(stripe<.0001)return col;
  vec2 size=vec2(.2032,.1016);
  vec2 idx=tr/size+vec2(.5,0.);
  vec2 dist=(fract(idx+.5)-.5)*size;
  float mortar=max(thinJoint(dist.x,fw,.004),thinJoint(dist.y,fw,.004));
  float farField=smoothstep(.038,.152,fw);
  mortar=mix(mortar,.112,farField);
  float oxide=(hash21(floor(idx))-.5)*(1.-farField);
  vec3 fired=vec3(.64,.237,.157)+vec3(.204,.105,.071)*oxide;
  vec3 warm=mix(fired,vec3(.863,.819,.761),mortar);
  return mix(col,col*warm*(.91+.21*wear),stripe);
}`
