import { ambientMap } from './skylight'
import { travelGround, type TravelLight } from './preview'
import { mirrorFunctions, mirrorUniforms } from './reflection'
import { contactFunctions, contactUniforms } from './contact'
import { underDeck } from './terraces'
import { fieldFunctions, siteField } from './siteField'
import { PathCover, pathCode } from './paths'
import * as T from 'three'
import { Campus, random, clamp, lerp, pick } from './campus'
import { Batch } from './mesh'

import { atlas, groundMaps } from './textures'
import { type SkyUniforms } from './materials'
function groundMaterial(grain: T.Texture, sky: SkyUniforms, paths: PathCover) {
  // Static road and soil paints are cached by scripts/bake.mjs.
  const map = atlas.basepaths,
    core = atlas.subsoil
  const mat = new T.MeshLambertMaterial({ map })
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, mirrorUniforms, contactUniforms, sky, groundMaps, paths.uniforms, {
      ambientMap,
      siteMap: siteField,
      core: { value: core },
      noiseMap: { value: grain },
    })
    s.vertexShader =
      'varying vec3 geoPos;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      geoPos=position;
    `
      )
    s.fragmentShader =
      pathCode +
      `
      varying vec3 geoPos;
      uniform sampler2D ambientMap;
      uniform sampler2D core,noiseMap,survey,turfMap,roadMap,pavingMap,turfNormal,roadNormal,pavingNormal;
      uniform vec3 sunDir,fogTint;
      uniform float night,daylight,cloud,windTime;
      ${fieldFunctions}
      ${contactFunctions}
      ${mirrorFunctions}
      float contour(vec2 st,float width) {
        vec2 f=abs(fract(st-.5)-.5);
        vec2 pixel=max(fwidth(st),vec2(.0001));
        vec2 d=1.-smoothstep(vec2(width)-.57*pixel,vec2(width)+.57*pixel,f);
        return max(d.x,d.y)*(1.-smoothstep(.07,.35,max(pixel.x,pixel.y)));
      }
    ` +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
      #include <map_fragment>
      vec2 p=geoPos.xz;
      vec3 aerial=texture2D(survey,vMapUv).rgb;
      float dist=length(cameraPosition-geoPos);
      float k=1.-smoothstep(68.,102.,dist);
      vec3 c=diffuseColor.rgb;
      float mask=greenSurface(c);
      float road=(1.-smoothstep(.161,.249,c.r))*(1.-mask);
      float walk=clamp(1.-mask-road,.0,1.);
      float greenField,roadField,walkField,marginField;
      vec3 local=pathsAt(p,texture2D(core,vMapUv).rgb,greenField,roadField,walkField,marginField);
      c=mix(c,local,k);
      mask=mix(mask,greenField,k);
      road=mix(road,roadField,k);
      walk=mix(walk,walkField,k);
      vec3 broad=texture2D(noiseMap,p*.000149).rgb-.5;
      vec3 detail=texture2D(noiseMap,p*.00153).rgb-.5;
      vec2 tiles=mat2(.7986,-.6018,.6018,.7986)*p;
      vec2 grassUV=p*.572, stoneUV=tiles*.385, roadUV=p*.501;
      float grassGrain=dot(texture2D(turfMap,grassUV).rgb,vec3(.92,1.84,.51));
      float aggregate=dot(texture2D(pavingMap,stoneUV).rgb,vec3(.71,1.45,.46));
      float gravel=dot(texture2D(roadMap,roadUV).rgb,vec3(1.33,1.88,.91));
      float grain=mask*grassGrain+walk*aggregate+road*gravel;
      float nearFade=1.-smoothstep(30.,108.,dist);
      vec2 bump=texture2D(turfNormal,grassUV).rg-.5;
      vec2 rock=(texture2D(pavingNormal,stoneUV).rg-.5)*.53;
      vec2 macadam=(texture2D(roadNormal,roadUV).rg-.5)*.58;
      bump=nearFade*(bump*mask*1.32+rock*walk+macadam*road);

      // Fine slab joints, broad expansion strips and the rough aggregate
      // visible in the light on the main pedestrian mall.
      float joint=contour(tiles/1.84,.0026)+.52*contour(tiles/7.36,.003);
      c*=max(.38,1.-walk*joint*.54*(1.-k*marginField));
      float cut=.5-.5*cos((p.x*.37+p.y*.81)*1.42);
      vec3 green=c*vec3(.616,.648,.797);
      float scorch=smoothstep(-.01,.43,broad.x+detail.y*.39);
      green*=1.+.045*cut+.19*broad.g+.105*detail.r;
      green+=scorch*vec3(.044,.016,.001);
      c=mix(c,green,mask);
      // Luminance and chroma from orthophotography remain on the large
      // scales. Exclude most of the original building and tree shadows.
      float leaf=clamp((aerial.g-aerial.r+.014)*12.,0.,1.);
      float sunValue=dot(aerial,vec3(.23,.58,.19));
      float falloff=smoothstep(18.,246.,dist);
      c*=clamp(.96+(.25+falloff*.86)*(sunValue-.44),.57,1.32);
      vec3 earth=pow(aerial,vec3(2.08))*vec3(1.19,1.28,1.07);
      c=mix(c,earth,falloff*(.115+mask*.37+road*.16)*(1.-leaf*.41));
      c*=1.+nearFade*(grain-1.)*(.89+mask*.64)+.091*broad.x+.095*detail.z;
      c*=1.-road*.15;
      c*=mix(1.,contactAt(p),k*.82);
      c+=.003*max(0.,broad.z);
      vec3 flatN=normalize(vec3(bump.x,1.,bump.y));
      float rainy=smoothstep(.72,1.,cloud);
      float pooling=smoothstep(.019,.33,detail.y*.35+broad.x*.85+broad.z*.48);
      float wet=(.32+.68*pooling)*rainy*(1.-mask*.79);
      c*=1.-.39*wet;
      diffuseColor.rgb=max(vec3(.0015),c);
    `
        )
        .replace(
          '#include <normal_fragment_maps>',
          `
      #include <normal_fragment_maps>
      normal=normalize(normal+mat3(viewMatrix)*vec3(bump.x,0.,bump.y));
    `
        )
        .replace(
          '#include <opaque_fragment>',
          `
      vec2 skyPos=(geoPos.xz+512.)/4096.;
      float locality=1.-smoothstep(471.,511.,max(abs(geoPos.x),abs(geoPos.z)));
      float obscured=(1.-texture2D(ambientMap,skyPos).r)*locality;
      outgoingLight-=obscured*.92*reflectedLight.indirectDiffuse;
      vec3 ray=normalize(geoPos-cameraPosition);
      vec3 reflection=reflect(ray,flatN);
      float fres=pow(1.-max(0.,-dot(ray,flatN)),4.);
      float specular=pow(max(.0,dot(reflection,sunDir)),34.);
      vec3 skySpec=mix(fogTint,vec3(.26,.43,.61)*daylight,clamp(reflection.y,0.,1.));
      outgoingLight+=lampLight(geoPos,diffuseColor.rgb);
      if(wet>.015&&dist<140.){
        vec3 reflected=normalize(mix(vec3(ray.x,-ray.y,ray.z),reflection,.28));
        vec4 hit=reflectedSite(geoPos+vec3(.0,.22,.0),reflected);
        skySpec=bounceColor(hit,p+hit.w*reflected.xz,skySpec);
        vec2 ripple=vec2(bump.x*.051,bump.y*.098)*(1.29-.91*pooling);
        skySpec=planarReflection(geoPos,vec3(.0,1.,.0),skySpec,ripple,1.61+1.73*(1.-pooling));
      }
      outgoingLight+=wet*skySpec*(.123+.58*fres);
      outgoingLight+=reflectedLight.directDiffuse*specular*(.11+wet*1.04)*(1.-mask*.7);
      #include <opaque_fragment>
    `
        )
  }
  return mat
}

