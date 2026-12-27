// Keep the lawn footprint separate from the baked colour. Its boundary
// must survive chroma subsampling and cannot be read back from a WebP
// colour blend. Store bare paving at alpha 255 and turf at alpha 128.
export function encodeSubsoil(a:Uint8ClampedArray){
  for(let i=0;i<a.length;i+=4){
    const r=a[i],g=a[i+1],b=a[i+2]
    // Excess green, plus red and blue limits to distinguish foliage
    // from warm cement and painted courts in the canvas palette.
    const k=Math.min((g-.55*r-.45*b)/.22,(g-.928*r)/.12,(g-1.117*b)/.237)/Math.max(26,g)
    const grass=Math.min(1,Math.max(0,(k-.045)/.91))
    // Match the two palettes before filtering, so neither paving nor
    // seasonal grass picks up the colour of its neighbour.
    a[i]=r/(1-.308*grass)
    a[i+1]=g/(1-.17*grass)
    a[i+2]=b/(1-.461*grass)
    a[i+3]=255-127*grass
  }
}
export function bladeStrength(a:Uint8ClampedArray,width:number,u:number,v:number){
  // Bilinear lookup at cell centres, as in the ground shader. Retain
  // a small setback so the longest blades stay on their own side.
  const x=Math.floor(u-.5),z=Math.floor(v-.5)
  if(x<0||z<0||x+1>=width||(z+1)*width+x+1>=a.length*.25)return 0
  const i=(x+z*width)*4,j=i+4*width
  const f=u-.5-x,t=v-.5-z
  const alpha=(1-t)*((1-f)*a[i+3]+f*a[i+7])+t*((1-f)*a[j+3]+f*a[j+7])
  if(alpha>176)return 0
  const green=(1-t)*((1-f)*a[i+1]+f*a[i+5])+t*((1-f)*a[j+1]+f*a[j+5])
  return green/211
}
