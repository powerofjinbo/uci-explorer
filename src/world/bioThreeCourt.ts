import {Section} from './construction'
import {ALUMINUM,EXPOSED,MOWN,TILES,type Batch} from './mesh'
import {bioThreeEastGrid} from './surveySites'
import {courtPaving} from './highBayPaving'
import {hallField as field,brick,lawn,libraryEdge,flights,treadXs,verge} from './bioThreeSite'
import {hall} from './bioThreePlan'

export function bioThreeCourt(g:Batch){
  const s=new Section(g,bioThreeEastGrid),mark=courtPaving(s,field)
  const y=(u:number,v:number)=>field.level(u,v)!
  for(const {a,b,c} of brick){
    g.tri(s.at(...a),s.at(...b),s.at(...c),'#b88e75',TILES)
    g.mapUV(...[a,b,c].flatMap(([u,,v])=>[u*.986-v*.167,u*.167+v*.986]))
  }
  for(const {a,b,c} of lawn)g.tri(s.at(...a),s.at(...b),s.at(...c),'#778241',MOWN)
  // The joints follow the posts, then turn into the door reveals.
  for(const u of [14.021,17.2,21.35,23.55,26.711,29.95,34.23,37.27,40.36,42.5,46.65])
    mark([u,libraryEdge(u)+.007],[u,u>hall.a&&u<hall.b?hall.back-.022:hall.n-.037],.018,'#8f8a81')
  for(const v of [-40.259,-38.902,-37.311,-35.429])mark([10.17,v],[51.718,v],.016,'#938b7d')
  for(const u of [26.85,35.1]){
    // Brushed threshold, with the slots following the width of the leaf.
    s.box(u+.95,5.318,-34.551,1.895,.014,.222,'#968e80',ALUMINUM)
    for(let j=0;j<5;j++)s.box(u+.95,5.326,-34.641+.046*j,1.87,.004,.013,'#5b544e')
  }
  for(const v of [flights.n,-28.204,-25.547,flights.s])
    mark([46.413,v],[48.291,v],.015,'#898178')
  // Thin contrasting insets sit back from the noses of the four treads.
  for(const [i,u] of treadXs.entries()){
    const h=flights.lip+(i+1)*(flights.landing-flights.lip)/flights.count
    const w=flights.s-flights.n
    s.box(u+.061,h+.002,flights.n+w/2,.041,.005,w-.064,'#817974',EXPOSED)
    for(const v of [flights.n,flights.s])
      s.box(u+.02,h-.041,v,.071,.091,.071,'#b2a89b',EXPOSED)
  }
  for(const v of [-31.711,-29.2,-26.204,-23.705])
    mark([49.426,v],[verge-.03,v],.017,'#888279')
  for(const x of [30.6,33.457,36.302,39.156,41.628,44.038,46.622,49.918]){
    const a=x<=38.38?14.294:18.051,b=x>41.64?19.469:26.62
    mark([x,a],[x,b],.017,'#89847e')
  }
  for(const v of [18.589,21.774,23.96,26.433])
    mark([28.696,v],[v===21.774?41.602:51.785,v],.017,'#948c80')
  // Scuppers on the paired front piers discharge into square grates.
  for(const u of [23.55,40.36]){
    const v=hall.front-.274,h=y(u,v)
    s.box(u,h+.003,v,.341,.018,.309,'#484641',ALUMINUM)
    for(let j=-4;j<=4;j++)s.box(u+j*.037,h+.014,v,.019,.012,.293,'#8c8881',ALUMINUM)
  }
}
