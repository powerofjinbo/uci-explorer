import type {Tree} from './campus'
import {artStudioGrid,beallGrid,contemporaryGrid,productionStudioGrid,trevorTheatreGrid,type XY} from './surveySites'
import {registerTrees,type CrownFit} from './registeredTrees'

const fits:CrownFit[]=[
  // Peltason verges. Avoid attributing steelwork to the tree beside it.
  [[-172.74,-357.42],[-47.5,66.71,16.93,'pine',6.1304,5.2746,-3.0419,9,41,0x845c5c62,0x81727f88,0x73875b60]],
  [[-167.71,-317.03],[-61.27,104.68,10.28,'oak',9.2092,7.4489,2.5913,12,31,0x96605b7c,0x77768397,0x74727590]],
  [[-158.09,-319.26],[-49.73,106.37,10.58,'oak',7.5124,6.1925,3.123,12,29,0x86765484,0xa85f978e,0x867f6b93]],
  [[-155.08,-325.21],[-46.97,102.25,10.72,'oak',8.8006,7.4792,2.8828,12,29,0x97698c5f,0x6f7c77ac,0x9f698a70]],
  // The two pairs of circular wells on the Humanities landing.
  [[-152.36,-310.71],[-50.69,117.43,7.3,'oak',8.3404,7.0195,2.9665,1,27,0x88776375,0xbd7a9b8c,0x726c6588]],
  [[-161.04,-306.81],[-60.09,117.43,7.12,'oak',9.366,7.5417,2.433,1,37,0x88855f78,0x90857894,0x79718783]],
  [[-158.32,-301.4],[-60.09,124.41,5.39,'oak',5.5565,5.3236,.7972,1,23,0x8882639a,0xdadb446c,0x5e467d70]],
  [[-149.35,-305.61],[-50.69,124.41,2.82,'oak',2.19,1.79,-.4692,1,9,0x884b8080,0x80808080,0x80808080]],
  // The plane trees straddle the water table and seven stone benches.
  [[-206.92,-407.59],[-54.54,5.623,10.27,'oak',6.4346,5.5745,-2.6811,12,29,0x975c57a8,0x93768052,0x638c73a0]],
  [null,[-50.23,5.626,6.13,'oak',4.804,3.9801,2.2382,12,18,0x96856f94,0x60685a51,0x8b347169]],
  [[-199.49,-411.45],[-45.6,5.626,11.6,'oak',7.0274,6.0317,1.4595,12,31,0xb953678e,0x857d8b66,0x633f3a90]],
  [[-192.09,-414.97],[-40.47,5.626,14.02,'oak',9.3533,7.1017,2.5791,12,42,0xa85a6a5e,0x86b2ae5f,0x8a497278]],
  [[-207.85,-405.08],[-54.54,12.41,17.14,'oak',10.5961,8.8544,-.4692,12,45,0xb94db052,0x5a60822e,0xb1b0a96f]],
  [null,[-50.23,12.41,15.08,'oak',8.2727,6.3281,1.0483,12,39,0x97676299,0x691c4558,0x52185366]],
  [[-195.13,-405.9],[-45.6,12.41,13.2,'oak',8.6046,6.6583,1.0148,12,32,0xb9597699,0x8d468850,0x6c38a280]],
  [[-188.94,-408.22],[-40.47,12.41,14.18,'oak',8.6294,7.2441,2.4763,12,37,0x85565d70,0xaaa98c3f,0x79687f93]],
  // The smaller flowering trees sit between the disc lights.
  [[-165.75,-421.07],[-13.71,12.51,4.62,'bloom',3.0311,2.6892,-2.5592,19,12,0x9875c970,0x685f8263,0x9547876c]],
  [[-159.22,-424.4],[-3.77,12.76,5.99,'bloom',5.4389,4.1929,2.5461,19,17,0xa8717581,0xa378ab94,0x887ea087]],
  [null,[6.41,12.52,5.19,'bloom',4.2969,3.5552,2.9241,19,13,0x977b4a91,0xae54a077,0x697969b4]],
  [null,[13.14,12.46,6.13,'bloom',4.5516,3.8242,-2.4396,19,16,0x86731188,0x376a685b,0x3f331964]],
  [null,[-29.88,10.65,8.83,'oak',6.1941,5.4154,2.4048,1,18,0x73539b6c,0x697482b6,0xa7419d79]],
  [[-122.13,-447.02],[38.37,4.16,4.84,'oak',4.05,3.51,-.4692,1,14,0xb84b8080,0x80808080,0x80808080]],
  [[-167.98,-443.9],[-5.7,-8.01,10.46,'oak',7.1996,6.8238,1.3534,1,36,0x98675a71,0xa37ed2a4,0x84766c7c]],
  // The two planted strips outside Winifred Smith Hall.
  [null,[-45.7,22.53,4.72,'bloom',3.5065,3.3751,2.1971,19,12,0xb9916a7a,0x95ae9ea9,0x75727d78]],
  [[-186.8,-398.31],[-41.2,23.79,6.34,'bloom',4.3281,3.8028,1.9533,19,19,0xa9565b64,0x84558fc0,0x5a777065]],
  [[-181.46,-400.69],[-35.38,22.98,6.45,'bloom',6.003,4.7232,3.0135,19,19,0xa96e7588,0x81887980,0xa6617a94]],
  [[-176.78,-403.09],[-29.52,22.62,5.24,'bloom',4.5245,4.2316,2.2083,19,15,0xbb678273,0x8584838d,0x957f9184]],
  [[-168.2,-408.6],[-20.22,21.88,5.86,'bloom',4.9301,4.5116,2.567,19,18,0xba728f76,0x7083929b,0x9aac8f81]],
  [null,[-15.01,21.83,4.67,'bloom',3.7974,3.4977,2.5231,19,12,0xb9875c7b,0x89838e98,0x8a77867f]],
  [[-159.86,-413.34],[-9.74,22.57,5.14,'bloom',4.0281,3.7762,.806,19,14,0xa975a367,0x786f678a,0x6b576145]],
  [[-145.47,-420.29],[4.95,21.97,6.63,'bloom',4.9942,4.4079,1.3439,19,18,0xba7c4e6a,0x83939d80,0x7c737b53]],
  [[-140.57,-422.61],[9.63,22.76,5.3,'bloom',4.5872,4.0842,2.7277,19,14,0xaa8c7f84,0xa598747c,0x9c899d9d]],
]

