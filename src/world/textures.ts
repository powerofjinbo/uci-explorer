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
  if (!small && ['terra', 'aggregate', 'mulch', 'bitumen', 'walkway', 'turf', 'leaves'].includes(name))
    tex.anisotropy = 8
  tex.needsUpdate = true
}

export async function loadMaterials(small: boolean) {
  await Promise.all((Object.keys(atlas) as Name[]).map((n) => read(n, small)))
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
