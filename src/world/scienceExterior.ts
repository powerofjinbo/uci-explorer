import type {Section} from './construction'
import {GRANITE,LIGHT,SANDSTONE} from './mesh'
import {
  heel,halfPi,ink,ivory,lime,nose,plum,returnEnd,shoulder,slot,spine,stone,tile,
} from './sciencePlan'
import {folds} from './scienceReading'
import {aisle,court,headLine} from './scienceLibraryPlan'
import {scienceLibraryWalls} from './scienceLibraryWalls'
import {scienceLibraryLoggias} from './scienceLibraryLoggia'
import {scienceLibraryAisles} from './scienceLibraryAisles'

// The level public route runs through the rotunda. Both ends open into the
// wider porches cut from the red stone wall of the court.
function passage(s:Section,detail:boolean){
  const wall=3.302,return_=.932
  for(const sign of [1,-1]){
    const a=sign===1?court.east:spine,b=sign===1?aisle.end:court.west
    s.block(a,b,headLine,headLine+.412,-3.715,3.715,tile,SANDSTONE)
    const count=sign>0?4:8
    for(const side of [-1,1]){
      const q=s.turn(side>0?b:a,wall*side,side>0?Math.PI:0),w=b-a
      const left=sign<0&&side<0?return_:0,right=sign<0&&side>0?w-return_:w
      q.block(left,right,2.168,headLine+.391,-.431,0,ivory,SANDSTONE)
      q.face(left,right,2.622,4.411,.01,plum,GRANITE)
      if(sign===1)continue
      s.box(spine+.822,(3.53+headLine)/2,side*6.687,.158,headLine-3.53,6.731,ivory,SANDSTONE)
      s.box(spine+.485,(3.046+headLine)/2,side*10.061,1.121,headLine-3.046,.271,stone,SANDSTONE)
      s.post(spine+.309,3.1,side*3.978,.361,headLine-3.1,lime,14,.361,SANDSTONE)
      s.box(spine+.517,headLine+.105,side*6.551,1.171,.207,7.031,tile)
    }
    if(detail)for(let i=0;i<count;i++){
      const x=a+(i+.5)*(b-a)/count
      s.box(x,headLine-.028,0,.584,.073,.824,ink)
      s.box(x,headLine-.062,0,.493,.032,.701,'#ffedcc',LIGHT)
      for(const side of [-1,1]){
        s.box(x,headLine-.026,side*2.653,.059,.067,1.289,'#afa696')
        s.box(x,5.62,side*3.288,.026,3.3,.036,'#a29a8e')
      }
    }
  }
}

export function scienceExterior(s:Section,detail:boolean,film?:Section){
  scienceLibraryWalls(s,detail)
  scienceLibraryLoggias(s,detail,film)
  scienceLibraryAisles(s,detail)
  passage(s,detail)
  folds(s.turn(spine,0,halfPi),film?.turn(spine,0,halfPi),4.235)
  for(const sign of [-1,1]){
    const v=sign*(shoulder+slot)*.5
    folds(s.turn(nose,v,-halfPi),film?.turn(nose,v,-halfPi),(shoulder-slot)*.5,true)
    // End pavilions look back along the west wall.
    const x=(spine+returnEnd)/2,a=sign>0?Math.PI:0
    folds(s.turn(x,sign*heel,a),film?.turn(x,sign*heel,a),(spine-returnEnd)*.5)
  }
}
