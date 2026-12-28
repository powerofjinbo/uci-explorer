import type {Tree} from './campus'
import {bioCafeGrid,parkviewGrid,plan} from './surveySites'
import {setTrunk} from './trunkSurvey'

// Tree inventory locations at the edge of buildings are frequently a
// crown centre or a high parapet. Check the lower returns independently.
export function cafeStems(trees:Tree[]){
  for(const t of trees){
    const [x,z]=t
    if(x===-270.81&&z===95.52)setTrunk(t,...plan(bioCafeGrid,-1.65,-13.49))
    if(x===-270.28&&z===98.33)setTrunk(t,...plan(bioCafeGrid,-2.68,-10.7))
  }
}

export function parkviewTrees(trees:Tree[]){
  for(let i=trees.length-1;i>=0;i--){
    const t=trees[i],[x,z]=t
    // The bole beside the park path is visible between heights 8 and
    // 12 m. The previous stem location 6.5 m away has no low returns.
    if(x===-15.83&&z===133.39)setTrunk(t,...plan(parkviewGrid,-15.95,-22.33))
    else if(x===-11.8&&z===128.6)trees.splice(i,1)
    // The legacy disk crossed the east parapet. The returns outside
    // the wall stop at 11.2 m and follow a narrow strip along it.
    else if(x===10.33&&z===163.91){
      const [a,b]=plan(parkviewGrid,18.82,-3.16)
      t[0]=a;t[1]=b;t[2]=3.54
      t[4]=3.04;t[5]=1.314;t[6]=parkviewGrid.angle+Math.PI/2
      if(t[9]!==undefined)t[9]=((t[9]&0xffff0000)|0x8080)>>>0
    }
  }
}

export function steinhausTrees(trees:Tree[]){
  for(let i=trees.length-1;i>=0;i--){
    const t=trees[i],[x,z]=t
    if(x===-165&&z===-16){
      // No stem, directly on the suspended east balcony. Neither city
      // image shows a crown, and the vertical returns follow the facade.
      trees.splice(i,1)
    }
    // The occupied plaza is above the ground surface used for the
    // first inventory. Use the observed top elevation above the deck.
    else if(x===-180.07&&z===-9.8){t[2]=9.05;t[4]=10.26;t[5]=7.24}
    else if(x===-174.3&&z===-4.31){t[2]=8.28;t[4]=9.48;t[5]=9.22}
    else if(x===-180.16&&z===-3.84){t[2]=8.56;t[4]=9.08;t[5]=8.87}
  }
}
