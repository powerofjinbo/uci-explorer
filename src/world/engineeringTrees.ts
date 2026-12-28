import type {Tree} from './campus'
import {engineeringLabGrid as lab,engineeringAnnexGrid as annex,plan,rockwellGrid as rec} from './surveySites'
import {setTrunk} from './trunkSurvey'

// Trees from the earlier canopy pass at the two 311 buildings and the
// test yard. The apparent crowns coincide with the connector, roof plant,
// photovoltaic panels and crane beams in both orthophotos. Use individual
// inventory keys so the real line of trees beyond the wall is preserved.
const structures=new Set(['197,229','193,212','292,262','318,248','323,241','318,225',
  '307,212','311,217','320,255'])
const beds=[
  [175.43,220.55,-22.27,20.46],[178.88,226.48,-15.48,20.95],[182.41,232.27,-10.62,21.52],
  [174.52,209.68,-29.86,15.17],[171.65,203.34,-36.44,14.26],[174.73,201.42,-36.44,10.65],
]
// Crown frame and three packed words fitted with scripts/crowns.py.
// Each tree retains the surveyed stem and height. The profile stores
// the canopy offset, base, foliage tint and eight directional radii.
export function engineeringCourtTrees(trees:Tree[]){
  for(let i=trees.length-1;i>=0;i--){
    const t=trees[i],[x,z]=t
    // The strongest return here was the head of the Engineering Hall
    // fire stair. The oak beside it crests at about 21 m on the plaza.
    if(x===104&&z===273){setTrunk(t,103.73,277.94);t[2]=8.8}
    // The only crown south of the pergola is over the patch of soil
    // in the lawn. Preserve its inventory height (17.78 minus 11.4).
    if(x===256.49&&z===214.06)setTrunk(t,...plan(annex,22.6,38.85))
    if(x===261&&z===323)t.splice(0,t.length,x,z,9.33,'palm',6.5243,5.573,2.6231,7,38,0xb8af7882,0x7d672798,0x8579a466)
    if(x===292&&z===334)setTrunk(t,...plan(lab,-53.53,78.18))
    if(x<170||x>338||z<185||z>272)continue
    if(x<183){
      const well=beds.find(([u,v])=>u===x&&v===z)
      if(well)setTrunk(t,...plan(rec,well[2],well[3]))
      continue
    }
    if(x===215.55&&z===244.91)
      t.splice(0,t.length,...plan(rec,24.81,3.38),6.37,'bloom',4.5435,4.1382,2.4922,22,17,0x9951b25f,0x5e85809b,0xb48a9658)
    if(structures.has(x+','+z)){
      trees.splice(i,1)
      continue
    }
    // The 2026 approach from the Annex is a paved turn. The crown to
    // the west belongs inside the circular planter, not on the curb.
    if(x===257.91&&z===221.57)trees.splice(i,1)
    if(x===249.9&&z===230.58)
      t.splice(0,t.length,...plan(lab,-26.58,-26.67),6.51,'oak',5.7635,4.1617,0.8569,1,21,0xcc64df60,0x4141539f,0xdb767963)
    if(x===330.84&&z===234.75)setTrunk(t,...plan(lab,37.18,23.68))
    if(x===207.87&&z===243.36)
      t.splice(0,t.length,...plan(rec,17.26,10.51),11.49,'palm',6.2903,5.7158,1.6058,7,36,0xd9af3b92,0x8a837164,0x645d657e)
    if(x===205.72&&z===253.49){
      setTrunk(t,...plan(rec,23.38,17.99))
      t[2]=4.556
    }
  }
  // Two peaks above the 12.5 m bed at the base of the stair reach
  // 19.54 and 24.06 m. The lower palm was merged into its neighbour.
  trees.push([...plan(lab,-73.58,46.28),9.151,'palm',6.0158,5.4023,2.4459,7,36,0xb8bd6872,0x78736f76,0x604a626e],
    [...plan(rec,12.49,10.54),7.03,'palm',4.9055,4.1919,1.9239,7,29,0xdbaf1170,0x537a217a,0x2e183c3f],
    [...plan(rec,18.74,18.37),4.52,'bloom',3.0494,2.4945,1.3009,22,12,0xb7714e7f,0x5355445b,0x52394053],
    [...plan(lab,-25.32,-27.25),5.263,'oak',4.135,3.286,2.88,1,16,0xcc7eef4e,0x2718313e,0x3a437073],
    [...plan(lab,-25.585,-25.415),5.807,'oak',4.8942,3.9087,1.8595,1,17,0xbb783895,0xdb438483,0x523366a3])
}
