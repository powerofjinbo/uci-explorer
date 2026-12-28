// Information and Computer Science. In the shared engineering frame +u
// points towards the tower and +v towards Ring Mall. The classroom doors
// face out from the pedestrian deck, one level above the park entrance.
export const bay=1.524
export const outside={u:23.666,v:19.056}
export const court={u:8.885,v:7.655}
export const corner={u:15*bay+.092,v:12*bay+.092}
export const shell={
  soffit:10.617,foot:11.714,cap:20.046,eave:21.076,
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
  throat:[-9.735,9.703,-8.415,8.265] as Rectangle,
  high:22.02,low:19.862,throatY:21.098,
}
export const wells:Rectangle[]=[
  [-17.694,-14.995,-8.496,5.452],
  [15.012,17.719,-8.449,8.064],
]

// The shaded recess above the two rows is the upturned top of the
// second hood. It is opaque in the classroom photographs.
export const windowTiers=[
  {sill:13.147,head:14.433,back:15.949},
  {sill:17.194,head:18.469,back:20.046},
]

// Clockwise in each outward-facing elevation. The diagram on UCI's
// classroom site puts the Aldrich doors on the opposite long face.
export const classrooms={
  bay:20.985/2,front:16.012,inside:9.469,header:9.887,
  park:['259','253','249','243'],ring:['225','219','213','209'],
}
