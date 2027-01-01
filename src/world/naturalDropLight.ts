// Use the entrance grid and storey heights from the two laboratory
// models. The light belongs to the timber soffits and walls behind
// the glass, leaving the reflections of the curved curtain unchanged.
export const naturalDropLight=`
  if(pos.x> -242.&&pos.x< -208.&&pos.z>164.&&pos.z<205.&&pos.y>10.82&&pos.y<33.31){
    mat2 m=mat2(.361342,.932434,-.932434,.361342);
    vec2 p=m*(pos.xz-vec2(-224.57317,196.72012));
    vec2 t=m*n.xz;
    vec3 q=vec3(t.x,n.y,t.y);
    float r=length(p);
    float y=pos.y-11.712;
    float level=clamp(floor((y+.036)/4.572),0.,3.);
    float h=y-level*4.572;
    if(r<11.51&&h<4.57){
      // Continuous ring, then the outer downlights on the return.
      vec2 radial=p/max(.001,r);
      vec2 d=radial*(3.369-r);
      vec3 lamp=fixtureIrradiance(q,vec3(d.x,3.066-h,d.y),.876);
      lamp+=fixtureIrradiance(-q,vec3(-d.x,h-3.066,-d.y),1.184)*.85;
      d=radial*((level<.5?5.162:8.232)-r);
      lamp+=fixtureIrradiance(q,vec3(d.x,(level<.5?3.71:4.14)-h,d.y),.731);
      float falloff=(1.-smoothstep(9.54,11.48,r))*smoothstep(-.83,.016,y);
      rgb+=vec3(1.,.642,.317)*(.32+4.11*lamp)*falloff*(.031+night*(level<.5?1.15:.725));
    }
    if(r>8.72&&r<17.85&&p.x>3.92&&p.y<.28){
      // Three downlights in each stair landing and the two faces of
      // the narrow wall lamp on the leading pier.
      float row=clamp(round((r-10.782)/1.153),0.,2.);
      vec2 d=vec2(.9082,-.4186)*(10.782+row*1.153)-p;
      vec3 lamp=fixtureIrradiance(q,vec3(d.x,3.828-h,d.y),.64);
      lamp+=fixtureIrradiance(-q,vec3(-d.x,h-3.828,-d.y),.992)*.784;
      d=vec2(12.748,-8.211)-p;
      lamp+=fixtureIrradiance(q,vec3(d.x,1.97-h,d.y),.559);
      float fade=smoothstep(8.72,9.72,r)*(1.-smoothstep(16.2,17.85,r));
      rgb+=vec3(1.,.557,.192)*lamp*fade*(.025+6.32*night);
    }
    if(y<5.1&&p.x>15.4&&p.x<29.1){
      vec2 d=(p.y>0.?vec2(19.918,4.176):vec2(19.407,-4.271))-p;
      float falloff=1.-smoothstep(2.,4.12,length(d));
      rgb+=vec3(.933,1.,.382)*fixtureIrradiance(q,vec3(d.x,2.04-y,d.y),.884)*falloff*night*2.566;
    }
  }
`
