import * as T from 'three'
import { type Campus } from './campus'

// A single signed centimetre field is shared between all 128 m patches.
// Sampling it in the vertex shader keeps close terrain at native resolution
// without allocating a full set of planet, normal and UV arrays for each.
export const tileSize=128
export const contoursGLSL=`
  uniform highp isampler2D contours;
  uniform vec3 surveyGrid;

  ivec2 gridCell(vec2 p){
    return ivec2(round((p+modelMatrix[3].xz-surveyGrid.xy)/surveyGrid.z));
  }
  float landY(ivec2 k){
    return float(texelFetch(contours,clamp(k,ivec2(0),textureSize(contours,0)-ivec2(1)),0).r)*.01;
  }
  vec3 landNormal(ivec2 k){
    float dx=landY(k-ivec2(1,0))-landY(k+ivec2(1,0));
    float dz=landY(k-ivec2(0,1))-landY(k+ivec2(0,1));
    return normalize(vec3(dx,2.*surveyGrid.z,dz));
  }
  vec2 landUV(vec2 p){
    vec2 size=vec2(textureSize(contours,0)-ivec2(1))*surveyGrid.z;
    vec2 q=(p+modelMatrix[3].xz-surveyGrid.xy)/size;
    return vec2(q.x,1.-q.y);
  }
`
export function contourField(world:Campus) {
  const {left,top,width,depth,spacing}=world
  const w=width/spacing+1,d=depth/spacing+1
  const data=world.substrate
  const tex=new T.DataTexture(data,w,d,T.RedIntegerFormat,T.ShortType)
  tex.internalFormat='R16I'
  tex.minFilter=tex.magFilter=T.NearestFilter
  tex.generateMipmaps=false
  tex.needsUpdate=true
  return {contours:{value:tex},surveyGrid:{value:new T.Vector3(left,top,spacing)}}
}

export function terrainPattern(spacing:number,stride:number){
  const n=tileSize/spacing
  const indices:number[]=[]
  const at=(x:number,z:number)=>z*(n+1)+x
  for(let z=0;z<n;z+=stride){
    for(let x=0;x<n;x+=stride){
      const front=at(x,z),left=at(x,z+stride),back=at(x+stride,z+stride),right=at(x+stride,z)
      if(stride===1||x&&z&&x+stride<n&&z+stride<n){
        indices.push(front,left,right,left,back,right)
      }else{
        // Even a far patch shares every perimeter post with a full patch.
        // A fan at the outer cells leaves the centre inexpensive.
        const m=at(x+stride/2,z+stride/2)
        const line=(a:number,b:number,subdivide:boolean)=>{
          const parts=subdivide?stride:1
          const step=(b-a)/parts
          for(let k=0;k<parts;k++)indices.push(m,a+k*step,a+(k+1)*step)
        }
        line(front,left,x===0)
        line(left,back,z+stride===n)
        line(back,right,x+stride===n)
        line(right,front,z===0)
      }
    }
  }
  return new T.Uint16BufferAttribute(indices,1)
}

export function tileGround(world:Campus,main:T.Material,preview:T.Material){
  const {left,top,spacing,width,depth,relief}=world
  const n=tileSize/spacing,w=width/spacing+1
  const group=new T.Group()
  group.name='University terrain'
  const position=new Float32Array((n+1)**2*3)
  for(let j=0,k=0;j<=n;j++)for(let i=0;i<=n;i++,k+=3){
    position[k]=spacing*i
    position[k+2]=spacing*j
  }
  const attr=new T.BufferAttribute(position,3)
  const detail=terrainPattern(spacing,1)
  const middle=spacing===1?terrainPattern(1,4):detail
  const reduced=terrainPattern(spacing,spacing===1?16:4)
  for(let z=top;z<top+depth;z+=tileSize)
   for(let x=left;x<left+width;x+=tileSize){
     const g=new T.BufferGeometry()
     g.setAttribute('position',attr)
     g.setIndex(middle)
     let low=Infinity,high=-Infinity
     const offset=(z-top)/spacing*w+(x-left)/spacing
     for(let j=0;j<=n;j+=2){
       for(let i=offset+j*w;i<=offset+j*w+n;i+=2){
         low=Math.min(low,relief[i])
         high=Math.max(high,relief[i])
       }
     }
     const center=new T.Vector3(tileSize*.5,(low+high)*.005,tileSize*.5)
     const radius=Math.hypot(tileSize/Math.SQRT2,5+(high-low)*.005)
     g.boundingSphere=new T.Sphere(center,radius)
     const mesh=new T.Mesh(g,main)
     mesh.position.set(x,0,z)
     mesh.userData.worldBounds=g.boundingSphere.clone().translate(mesh.position)
     mesh.userData.farIndex=reduced
     mesh.userData.lite=preview
     mesh.userData.main=main
     mesh.userData.fullIndex=middle
     mesh.userData.preciseIndex=detail
     mesh.receiveShadow=true
     group.add(mesh)
   }
  return group
}

