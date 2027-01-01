import type {Tree} from './campus'
import {plan,type Axis,type XY} from './surveySites'

// The inventory is keyed by its unrounded campus coordinates. New stems
// have no predecessor. A corrected crown is a full survey in a local
// frame: offset, crown base, tint and eight radii from scripts/crowns.py.
export type CrownFit=[XY|null,Required<Tree>]

export function registerTrees(trees:Tree[],grid:Axis,fits:CrownFit[],rejected:XY[]=[]){
  const changes=new Map<string,Tree|null>()
  const added=new Map<string,Tree>()
  for(const [x,z] of rejected)changes.set(x+','+z,null)
  for(const [old,[u,v,...data]] of fits){
    const [x,z]=plan(grid,u,v)
    const t:Tree=[x,z,...data]
    if(old)changes.set(old.join(','),t)
    else added.set(x+','+z,t)
  }
  for(let i=trees.length-1;i>=0;i--){
    const [x,z]=trees[i]
    if(Math.abs(x-grid.x)>162||Math.abs(z-grid.z)>162)continue
    const key=x+','+z
    added.delete(key)
    const newTree=changes.get(key)
    if(newTree===null)trees.splice(i,1)
    else if(newTree)trees[i]=newTree
  }
  trees.push(...added.values())
}
