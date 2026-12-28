import {Section} from './construction'
import type {Inscriptions} from './craft'
import type {Batch} from './mesh'
import {lectureEntry} from './socialLectureEntry'
import {lectureRoof} from './socialLectureRoof'
import {socialLectureGrid} from './surveySites'

// The arcade, recess and walls stand below two barrels of slightly
// different radius. The distant version keeps every opening, step and
// coping, and leaves out joints, hardware, seams and small fittings.
export function socialLecture(g:Batch,text?:Inscriptions){
  const s=new Section(g,socialLectureGrid),detail=!!text
  lectureEntry(s,detail)
  lectureRoof(s,detail)
}
