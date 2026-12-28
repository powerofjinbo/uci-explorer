import {beallGrid} from './surveySites'
import {courtSurface} from './highBayGrade'
import {mall,plaza} from './beallGrade'
import {slopingLawn} from './beallLawn'
import {beallEntrance} from './beallEntry'
import {terraces} from './beallTerraces'
import {beallEdges} from './beallEdges'

terraces()
beallEntrance()
mall()
slopingLawn()
beallEdges(plaza)
export const beallField=plaza
const surface=courtSurface(plaza,beallGrid,76)
export const beallLevel=surface.level
export const underBeall=surface.under
export {beallObstacle} from './beallObstacle'
