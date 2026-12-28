// Information and Computer Science. In the shared engineering frame +u
// points towards the tower and +v towards Ring Mall. The classroom doors
// face out from the pedestrian deck, one level above the park entrance.
export const bay=1.524
export const outside={u:23.666,v:19.056}
export const court={u:8.885,v:7.655}
export const corner={u:15*bay+.092,v:12*bay+.092}
export const shell={
  soffit:10.617,foot:11.714,cap:20.046,eave:20.965,
  return:.541,fin:.182,
}
export const palette={
  limestone:'#eee9dc',cream:'#ebe2d1',sand:'#dbc5a7',soffit:'#ceb494',
  ivory:'#efe8dd',shadow:'#a58f78',glass:'#2c3337',bronze:'#47413a',metal:'#71695d',
}

// Extents are in the fixed icsGrid, including the small displacement of
// the roof ridges from the centre line of the pedestrian deck.
export type Rectangle=[left:number,right:number,north:number,south:number]
export const roof={
  outer:[-18.017,17.985,-13.41,13.26] as Rectangle,
  inner:[-14.612,14.58,-13.41,13.26] as Rectangle,
  throat:[-9.825,9.793,-8.505,8.355] as Rectangle,
  high:22.02,low:19.862,throatY:21.124,
}
export const wells:Rectangle[]=[
  [-17.584,-15.063,-8.474,5.452],
  [15.055,17.637,-8.387,8.081],
]

// The shaded recess above the two rows is the upturned top of the
// second hood. It is opaque in the classroom photographs.
export const windowTiers=[
  {sill:13.081,head:14.419,back:15.772},
  {sill:17.052,head:18.402,back:19.746},
]

// The exterior columns fall six blade pitches apart: four bays along
// Ring Mall and three at either end. The diagram on UCI's
// classroom site puts the Aldrich doors on the opposite long face.
export const classrooms={
  bay:6*bay,front:9*bay,inside:9.469,header:9.887,
  park:['259','253','249','243'],ring:['225','219','213','209'],
}
