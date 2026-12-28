import {bayTips,westReturn} from './gatewayHumanitiesPlan'

// Every entry is one group of panes: left edge, mullions, right edge, in
// metres along its storey line. They were read from unrolled photographs
// 25, 27, 35 and 42; the mean difference between views was about 0.2 m.
// Entries after `inferred` complete stretches that no photograph shows.
export type Panes=number[]
export type Rhythm={seen:Panes[],inferred:Panes[]}
const shift=(d:number,list:Panes[])=>list.map(g=>g.map(x=>x+d))
export const panesOf=(r:Rhythm)=>[...r.seen,...r.inferred].sort((a,b)=>a[0]-b[0])

export const secondNorthPanes:Rhythm={
  seen:shift(westReturn,[[.2,1.5],[3.3,4,5.7],[6.3,6.7,7.7],[9.3,11.1],[12.4,12.65,13.6],[15.35,16.55,17.9],[19.1,19.98],
    [23.12,24,24.58],[26.8,28.15],[29.58,29.8],[30.48,31.1,31.97],[33.15,34.1,35.6,35.9],[37.52,38.22,38.78],
    [39.65,39.87,40.62,41.24,41.5],[42.5,42.78],[43.42,43.98],[44.35,44.9,45.5,45.78,46.7],[47.35,48.1]]),
  inferred:[[.5,1.75,3]],
}
// Positions start at the second-floor return, 3.1 m before the south edge.
const south2=3.1
export const secondSouthPanes:Rhythm={
  seen:[[.1,1.35,2.35],...shift(south2,[[.6,1.2,2.1,2.65],[3.65,4.2,5.35,6],[6.65,6.9],[8.15,8.7,9.25],[9.6,10.55,10.75],
    [11.65,13.1,13.4,13.95],[16.1,16.98],[17.6,18.75,19.65,20.2],[21.75,22.65,23.55,24.2,25.7,25.95],[28,28.75,29.85],
    [30.9,31.85],[35.3,35.8],[37.1,38.3]]),
    ...shift(bayTips.second,[[-.42,-.05],[.62,1.35,1.95,2.75],[3.35,3.95,4.75]])],
  inferred:shift(south2,[[40,40.7,41.4],[42.3,43.3],[44.1,45.2]]),
}
const third=5.31
export const thirdNorthPanes:Rhythm={
  seen:shift(third,[[2.6,4.2,6.1,7.7],[10.3,11.2,12.05],[13.3,14.8,15.35],[17,18.5,19.4],[21,22.6,23.25],[24.2,25],[25.25,26.4],
    [26.89,27.49],[27.79,28.19,29.04,29.61],[31.05,31.61,32.47,33.01],[33.71,34.15],[34.77,35.67],[36.81,38.13,38.37],
    [40.55,41.4,42.3,43.35]]),
  inferred:[[.2,1.2],[2.55,3.3,4.05],[4.4,5.2]],
}
const south3=5.9
export const thirdSouthPanes:Rhythm={
  seen:[[.6,1.6,2.55,3.5,4.4,5.3],...shift(south3,[[-.27,.75],[2.65,3.25,4.18],[4.82,5.45],[5.75,6.1,6.65],[8.8,9.75,10],
    [11.55,12.7,12.95],[13.95,14.45],[15.1,16.25],[17.1,18.6,18.9],[20.3,21.05,22,22.6],[23.9,25.05],[26.65,27.6,28.8],
    [29.75,30.3,30.6,31.85],[33.8,35.4],[37.1,37.6]]),
    ...shift(bayTips.third,[[.04,.6],[.7,1.3,1.95],[3.75,4.55]])],
  inferred:shift(south3,[[38.6,39.4],[40.4,41.2,42],[43.1,44.2,45]]),
}
const roof=3.26
export const fourthPanes:Rhythm={
  seen:shift(roof,[[.03,.3],[.85,1.65,3.2],[4.5,6,6.25],[7.3,8.2],[8.55,9.7],[10.68,11.88],[13.15,14,14.6],[15.55,16.12],
    [17.35,17.62,18.25,18.5],[19.5,19.83,21,21.6],[23.5,23.78],[24.15,25.35],[27.1,28.2],[28.88,29.4],[29.8,30.95],
    [32.5,32.75],[33.1,33.98],[34.32,34.55],[35.25,35.5],[36.2,37.6,38.15],[39.3,40.4,40.7],[42.35,43.6,44],[44.5,45.4,46.3],
    [47.9,48.2,49.1]]),
  inferred:[...shift(roof,[[50.6,51.8],[52.7,53.5]]),[.8,2.2],
    ...shift(roof,[[56.1,57.2,58.3],[59,59.95],[60.35,61.6],[62.6,64],[65.2,66.4,67.6],[68.8,70]])],
}
// Ground-floor courtyard glazing, two lights high with a transom at 2.45.
export const lobbyPanes:Panes[]=[[21.95,22.7,23.1],[23.95,24.9,25.8]]
export const lobbyDoors={a:9.85,first:10.45,b:16.75,leaves:7,end:17.25,
  clerestory:[[9.9,10.6],[11.45,12.35,13.2],[14.1,15,15.85],[16.3,16.8,17.2]] as Panes[]}
export const courtPanes:Panes[]=[[1.5,2.45,3.35],[9.72,10.95]]
export const terracePanes:Panes[]=[[3.9,4.35],[7.65,8.4],[9.8,10.4],[13.65,14.45],[15.4,16.5],[19.2,19.65],[22.3,23.5,24.7]]
export const terraceDoors=[4.45,6.05,10.5,12.45,16.65,18.05]
// Ground floor below the south bay, measured on the second-floor line.
export const bayPanes:Panes[]=[[35.75,36.9],[37.15,38.2],[38.8,40],[40.4,40.9]]
export const bayPanesInferred:Panes[]=[[42,43.4],[44.4,45.6],[46.4,47.6],...shift(bayTips.second,[[.62,1.3,1.95,2.75],[3.35,3.95,4.75]])]
// Plaza loggia of the north wing, read from photograph 1.
export const loungePanes:Panes[]=[[.08,.93],[1.61,2.45,3.35],[3.45,4.4,5.47],[6.3,7.05,7.91],[8.9,9.75,10.6]]
export const loggiaPanes:Panes[]=[[2.1,3],[4.4,5.6]]
// Second face of the passage corner, from photograph 7: side light, posts,
// the two leaves and the light beside the corner.
export const passageDoors={side:[3.6,4.05],leaves:[[4.3,5.12],[5.18,6]],light:[6.45,6.84],plate:3.28}
// Both faces carry display boards below the letters of the school.
export const directory={first:[[.95,1.78],[1.92,2.79]],second:[[.08,.95],[1.1,2.1]],head:2.27,low:.95,rack:.58,foot:.36}

// Stone elevations: window centres from the left end of each face.
const series=(first:number,step:number,n:number)=>Array.from({length:n},(_,i)=>first+step*i)
export const longWindows={ground:series(1.78,3.07,12),upper:series(1.78,3.07,12),fourth:series(7.09,1.535,19)}
export const plazaWindows={ground:series(1.87,3.11,3),upper:[...series(1.87,3.11,5),...series(1.87+8*3.11,3.11,3)],fourth:series(1.11,1.555,22)}
export const opening={a:16.05,b:24.8}
// No photograph faces the north front, the notch or the hall side.
export const northWindows={ground:series(12.2,3.02,6),upper:series(1.6,3.02,10),fourth:series(.9,1.51,20)}
export const notchWindows=series(1.9,3.02,5)
export const hallSideWindows=series(1.6,3.05,5)
