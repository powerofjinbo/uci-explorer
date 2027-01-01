// Part of entranceIrradiance. Model spill on the actual opaque surfaces,
// keeping the reflective panes and the black sconce housings dark.
export const clubLight=`
  if(pos.x> -14.&&pos.x<33.&&pos.z>310.&&pos.z<352.&&pos.y>12.14&&pos.y<21.5&&night>.001){
    mat2 m=mat2(.98223016,.18768035,-.18768035,.98223016);
    vec2 p=m*(pos.xz-vec2(19.39,331.55));
    vec2 t=m*n.xz;
    vec3 q=vec3(t.x,n.y,t.y);
    vec3 warm=vec3(1.,.735,.414)*night;
    float dx=p.x+12.58;
    if(abs(dx)<4.17&&p.y> -5.55&&p.y<15.79){
      vec2 offset=vec2(abs(dx)-2.478,p.y-13.338);
      float r2=dot(offset,offset);
      // Two back-to-back pools from the cut-outs above and below each
      // projecting lamp. Only the edge of the beam reaches the side returns.
      float a=abs(16.081-pos.y)-.15;
      if(r2<2.3&&a>0.){
        float spread=.086+.723*a;
        float pool=exp(-1.65*r2/(spread*spread))/(.287+1.78*a*a);
        float lamp=smoothstep(.0,.046,a)*(.41+.59*max(.0,q.z));
        rgb+=vec3(1.,.813,.581)*night*pool*lamp;
        if(q.y>.71)rgb+=warm*.46*exp(-r2*1.76);
      }
      float corridor=1.-smoothstep(2.286,2.527,abs(dx));
      float pendant=p.y<6.194?1.857:10.532;
      vec3 d=vec3(-dx,17.091-pos.y,pendant-p.y);
      float cover=corridor*smoothstep(-5.521,-3.542,p.y)*(1.-smoothstep(12.53,15.58,p.y));
      if(pos.y<17.941)rgb+=warm*cover*(.427+5.91*fixtureIrradiance(q,d,1.364));
    }
    if(pos.y>13.766){
      bool hall=p.x> -12.58;
      vec2 cell=hall?p-vec2(.418,-9.607):p-vec2(-22.823,.715);
      float span=hall?7.732:6.034;
      float dist=max(abs(cell.x),abs(cell.y));
      float ceiling=(hall?21.35:20.16)-.446*dist;
      if(dist<span&&pos.y<ceiling){
        float edge=1.-smoothstep(span-.222,span,dist);
        vec2 spot=sign(cell)*min(round(abs(cell)/3.35),vec2(1.))*3.35-cell;
        vec3 d=vec3(spot.x,(hall?17.494:17.066)-pos.y,spot.y);
        rgb+=vec3(1.,.775,.485)*night*edge*(.702+5.69*fixtureIrradiance(q,d,1.46));
      }
      // The north and west garden eaves have rows of warm recessed lights.
      float soffit=hall?17.503:17.054;
      if(dist>=span&&dist<span+1.58&&pos.y<soffit+.07){
        float pitch=hall?1.4432:1.3996;
        float along=min(abs(cell.x),abs(cell.y));
        float du=pitch*(floor(along/pitch)+.5)-along;
        float dv=(hall?8.649:6.988)-dist;
        vec3 lamp=vec3(du,soffit-.023-pos.y,dv);
        rgb+=warm*(.786+.214*q.y)*1.256/(dot(lamp,lamp)+.477);
        if(q.y<-.9&&abs(soffit-pos.y-.019)<.004)
          rgb+=warm*3.76*(1.-smoothstep(.007,.015,du*du+dv*dv));
      }
    }
    if(abs(dx-.595)<1.96&&p.y> -16.33&&p.y< -12.&&pos.y<13.91){
      float i=clamp(round((p.y+14.841)/1.01667),0.,2.);
      vec3 d=vec3(abs(dx-.595)-.798,12.526+.4575*i-pos.y,p.y+14.841-1.01667*i);
      rgb+=warm*.074/(dot(d,d)+.026);
    }
  }
`
