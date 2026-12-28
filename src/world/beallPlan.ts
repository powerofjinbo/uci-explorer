import type {XY} from './surveySites'

// 712 includes three distinct structures. The red volume and original
// gallery share the Arts Plaza grid. Their walls, eaves and doors do not
// line up with one another. Use the exterior wall at grade for collision.
export const red={w:7.782,e:26.656,n:-3.237,s:10.729,h:7.376,belt:-.451,floor:-.472}
export const annex={e:26.252,n:-6.448,h:5.163}
export const link={n:-5.957,s:8.612,h:4.687}
export const gallery={w:-16.78,e:4.819,n:-5.957,s:9.46,floor:-.464}
export const cafe={w:-28.879,e:-17.062,n:-9.518,s:2.108,h:4.423,floor:-.807}
export const base=-3.672
export const endDoor={a:.254,b:2.684}
export const galleryDoor={a:6.569,b:9.201}
export const cafeDoor={a:-4.867,b:-.904}
export const cafeBays=[[-27.022,-23.112],[-21.752,-18.741]]
export const beallOutline:XY[]=[
  [cafe.w,cafe.n],[cafe.e,cafe.n],[cafe.e,gallery.n],
  [gallery.e,link.n],[red.w,link.n],[red.w,annex.n],[annex.e,annex.n],
  [annex.e,red.n],[red.e,red.n],[red.e,red.s],[red.w,red.s],[red.w,link.s],
  [gallery.e,link.s],[gallery.e,gallery.s],[gallery.w,gallery.s],[gallery.w,cafe.s],[cafe.w,cafe.s],
]
export const redDeck=(v:number)=>6.257+.01835*v
export const cafeDeck=(v:number)=>3.475+.01875*v
export const linkDeck=(v:number)=>4.391+.01946*v
export const rearDeck=(v:number)=>4.27-.00754*v
export const shadeRow=(u:number)=>6.783-.177*(u+27.901)
export const patioPosts=[-27.879,-22.957,-18.034]
