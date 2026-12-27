import * as T from 'three'

// The tiled photometric channels are sampled as values and normalised against
// each survey's mean in the shaders. Only the panoramas use the sRGB transfer.
function map(panorama = false, repeat = true) {
  const texture = new T.Texture()
  if (panorama) texture.colorSpace = T.SRGBColorSpace
  if (repeat) {
    texture.wrapS = T.RepeatWrapping
    if (!panorama) texture.wrapT = T.RepeatWrapping
  }
  texture.anisotropy = panorama ? 1 : 2
  return texture
}

export const atlas = {
  basepaths: map(true, false),
  subsoil: map(true, false),
  cumulus: map(true),
  dusk: map(true),
  stratus: map(true),
  turf: map(),
  'turf-n': map(),
  bitumen: map(),
  'bitumen-n': map(),
  mulch: map(),
  'mulch-n': map(),
  aggregate: map(),
  'aggregate-n': map(),
  terra: map(),
  'terra-n': map(),
  walkway: map(),
  'walkway-n': map(),
  formwork: map(),
  bark: map(),
  'bark-dark': map(),
  aerial: map(false, false),
  leaves: map(true, false),
  portraits: map(true, false),
  bear: map(true, false),
  union: map(true, false),
}

type Name = keyof typeof atlas
async function read(name: Name, small: boolean) {
  const file = name + '.webp'
  const bundle = (globalThis as { uciLocalFiles?: Record<string, string> }).uciLocalFiles
  const image = new Image()
  image.decoding = 'async'
  image.src = bundle?.[file] ? 'data:image/webp;base64,' + bundle[file] : './data/' + file
  await image.decode()
  const tex = atlas[name]
  const width = small
    ? name === 'aerial' || name === 'basepaths'
      ? 2048
      : name === 'subsoil'
        ? 1536
        : tex.colorSpace === T.SRGBColorSpace
          ? 1792
          : 512
    : image.naturalWidth
  if (image.naturalWidth > width) {
    const mip = document.createElement('canvas')
    mip.width = width
    mip.height = Math.round((width * image.naturalHeight) / image.naturalWidth)
    mip.getContext('2d')!.drawImage(image, 0, 0, mip.width, mip.height)
    tex.image = mip
    tex.anisotropy = 1
  } else tex.image = image
  if (
    !small &&
    ['bear', 'union', 'terra', 'aggregate', 'mulch', 'bitumen', 'walkway', 'turf', 'leaves'].includes(name)
  )
    tex.anisotropy = 8
  tex.needsUpdate = true
}

// These three normal maps have the same texel density. An RG array keeps
// the original XY relief without using three separate texture units.
export const finishNormals = { value: new T.DataArrayTexture() }
function packRelief() {
  const layers = [atlas['aggregate-n'], atlas['terra-n'], atlas['mulch-n']]
  const size = (layers[0].image as HTMLImageElement).width
  const buffer = new Uint8Array(2 * size * size * layers.length)
  const a = document.createElement('canvas')
  a.width = a.height = size
  const c = a.getContext('2d', { willReadFrequently: true })!
  c.scale(1, -1)
  for (let k = 0; k < layers.length; k++) {
    c.drawImage(layers[k].image as CanvasImageSource, 0, -size, size, size)
    const bytes = c.getImageData(0, 0, size, size).data
    const start = k * size * size * 2
    for (let i = 0; i < size * size; i++) {
      buffer[start + 2 * i] = bytes[4 * i]
      buffer[start + 2 * i + 1] = bytes[4 * i + 1]
    }
  }
  const tex = new T.DataArrayTexture(buffer, size, size, layers.length)
  tex.format = T.RGFormat
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.generateMipmaps = true
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.anisotropy = 2
  tex.needsUpdate = true
  finishNormals.value = tex
}

export async function loadMaterials(small: boolean) {
  await Promise.all((Object.keys(atlas) as Name[]).map((n) => read(n, small)))
  packRelief()
}
export const skyMaps = {
  fairSky: { value: atlas.cumulus },
  duskSky: { value: atlas.dusk },
  greySky: { value: atlas.stratus },
}
export const groundMaps = {
  survey: { value: atlas.aerial },
  turfMap: { value: atlas.turf },
  roadMap: { value: atlas.bitumen },
  pavingMap: { value: atlas.walkway },
  turfNormal: { value: atlas['turf-n'] },
  roadNormal: { value: atlas['bitumen-n'] },
  pavingNormal: { value: atlas['walkway-n'] },
}