// Roof edges of the contemporary arts block and the studio cluster
// give a second height return above the arcades, with no vegetation
// between the two surfaces in either orthophoto.
const studioRemoved:XY[]=[
  // Two vertical clusters coincide with the full height of the south
  // arcade wall. The service lane is clear on both aerials.
  [-186,-506],[-174,-512],[-161,-519],
  [-146,-462],[-152,-472],[-152,-457],[-168,-490],[-196,-487],
  [-158,-491],[-146.84,-474.7],[-250,-460],[-245,-448],[-224,-481],
  [-219,-473],[-215,-465],[-212,-460],[-191.53,-440.83],
]
const studio:CrownFit[]=[
  // The two distinct peaks over the planted square are 15 m high.
  [[-170.34,-454.62],[5.139,16.077,14.89,'oak',12.8435,10.5772,-2.45,10,54,0x876f3a78,0xab3bbaa1,0x62686e8b]],
  [null,[9.37,13.75,15.8,'oak',12.2262,10.4146,-2.6248,10,61,0x876ad474,0x61585a98,0x9f44a183]],
  // Keep the row clear of the workshop roof on the north side.
  [[-185.33,-490.07],[8.91,-22.31,12.08,'oak',9.2749,8.5433,.8394,1,31,0x985e9193,0x1e18183d,0x27183e35]],
  [[-183.96,-482.95],[6.91,-15.46,11.66,'oak',6.5013,6.019,2.6729,1,29,0x846664b6,0x1818181f,0x18254075]],
  [[-175.72,-487.05],[16.14,-15.32,6.38,'oak',5.6302,5.3155,.8302,1,19,0x746f7330,0x205e3245,0x56265146]],
  [[-179.71,-485.44],[11.83,-15.73,11.91,'oak',7.8371,7.1223,1.1447,1,27,0x9653618e,0x84576350,0x6f388773]],
  [null,[7.25,-29.25,8.69,'oak',6.4777,5.1275,1.684,1,22,0xa851786f,0x596f545c,0x592b3b7e]],
  // The entrance photograph shows only a young tree beside the hydrant.
  [[-179.68,-440.17],[-8.714,25.562,4.76,'oak',3.064,2.9662,1.4546,1,10,0x876b547a,0xa8a5968b,0x615d737e]],
  [[-186.82,-437.08],[-16.431,21.326,4.21,'oak',3.0092,2.7429,2.8797,1,10,0xaa56ad9b,0x524d455a,0x4d417586]],
]

