import { shrubs, figRow } from './gardenSites'
import { paved } from './terraces'
import * as T from 'three'
import { type Campus, pick, random, TAU, clamp } from './campus'
import { type SkyUniforms } from './materials'
import { treeTemplate } from './botany'
import { atlas } from './textures'

function leafMaterial(sky: SkyUniforms) {
  const material = new T.MeshLambertMaterial({
    map: atlas.leaves,
    side: T.DoubleSide,
    alphaTest: 0.438,
    vertexColors: true,
    shadowSide: T.DoubleSide,
  })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, sky)
    shader.vertexShader =
      `
    uniform float windTime;
    varying vec3 leafEye;
    ` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
      float sway=sin(p.x*.18+p.z*.28+windTime*1.47)+.23*sin(p.z*1.18+p.y*.74+windTime*2.92);
      transformed.x+=sway*.006*position.y;
      transformed.z+=.0038*cos(p.x*.47+windTime*1.94)*position.y;
      leafEye=p-cameraPosition;
    `
      )
    shader.fragmentShader =
      `
    uniform vec3 sunDir;
    uniform float cloud;
    uniform float daylight;
    varying vec3 leafEye;
    ` +
      shader.fragmentShader
        .replace(
          '#include <normal_fragment_begin>',
          `
       #include <normal_fragment_begin>
       if(!gl_FrontFacing)normal=-normal;
    `
        )
        .replace(
          '#include <opaque_fragment>',
          `
      float through=pow(max(dot(normalize(leafEye),sunDir),.0),4.);
      vec3 transmission=diffuseColor.rgb*vec3(1.21,1.13,.66);
      outgoingLight+=transmission*(.061+.788*through*(1.-cloud))*daylight;
      #include <opaque_fragment>
    `
        )
  }
  return material
}

function barkMaterial(light: boolean) {
  const material = new T.MeshLambertMaterial({
    map: light ? atlas.bark : atlas['bark-dark'],
    side: T.DoubleSide,
    vertexColors: true,
  })
  material.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <map_fragment>',
      `
      vec3 bark=texture2D(map,vMapUv).rgb;
      vec3 fibers=texture2D(map,vMapUv*vec2(3.73,2.94)).rgb;
      float ridge=dot(fibers,vec3(.8,1.6,.86));
      vec3 albedo=clamp(bark*vec3(2.82,3.29,4.15),.15,2.5);
      diffuseColor.rgb*=albedo*mix(.35+albedo*.65,vec3(ridge),.28);
    `
    )
  }
  return material
}

type Plant = { x: number; z: number; y: number; tile: number; pose: T.Matrix4; tint: T.Color }
type Species = { wood?: T.InstancedMesh; leaves: T.InstancedMesh }

// One draw for the branches and one for the foliage of each visible species
// and detail level. Template geometry never changes when the camera moves.
export class Groves {
  readonly group = new T.Group()
  private batches: Species[] = []
  private plants: Plant[] = []
  private last = new T.Vector3(1e5, 1e5, 1e5)
  private lastTier = -1
  private sight = new T.Vector3()
  private dir = new T.Vector3()
  constructor(world: Campus, sky: SkyUniforms) {
    this.group.name = 'Aldrich Park and campus trees'
    const rand = random(1933)
    const counts = Array(9).fill(0)
    const temp = new T.Object3D()
    for (const [x, z, raw, kind, dx, dz, theta] of [...world.data.trees, ...shrubs, ...figRow]) {
      const gum = kind === 'gum',
        palm = kind === 'palm',
        pine = kind === 'pine',
        bloom = kind === 'bloom'
      const stonePine = pine && !!dx && dx > raw * 1.39
      const tile = palm
        ? 7
        : stonePine
          ? 8
          : pine
            ? 6
            : gum
              ? pick(rand, [2, 3])
              : bloom
                ? pick(rand, [4, 4, 4, 5])
                : pick(rand, [0, 0, 1, 1, 1])
      const width = palm ? 0.58 : pine ? 0.59 : gum ? 0.62 : bloom ? 1.07 : 1.04
      const height = clamp(raw, 3.7, palm ? 18 : gum ? 32 : 20)
      const size = Math.min(gum ? 17.6 : 15, height * width * (0.83 + 0.33 * rand()))
      const y = stonePine ? 4.38 : (paved(x, z) ?? world.ground(x, z))
      const color = new T.Color(pick(rand, ['#fffded', '#fff9dc', '#f3f7eb', '#fcf6f1', '#e7ecf3']))
      color.multiplyScalar((0.81 + rand() * 0.36) * (tile === 1 ? 1.07 : 1.0))
      temp.position.set(x, y, z)
      const turn = TAU * rand()
      temp.rotation.set(
        (rand() - 0.5) * 0.063,
        theta == null ? turn : -theta + (turn > Math.PI ? Math.PI : 0),
        (rand() - 0.5) * 0.063
      )
      const spread = dx ?? size
      const other = dz ?? size * (0.82 + 0.33 * rand())
      const crown = palm || pine ? 1 : gum ? 1.104 : 1.17
      temp.scale.set(spread * crown, height, other * crown)
      temp.updateMatrix()
      counts[tile]++
      this.plants.push({ x, y, z, tile, pose: temp.matrix.clone(), tint: color })
    }
    const foliage = leafMaterial(sky)
    const dark = barkMaterial(false),
      light = barkMaterial(true)
    for (let lod = 0; lod < 3; lod++) {
      for (let tile = 0; tile < 9; tile++) {
        const geometry = treeTemplate(tile, lod)
        const mesh = (shape: T.BufferGeometry, material: T.Material, name: string) => {
          const instances = new T.InstancedMesh(shape, material, counts[tile])
          instances.name = name
          instances.count = 0
          instances.instanceMatrix.setUsage(T.DynamicDrawUsage)
          instances.frustumCulled = false
          instances.castShadow = instances.receiveShadow = true
          this.group.add(instances)
          return instances
        }
        const leaves = mesh(geometry.leaves, foliage, 'Canopy')
        const wood = geometry.wood
          ? mesh(geometry.wood, tile === 2 || tile === 3 ? light : dark, 'Bark')
          : undefined
        if (wood) wood.instanceMatrix = leaves.instanceMatrix
        this.batches.push({ leaves, wood })
      }
    }
  }
  update(camera: T.Camera, tier: number) {
    const pos = camera.position
    camera.getWorldDirection(this.dir)
    const fast = tier === 0
    if (
      this.last.distanceToSquared(pos) < 12 &&
      this.lastTier === tier &&
      (!fast || this.dir.dot(this.sight) > 0.969)
    )
      return false
    this.sight.copy(this.dir)
    this.last.copy(pos)
    this.lastTier = tier
    const near = [0, 22, 45, 68, 96][tier] ** 2
    const mid = [42, 112, 187, 267, 342][tier] ** 2
    const far = (tier === 0 ? (pos.y > 60 ? 824 : 322) : tier === 1 ? 840 : tier === 2 ? 1240 : 2110) ** 2
    for (const { leaves } of this.batches) leaves.count = 0
    for (const tree of this.plants) {
      const dx = tree.x - pos.x,
        dz = tree.z - pos.z,
        dy = tree.y - pos.y
      const d = dx * dx + dz * dz + dy * dy * 0.68
      if (d > far) continue
      if (fast && d > 441 && dx * this.dir.x + dy * this.dir.y + dz * this.dir.z < Math.sqrt(d) * 0.176 - 9)
        continue
      const batch = this.batches[(d < near ? 0 : d < mid ? 9 : 18) + tree.tile]
      const i = batch.leaves.count++
      batch.leaves.setMatrixAt(i, tree.pose)
      batch.leaves.setColorAt(i, tree.tint)
    }
    for (const { leaves, wood } of this.batches) {
      if (wood) {
        wood.count = leaves.count
        wood.visible = wood.count > 0
        wood.castShadow = tier > 0
        wood.receiveShadow = tier > 0
      }
      leaves.visible = leaves.count > 0
      leaves.receiveShadow = tier > 0
      leaves.castShadow = tier > 0 && (pos.y > 38 || !!wood)
      if (leaves.visible) {
        leaves.instanceMatrix.needsUpdate = true
        leaves.instanceColor!.needsUpdate = true
      }
    }
    return true
  }
}
