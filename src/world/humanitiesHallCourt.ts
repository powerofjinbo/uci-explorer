import {Section} from './construction'
import {ASPHALT,EXPOSED,MULCH,PRECAST,SANDED,TILES,type Batch,type XYZ} from './mesh'
import {humanitiesHallGrid} from './surveySites'
import type {Finish} from './studentGradeField'
import {paving} from './humanitiesHallGrades'
import {humanitiesExteriorRails} from './humanitiesHallRailsOutside'
import {humanitiesGarden} from './humanitiesHallGarden'

const palette:Record<Finish,[string,number]>={
  walk:['#c5b7a7',SANDED],red:['#ad7160',TILES],earth:['#80583e',MULCH],
  road:['#b8aa96',EXPOSED],stone:['#bb9c8c',TILES],stall:['#434449',ASPHALT],
  curb:['#b2a58f',PRECAST],gutter:['#968876',EXPOSED],step:['#c7baa7',SANDED],
}

export function humanitiesHallCourt(g:Batch){
  const s=new Section(g,humanitiesHallGrid)
  const p=([x,y,z]:XYZ,d=0)=>s.at(x,y-d,z)
  for(const {a,b,c,finish} of paving.faces){
    g.tri(p(a),p(b),p(c),...palette[finish])
    if(finish==='red'||finish==='stone')g.mapUV(a[0],a[2],b[0],b[2],c[0],c[2])
  }
  for(const {a,b,drop,finish} of paving.edges){
    const [color,m]=palette[finish]
    g.quad(p(a,drop),p(a),p(b),p(b,drop),color,m)
    g.quad(p(b,drop),p(b),p(a),p(a,drop),color,m)
  }
  humanitiesExteriorRails(s)
  humanitiesGarden(s)
}
