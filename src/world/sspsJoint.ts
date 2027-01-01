import type {XYZ} from './mesh'
import {GradeField} from './studentGradeField'
import {e,floorY,garageEntry,jointEnds,jointRows,left,level,mouth,recess,right,w} from './sspsPlan'

// A wedge between the two grids. Share all four edge points with the
// adjoining wings so the visible triangles also define walk height.
export const throat=[left,right]
export const lightWell=7.19
function row(i:number,v:number):XYZ[]{
  const [[x,z],[r,d]]=v===recess?[[w.side(v),v],[e.side(v),v]]:jointEnds(v)
  const low=floorY(w,i,w.seam,v),high=floorY(e,i,e.seam,v===w.south?e.south:v)
  const y=i===2&&v===w.south?garageEntry:i===6?v===recess?21.21:v===w.south?21.288:21.058:level[i]
  const at=(u:number):XYZ=>[u,y,v===w.south?mouth:v]
  return [[x,low,z],at(left),at(right),[r,high,d]]
}
function jointDeck(i:number){
  const deck=new GradeField()
  let from=row(i,recess)
  for(const v of jointRows.slice(1)){
    const to=row(i,v)
    for(let j=0;j<3;j++){
      if(j===1&&v===w.south&&i>2)continue
      const a:XYZ=[...from[j]],d:XYZ=[...from[j+1]]
      if(j===1&&i===6&&v===jointRows[2])a[2]=d[2]=lightWell
      deck.patch(a,to[j],to[j+1],d,'road')
    }
    from=to
  }
  return deck
}
export const centre=level.map((_,i)=>jointDeck(i))
