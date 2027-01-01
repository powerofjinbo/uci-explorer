import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {uciGreenhouseGrid} from './surveySites'
import {northGlass,northShade,southGlass,southShade} from './uciGreenhousePlan'
import {uciGreenhouseGlass,uciGreenhouseLeanTo} from './uciGreenhouseGlass'
import {uciGreenhouseHall} from './uciGreenhouseHall'
import {uciGreenhouseShade} from './uciGreenhouseShade'

// Each mapped building draws only its own parts, so the five outlines keep
// separate batches, distances and collisions. No name or number is legible
// on the walls in the supplied images, therefore none is invented here.
export function uciGreenhouse(g:Batch,text?:Inscriptions){
  uciGreenhouseHall(new Section(g,uciGreenhouseGrid),!!text)
}
export function uciGreenhouseNorth(g:Batch,text?:Inscriptions){
  uciGreenhouseGlass(new Section(g,uciGreenhouseGrid),northGlass,!!text)
}
export function uciGreenhouseSouth(g:Batch,text?:Inscriptions){
  const s=new Section(g,uciGreenhouseGrid)
  uciGreenhouseGlass(s,southGlass,!!text)
  uciGreenhouseLeanTo(s,!!text)
}
export function uciGreenhouseNorthShade(g:Batch,text?:Inscriptions){
  uciGreenhouseShade(new Section(g,uciGreenhouseGrid),northShade,!!text)
}
export function uciGreenhouseSouthShade(g:Batch,text?:Inscriptions){
  uciGreenhouseShade(new Section(g,uciGreenhouseGrid),southShade,!!text)
}
