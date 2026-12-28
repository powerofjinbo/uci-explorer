import type {Section} from './construction'
import type {Finish,GradeField} from './studentGradeField'
import {ASPHALT,CONCRETE,EXPOSED,MULCH,SANDED,type XYZ} from './mesh'
import {bookstoreField} from './studentLaneGrade'

const finishes:Record<Finish,[string,number]>={
  walk:['#bcb0a1',CONCRETE],red:['#ae8069',EXPOSED],earth:['#71503b',MULCH],
  curb:['#b8ac9e',SANDED],road:['#a39484',EXPOSED],gutter:['#92867a',EXPOSED],
  stone:['#bdac97',EXPOSED],step:['#c7b9a5',SANDED],stall:['#434349',ASPHALT],
}
export function bookPaving(t:Section){
  gradedPaving(t,bookstoreField)
}

export function gradedPaving(t:Section,field:GradeField,palette:Partial<typeof finishes>={}){
  const colors={...finishes,...palette}
  const p=([x,y,z]:XYZ,d=0)=>t.at(x,y-d,z)
  for(const {a,b,c,finish} of field.faces){
    t.g.tri(p(a),p(b),p(c),...colors[finish])
  }
  for(const {a,b,drop,finish} of field.edges){
    const [color,m]=colors[finish]
    t.g.quad(p(a,drop),p(a),p(b),p(b,drop),color,m)
    t.g.quad(p(b,drop),p(b),p(a),p(a,drop),color,m)
  }
}