export function createGround(
  world: Campus,
  grain: T.Texture,
  sky: SkyUniforms,
  paths: PathCover,
  light: TravelLight
) {
  const group = new T.Group(),
    mat = groundMaterial(grain, sky, paths)
  group.name = 'University terrain'
  const simple = travelGround(sky, paths, light)
  if (mat.map) mat.map.anisotropy = 1
  // Chunking keeps most of the grid outside the viewing frustum at ground level.
  const size = 256,
    step = 4,
    n = size / step
  const shared: number[] = []
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = j * (n + 1) + i
      shared.push(k, k + n + 1, k + 1, k + n + 1, k + n + 2, k + 1)
    }
  const index = new T.Uint16BufferAttribute(shared, 1)
  // Maintain the full one-sample border even on the reduced grid. This
  // stitches a distant tile to either of its neighbours without cracks.
  const far: number[] = [],
    stride = 8
  const ix = (x: number, z: number) => z * (n + 1) + x
  for (let z = 0; z < n; z += stride)
    for (let x = 0; x < n; x += stride) {
      const loop: number[] = []
      for (let j = 0; j < stride; j += x === 0 ? 1 : stride) loop.push(ix(x, z + j))
      for (let j = 0; j < stride; j += z + stride === n ? 1 : stride) loop.push(ix(x + j, z + stride))
      for (let j = 0; j < stride; j += x + stride === n ? 1 : stride)
        loop.push(ix(x + stride, z + stride - j))
      for (let j = 0; j < stride; j += z === 0 ? 1 : stride) loop.push(ix(x + stride - j, z))
      const middle = ix(x + stride / 2, z + stride / 2)
      for (let j = 0; j < loop.length; j++) far.push(middle, loop[j], loop[(j + 1) % loop.length])
    }
  const reduced = new T.Uint16BufferAttribute(far, 1)
  const { left, top, width, depth } = world
  for (let z = top; z < top + depth; z += size)
    for (let x = left; x < left + width; x += size) {
      const g = new T.BufferGeometry(),
        pos: number[] = [],
        uv: number[] = [],
        norm: number[] = []
      for (let j = 0; j <= n; j++)
        for (let i = 0; i <= n; i++) {
          const u = x + i * step,
            v = z + j * step
          pos.push(u, underDeck(u, v, world.ground(u, v)), v)
          uv.push((u - left) / width, 1 - (v - top) / depth)
          const dx = world.ground(u - step, v) - world.ground(u + step, v)
          const dz = world.ground(u, v - step) - world.ground(u, v + step)
          const l = Math.hypot(dx, step * 2, dz)
          norm.push(dx / l, (step * 2) / l, dz / l)
        }
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      g.setAttribute('normal', new T.Float32BufferAttribute(norm, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      g.setIndex(index)
      const mesh = new T.Mesh(g, mat)
      mesh.userData.farIndex = reduced
      mesh.userData.lite = simple
      mesh.userData.main = mat
      mesh.userData.fullIndex = index
      mesh.receiveShadow = true
      group.add(mesh)
    }
  return group
}

export function distanceScene(world: Campus, sky: { fogTint: { value: T.Color } }) {
  const group = new T.Group()
  group.name = 'Orange County horizon'
  const { left, top, width, depth } = world
  // Coarse public terrain surrounding the one-metre survey. Mesh resolution
  // increases at the transition to campus. The coast is clipped at sea level.
  const bands = [
    ...Array.from({ length: 32 }, (_, i) => i * 96),
    ...Array.from({ length: 43 }, (_, i) => 3072 + i * 180 + i * i * 11.55),
  ]
  const grid = [
    ...bands
      .slice(1)
      .reverse()
      .map((a) => -a),
    ...bands,
  ]
  const n = grid.length,
    rng = random(1789)
  const pos: number[] = [],
    col: number[] = [],
    indices: number[] = []
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = grid[i] + 256,
        z = grid[j],
        d = Math.max(Math.abs(x - 256) - width / 2, Math.abs(z) - depth / 2)
      const h = world.farHeight(x, z),
        mix = clamp((d - 50) / 220)
      const y = lerp(
        world.ground(x, z) - 3.5,
        Math.max(-24, h) * (1.06 + clamp((d - 3300) / 4400) * 0.48),
        mix
      )
      pos.push(x, y, z)
      const color = new T.Color(
        h < -24.8
          ? '#4a88a4'
          : h > 90
            ? pick(rng, ['#a99877', '#9e976c', '#96896a'])
            : pick(rng, ['#ada48b', '#9fa48a', '#b6ad97', '#9ba088'])
      )
      if (d < 150) color.lerp(new T.Color('#9baf64'), 0.67)
      col.push(color.r, color.g, color.b)
      if (
        i < n - 1 &&
        j < n - 1 &&
        !(x > left + 112 && x < left + width - 194 && z > top + 112 && z < top + depth - 194)
      ) {
        const k = j * n + i
        indices.push(k, k + n, k + 1, k + n, k + n + 1, k + 1)
      }
    }
  const geom = new T.BufferGeometry()
  geom.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geom.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  geom.setIndex(indices)
  geom.computeVertexNormals()
  const terrain = new T.MeshLambertMaterial({ vertexColors: true, fog: false })
  terrain.onBeforeCompile = (s) => {
    s.uniforms.haze = sky.fogTint
    s.fragmentShader =
      'uniform vec3 haze;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float dist=length(vViewPosition);
      float air=mix(.22,.845,1.-exp(-dist*.00028));
      vec3 farTint=mix(haze,vec3(.155,.245,.347)*(.16+haze.b),smoothstep(2900.,13500.,dist)*.81);
      outgoingLight=mix(outgoingLight,farTint,air);
      #include <opaque_fragment>
    `
      )
  }
  const hills = new T.Mesh(geom, terrain)
  const reduced: number[] = []
  // Only a few pixels separate the mountains on compact framebuffers.
  // Retain the campus boundary while coarsening the outer grid.
  const nodes = grid
    .map((_, i) => i)
    .filter((i) => i % 4 === 0 || Math.abs(grid[i]) === 1536 || Math.abs(grid[i]) === 1152)
  for (let y = 0; y < nodes.length - 1; y++)
    for (let x = 0; x < nodes.length - 1; x++) {
      const j = nodes[y],
        i = nodes[x],
        a = nodes[x + 1],
        b = nodes[y + 1]
      if (grid[i] >= -width / 2 && grid[a] <= width / 2 && grid[j] >= -depth / 2 && grid[b] <= depth / 2)
        continue
      reduced.push(j * n + i, b * n + i, j * n + a, j * n + a, b * n + i, b * n + a)
    }
  hills.name = 'Surrounding terrain'
  hills.userData.fullIndex = geom.index
  hills.userData.farIndex = new T.Uint16BufferAttribute(reduced, 1)
  group.add(hills)
  const out = new Batch()
  for (let i = 0; i < 7600; i++) {
    const x = rng() * 7700 - 3850,
      z = rng() * 7400 - 3850
    if (x >= left - 6 && x < left + width + 6 && z >= top - 6 && z < top + depth + 6) continue
    if ((z > 700 && x > -630) || z > 2600 || (x < -1000 && z < -470 && z > -2100 && x > -2050)) continue
    const y = world.farHeight(x, z)
    if (y < -22 || y > 99) continue
    const h = (rng() < 0.012 && z < -1600 ? 48 : 1) + rng() * 9
    out.box(
      x,
      y + h / 2 - 5,
      z,
      17 + rng() * 27,
      h + 10,
      12 + rng() * 16,
      pick(rng, ['#c7c0af', '#d4c6ad', '#bdac9e', '#dfd1c1', '#aa8e7a']),
      0.64,
      0,
      1,
      1,
      false
    )
  }
  const town = out.mesh(terrain, false, false)
  town.name = 'Distant town'
  group.add(town)
  return group
}