const theatreRemoved:XY[]=[
  [-237.17,-414.83],[-211,-376],
]
const theatre:CrownFit[]=[
  // Undercroft bed beside the service steps and the north terrace.
  [[-244.54,-408.6],[-17.84,-17.24,13.1,'oak',8.0202,5.6803,2.6863,12,37,0x996c2990,0x6236c56f,0x5d4e51ac]],
  [[-222.69,-422.8],[11.65,-16.15,6.96,'bloom',7.9232,6.7988,2.7079,19,14,0x886fa17e,0x7d6a7483,0xb9beb497]],
  // The three crowns in the east passage follow the line of planting pits.
  [[-211.88,-428.06],[22.1548,-18.3025,7.49,'bloom',7.2372,5.2686,2.4763,19,13,0xca5e6e7a,0x8eac9699,0x77758e7e]],
  [[-214.24,-432.96],[22.2644,-23.7401,6.38,'bloom',5.397,4.4343,3.019,19,12,0x88716d8c,0x74af8284,0x8c8b807e]],
  [[-216.92,-438.3],[22.2874,-29.7148,7.09,'bloom',8.3295,5.9881,2.3699,19,13,0x88595e5f,0x889eca6e,0x7d659378]],
  [[-232.45,-421.08],[.45,-21.19,6.55,'oak',5.1547,4.2836,.8523,1,17,0x96871875,0x42183618,0x3523184f]],
]

const stageBeds:CrownFit[]=[
  // The peak over the steps belongs to the Studio Four eave.
  [[-253.8,-479.64],[-33.55,6.36,4.96,'oak',4.211,3.671,1.2694,24,9,0x888bb352,0x644d6a82,0x5a584e6d]],
  [[-250.64,-470.66],[-28.96,3.35,8.56,'oak',6.686,5.685,2.6977,24,15,0xa86b8370,0x66373c4f,0x49617642]],
  [[-249.8,-475.7],[-25.05,4.98,5.51,'oak',4.4185,4.1277,2.3348,24,11,0xb97f6e98,0x4a3f666e,0x69896c64]],
  [[-242.38,-485.11],[-33.75,-3.99,6.81,'oak',8.74,6.22,.929,24,16,0x986e7988,0x84807476,0x87787b79]],
  // Young tree from the entrance photograph, not yet resolved by the laser survey.
  [null,[-28.55,-.69,4.8,'oak',3.93,3.09,1.1,24,8,0x884f8080,0x80808080,0x80808080]],
]

const galleryCanopy:CrownFit[]=[
  // The lower gallery planter, between the retaining wall and the pillars.
  [[-256.94,-463.32],[-21.46,17.83,13.26,'oak',12.3818,8.7957,1.4699,12,31,0xa94fd27e,0x78503d7a,0x6169c292]],
]

const productionRemoved:XY[]=[
  [-271,-400],
]
const production:CrownFit[]=[
  // Clear the edge of the loading dock without disturbing the pine on the west bank.
  [[-281.01,-445.19],[-22.68,-11.59,10.18,'oak',6.4255,5.8158,-2.6575,12,27,0xca7e9365,0x659f9a7c,0xb3698372]],
]

const northCanopy:CrownFit[]=[
  // Lower service lane.
  [[-263.41,-512.7],[-50.59,-78.62,12.39,'oak',8.7318,5.6352,3.0386,1,39,0x96535097,0x66bb837b,0xa15e5681]],
  [[-253,-518],[-38.73,-78.52,5.71,'oak',4.8995,2.9985,2.9005,3,19,0x865e1180,0x3518aba6,0x4f23193f]],
  // Three trunks in the long planting strip beside the stalls.
  [[-193.36,-530.54],[20.54,-62.59,8.25,'oak',8.136,7.3976,-.4692,12,15,0x625d9b61,0x6f798f67,0xb5749f76]],
  [[-196.04,-536.37],[20.55,-68.08,8.3,'oak',7.3456,6.2774,3.0773,12,15,0x755c7fb1,0x939a504f,0x906e83a5]],
  [[-198.32,-540.98],[20.57,-73.19,8.5,'oak',6.1756,4.778,2.7221,12,26,0x885e7b92,0x92808187,0x886caa6e]],
  // The shared planting bed at the end of the charcoal stripes.
  [[-254.64,-491.45],[-52.34,-55.18,5.5,'oak',6.9389,5.6395,1.7553,0,13,0xa760198a,0x96319792,0x4f307d8d]],
]

export function artsTrees(trees:Tree[]){
  registerTrees(trees,beallGrid,fits)
  registerTrees(trees,productionStudioGrid,production,productionRemoved)
  registerTrees(trees,artStudioGrid,studio,studioRemoved)
  registerTrees(trees,artStudioGrid,northCanopy)
  registerTrees(trees,trevorTheatreGrid,theatre,theatreRemoved)
  registerTrees(trees,contemporaryGrid,stageBeds)
  registerTrees(trees,contemporaryGrid,galleryCanopy)
  for(const tree of trees){
    // The pine east of the centreline tops out at -2.59 m. The higher
    // cluster on its west side is the truss of the crossing.
    if(tree[0]===-166.42&&tree[1]===-337.56)
      tree.splice(2,10,4.83,'pine',2.82,2.73,-.4692,9,14,0x84828080,0x80808080,0x80808080)
  }
}
