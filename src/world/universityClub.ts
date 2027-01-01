import {Section} from './construction'
import type {Inscriptions} from './craft'
import type {Batch} from './mesh'
import {universityClubGrid} from './surveySites'
import {clubDeck} from './universityClubDeck'
import {clubPatio} from './universityClubPatio'
import {clubGarden} from './universityClubGarden'
import {clubYard} from './universityClubYard'
import {clubEntry} from './universityClubEntry'
import {clubGlazing} from './universityClubWindows'
import {clubService} from './universityClubService'
import {clubRooms} from './universityClubRooms'
import {clubRoof} from './universityClubRoof'

export function universityClub(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,universityClubGrid),detail=!!(text||film)
  clubDeck(s,detail)
  clubPatio(s,detail)
  clubGarden(s,detail)
  clubYard(s,detail)
  clubRoof(s,detail)
  clubGlazing(s,film,detail)
  clubEntry(s,text,detail)
  clubService(s,detail)
  if(film)clubRooms(s)
}
