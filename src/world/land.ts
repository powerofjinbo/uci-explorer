import { soilCode } from './soil'
import { ambientMap } from './skylight'
import { travelGround, type TravelLight } from './preview'
import { mirrorFunctions, mirrorUniforms } from './reflection'
import { contactFunctions, contactUniforms } from './contact'
import { contoursGLSL, contourField, tileGround } from './terrainGrid'
import { fieldFunctions, siteField } from './siteField'
import { PathCover, pathCode } from './paths'
import * as T from 'three'
import { Campus, random, clamp, lerp, pick } from './campus'
import { Batch } from './mesh'

import { atlas, groundMaps } from './textures'
import { type SkyUniforms } from './materials'
function groundMaterial(grain: T.Texture, sky: SkyUniforms, paths: PathCover,field:ReturnType<typeof contourField>) {
  // Static road and soil paints are cached by scripts/bake.mjs.
  const map = atlas.basepaths,
    core = atlas.subsoil
  const mat = new T.MeshLambertMaterial({ map })
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms,field, mirrorUniforms, contactUniforms, sky, groundMaps, paths.uniforms, {
      ambientMap,
      siteMap: siteField,
      core: { value: core },
      noiseMap: { value: grain },
    })
    s.vertexShader = contoursGLSL+'varying vec3 geoPos;\n'+s.vertexShader
      .replace('#include <uv_vertex>', 'vMapUv=landUV(position.xz);')
      .replace('#include <beginnormal_vertex>',`
        ivec2 surveyPoint=gridCell(position.xz);
        vec3 objectNormal=landNormal(surveyPoint);
      `)
      .replace('#include <begin_vertex>',`
        vec3 transformed=vec3(position.x,landY(surveyPoint),position.z);
        geoPos=transformed+modelMatrix[3].xyz;
      `)
    s.fragmentShader =
      pathCode +
      `
      varying vec3 geoPos;
      uniform highp sampler2DArray finishNormals;
      uniform vec3 sunDir,fogTint;
      uniform float night,daylight,cloud,windTime;
      ${fieldFunctions}
      ${contactFunctions}
      ${mirrorFunctions}
      ${soilCode}
    ` +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
      #include <map_fragment>
      vec2 p=geoPos.xz;
      float dist=length(cameraPosition-geoPos);
      Soil soil=soilAt(p,vMapUv,diffuseColor.rgb,dist);
      float mask=soil.grass;
      float wet=soil.wet;
      float pooling=soil.pooling;
      vec2 turf=(texture(finishNormals,vec3(soil.grassUV,3.)).rg-.5)*1.32;
      vec2 chips=(texture(finishNormals,vec3(soil.mulchUV,2.)).rg-.5)*.97;
      vec2 rock=(texture(finishNormals,vec3(soil.stoneUV,4.)).rg-.5)*.53;
      vec2 macadam=(texture(finishNormals,vec3(soil.roadUV,5.)).rg-.5)*.58;
      vec2 bump=soil.nearFade*(mix(turf,chips,soil.bare)*mask+rock*soil.walk+macadam*soil.road);
      vec3 flatN=normalize(vec3(bump.x,1.,bump.y));
      diffuseColor.rgb=soil.color;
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
      outgoingLight-=(1.-groundShade(geoPos.xz))*reflectedLight.indirectDiffuse;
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
  const field=contourField(world)
  const soilMap=atlas.subsoil.image
  if(soilMap instanceof HTMLImageElement||soilMap instanceof HTMLCanvasElement)
    paths.register(world,soilMap)
  const mat=groundMaterial(grain,sky,paths,field)
  const simple=travelGround(sky,paths,light,field,grain)
  if(mat.map)mat.map.anisotropy=1
  return tileGround(world,mat,simple)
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
