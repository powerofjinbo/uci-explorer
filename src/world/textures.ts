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
  moon:map(true),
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
  'bark-dark':map(),
  'bark-pine':map(),
  'bark-palm':map(),
  'bark-n':map(),
  'bark-dark-n':map(),
  'bark-pine-n':map(),
  'bark-palm-n':map(),
  aerial: map(false, false),
  meadow: map(false,false),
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
      : name === 'meadow'?768:name === 'subsoil'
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

// These six normal maps have the same texel density. An RG array keeps
// the original XY relief without using three separate texture units.
export const finishNormals = { value: new T.DataArrayTexture() }
function packRelief() {
  const layers = [atlas['aggregate-n'], atlas['terra-n'], atlas['mulch-n'],
    atlas['turf-n'],atlas['walkway-n'],atlas['bitumen-n']]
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


// One row of the soil response map covers the campus centre at a
// quarter metre per pixel. The second covers the extended campus.
// This texture is single-channel, with +Z (south) increasing downwards.
const meadow = {value:new T.DataTexture()}
const groundColor = {value:new T.DataArrayTexture()}
export const facadeColor = {value:new T.DataArrayTexture()}
function packColour(colors:T.Texture[], size:number, small:boolean) {
  const a=document.createElement('canvas')
  a.width=a.height=size
  const c=a.getContext('2d',{willReadFrequently:true})!
  const array=new Uint8Array(size*size*4*colors.length)
  c.scale(1,-1)
  for(let i=0;i<colors.length;i++){
    c.drawImage(colors[i].image as CanvasImageSource,0,-size,size,size)
    array.set(c.getImageData(0,0,size,size).data,i*size*size*4)
  }
  const layers=new T.DataArrayTexture(array,size,size,colors.length)
  layers.generateMipmaps=true
  layers.magFilter=T.LinearFilter
  layers.minFilter=T.LinearMipmapLinearFilter
  layers.wrapS=layers.wrapT=T.RepeatWrapping
  layers.anisotropy=small?2:8
  layers.needsUpdate=true
  return layers
}
// Both surveys share a 1536 px period. Their two layers replace two
// samplers in the facade shader, leaving room for directional skylight.
export const facadeSamples=`
uniform highp sampler2DArray facadeColor;
vec4 aggregateTex(vec2 p){ return texture(facadeColor,vec3(p,0.)); }
vec4 tileTex(vec2 p){ return texture(facadeColor,vec3(p,1.)); }
`

function packSoil(small:boolean){
  const side=small?768:1536
  const a=document.createElement('canvas')
  a.width=side
  a.height=side*2
  const c=a.getContext('2d',{willReadFrequently:true})!
  c.drawImage(atlas.meadow.image as CanvasImageSource,0,0,side,side*2)
  const pixels=c.getImageData(0,0,side,side*2).data
  const values=new Uint8Array(side*side*2)
  for(let j=0;j<values.length;j++)values[j]=pixels[4*j]
  const tex=new T.DataTexture(values,side,side*2,T.RedFormat)
  tex.generateMipmaps=true
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.needsUpdate=true
  meadow.value=tex

  // Formwork has the same period as the paving maps. Share the
  // sampler to leave room for the close shadow view on 16-unit GPUs.
  groundColor.value=packColour([atlas.turf,atlas.walkway,atlas.bitumen,atlas.mulch,atlas.formwork],small?512:1024,small)
  const width=(atlas.aggregate.image as HTMLImageElement).width
  facadeColor.value=packColour([atlas.aggregate,atlas.terra],width,small)
}

export async function loadMaterials(small: boolean) {
  await Promise.all((Object.keys(atlas) as Name[]).map((n) => read(n, small)))
  packRelief()
  packSoil(small)
}
export const skyMaps = {
  fairSky: { value: atlas.cumulus },
  duskSky: { value: atlas.dusk },
  greySky: { value: atlas.stratus },
}
export const groundMaps = {
  survey: { value: atlas.aerial },
  groundColor,
  meadow,
  finishNormals,
}
