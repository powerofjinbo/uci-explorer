import type {Section} from './construction'
import {SANDED} from './mesh'
import {channelLetters} from './studentLetters'
import {bay,coping,deck,rails} from './humanitiesHallPlan'
import {tapered} from './humanitiesHallStructure'

const shell='#e6dece',white='#eee6d6',joint='#907e6b'

// At the bridge these are the same rail and toe profiles as Krieger
// Hall. The short supports project over the outside of the low panels.
export function humanitiesRails(s:Section,near:boolean){
  for(const [x,z,a,b] of rails){
    const t=s.turn(x,z,Math.atan2(b-z,a-x)),w=Math.hypot(b-z,a-x)
    const n=Math.round(w/bay),d=w/n
    const begin=x===deck.left&&z===deck.front?0:-.056
    const end=b===deck.front&&a!==deck.right?w:w+.055
    t.block(begin,end,2.181,2.795,-.232,-.018,shell,SANDED)
    t.block(begin,end,coping-.128,coping,-.469,.091,white,SANDED)
    t.block(begin,end,1.845,2.163,-.065,.009,shell,SANDED)
    if(near)t.face(begin,end,2.162,2.181,.013,joint)
    for(let j=0;j<=n;j++){
      const at=j*d
      if(j<n&&near)t.face(at+d/2-.005,at+d/2+.005,2.186,2.795,-.015,joint)
      if(near&&j%5===2&&j<n){
        t.box(at,2.397,-.248,.338,.146,.036,'#504a42')
        t.turn(at,-.269,Math.PI).face(-.136,.136,2.345,2.446,.003,'#272724')
      }
      if(!j||j===n)continue
      if(near){
        tapered(t,at,0,[[2.596,.131,.09,.019],[2.81,.17,.346,-.097],
          [3.148,.236,.47,-.148],[3.206,.278,.51,-.168]],shell,SANDED)
      }else t.box(at,2.983,-.129,.197,.479,.302,shell,SANDED)
    }
  }
  for(const x of [deck.left,deck.right])for(const z of [deck.front,deck.back]){
    const t=s.turn(x,z)
    const sx=x===deck.left?1:-1,sz=z===deck.front?1:-1
    t.box(sx*.108,2.986,sz*.108,.273,.454,.273,shell,SANDED)
  }
  if(near){
    const mark=(t:Section)=>channelLetters(t,'HUMANITIES HALL',2.466,2.306,.162,-.019,
      '#332a26','#4c3e37','#393129',.032,0,false,22)
    mark(s.turn(deck.left,40.711,Math.PI/2))
    mark(s.turn(deck.right,45.038,-Math.PI/2))
  }
}
