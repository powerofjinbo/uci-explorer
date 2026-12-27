import {studentMainGrid as grid,plan} from './surveySites'

// Semi-axes of the paving boundaries in front of The Hill. Fitted to
// the exposed arcs, where the ochre band is visible between the trees.
export const ringOval={
  x:44.893323,z:80.823532,angle:-.010919,
  axes:[[6.449,4.015],[10.054,7.546],[12.617,10.053],[16.727,14.236],
        [18.715,16.258],[26.259,22.635],[27.107,23.619]],
}
const center=plan(grid,ringOval.x,ringOval.z)
const c=Math.cos(grid.angle+ringOval.angle),s=Math.sin(grid.angle+ringOval.angle)
const axis=ringOval.axes.map(([a,b])=>'vec2('+a+','+b+')')

// Evaluate the curves in metres on the terrain itself. This keeps the
// rise towards the store, the survey normals and the tree contact field.
export const ovalShade=`
  float ovalInside(vec2 q,vec2 axes,float width){
    float d=(length(q/axes)-1.)*axes.y;
    return 1.-smoothstep(-width,width,d);
  }
  float ovalAt(vec2 p,inout vec3 base){
    vec2 delta=p-vec2(${center.join(',')});
    float pixel=clamp(length(fwidth(p))*.436,.003,.37);
    if(dot(delta,delta)>870.)return 0.;
    vec2 q=mat2(${c},${-s},${s},${c})*delta;
    float limit=ovalInside(q,vec2(27.847,24.563),pixel)*
      (1.-smoothstep(5.014,5.613,q.y+.568*q.x));
    float inner=ovalInside(q,${axis[0]},pixel);
    float ochre=inner+ovalInside(q,${axis[2]},pixel)-ovalInside(q,${axis[1]},pixel)
          +ovalInside(q,${axis[4]},pixel)-ovalInside(q,${axis[3]},pixel)
          +ovalInside(q,${axis[6]},pixel)-ovalInside(q,${axis[5]},pixel);
    vec3 pigment=mix(vec3(.559,.515,.457),vec3(.541,.218,.137),clamp(ochre,0.,1.));
    vec2 st=q/vec2(3.048,3.048);
    float groove=contour(st,.0028);
    pigment*=1.-groove*.321;
    base=mix(base,pigment,limit);
    return limit;
  }
`

// The plan and the lawn exclusion texture use the same footprint.
export function drawOval(ctx:CanvasRenderingContext2D,chart:boolean){
  ctx.save()
  ctx.translate(...center)
  ctx.rotate(grid.angle+ringOval.angle)
  ctx.beginPath()
  ctx.moveTo(-29,-27)
  ctx.lineTo(29,-27)
  ctx.lineTo(29,5.36-29*.568)
  ctx.lineTo(-29,5.36+29*.568)
  ctx.closePath()
  ctx.clip()
  for(let i=ringOval.axes.length;i>=0;i--){
    const [a,b]=ringOval.axes[i]??[27.847,24.563]
    ctx.beginPath()
    ctx.ellipse(0,0,a,b,0,0,Math.PI*2)
    ctx.fillStyle=i%2?(chart?'#f6eee4':'#c2b7a8'):(chart?'#eac3aa':'#b67d69')
    ctx.fill()
  }
  ctx.restore()
}
