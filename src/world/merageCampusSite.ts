import {CourtGrade,courtSurface} from './highBayGrade'
import {arcCourt,arcBeds} from './merageCampusArc'
import {westCourt,roundBeds} from './merageCampusWest'
import {northCourt,northBeds} from './merageCampusNorth'
import {eastCourt,eastBeds} from './merageCampusEast'
import {centralCourt,courtBeds} from './merageCampusCentral'
import {southCourt,sideBank,stairBeds} from './merageCampusSouth'
import {campusGrid,type Bed} from './merageCampusPlan'

export const merageCampusBeds:Bed[]=[...courtBeds,...stairBeds,sideBank,...eastBeds,...arcBeds,...roundBeds,...northBeds]
export const merageGrades=new CourtGrade()
centralCourt(merageGrades)
southCourt(merageGrades)
eastCourt(merageGrades)
arcCourt(merageGrades)
westCourt(merageGrades)
northCourt(merageGrades)

const {level,under}=courtSurface(merageGrades,campusGrid,134)
export const merageCampusLevel=level,underMerageCampus=under
