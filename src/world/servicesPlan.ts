import type {XY} from './surveySites'

// Student Services I and II share campus number 105, a short link,
// and two different grades. The upper offices turn 30 degrees at the
// service court. Keep all roof and grade elevations on the campus datum.
export const servicesTurn=.0248,officeTurn=-Math.PI/6
export const westGrade=-.926,upperGrade=.375
export const westX=-44.865,redZ=4.231,redBack=12.066,redEnd=-27.376
export const redTop=11.018,entryHead=2.874
export const titleCorner:XY=[-46.092,10.293],titleEnd:XY=[-51.879,14.375]
export const titleReturn:XY=[-48.817,18.96]
export const titleRoof:XY[]=[titleCorner,titleEnd,titleReturn,[-46.092,18.96]]
export const blockCorner:XY=[-47.583,2.354],blockEnd:XY=[-44.891,6.098]
export const blockBack:XY=[-43.434,-.486]
export const blockRoof:XY[]=[blockBack,blockCorner,blockEnd,[-43.434,6.098]]
export const westReturn=-29.037,westBack=18.96,galleryZ=13.213
export const whiteTop=8.58,titleTop=3.638,blockTop=5.204
export const hallRoof:XY[]=[
  [westX,redZ],[redEnd,redZ],[redEnd,redBack],[westX,redBack],
]
export const westRoof:XY[]=[
  titleCorner,[westX,titleCorner[1]],[westX,redBack],[redEnd,redBack],
  [redEnd,galleryZ],[westReturn,galleryZ],[westReturn,westBack],[titleCorner[0],westBack],
]
const c=Math.cos(officeTurn),s=Math.sin(officeTurn)
export const wing=(x:number,z:number):XY=>[c*x-s*z,s*x+c*z]
export const toWing=(x:number,z:number):XY=>[c*x+s*z,c*z-s*x]
export const officeL=-37.831,officeR=-9.123,officeNorth=-21.382,officeSouth=-9.472
export const wingA=wing(officeL,officeNorth),wingB=wing(officeR,officeNorth)
export const wingC=wing(officeR,officeSouth),wingD=wing(-17.134,officeSouth)
export const courtZ=2.316,linkZ=9.369,linkX=-20.682,stepZ=3.884
export const parkX=6.418,parkZ=29.741,cornerX=4.874,cornerZ=28.211
export const officeRim=8.506,eastRim=8.337
export const northRoof:XY[]=[
  wingA,wingB,wingC,wingD,[wingD[0],stepZ],[linkX,stepZ],[linkX,linkZ],
  [redEnd,linkZ],[redEnd,redZ],[wingA[0],redZ],
]
export const courtRoof:XY[]=[wingD,wingC,[wingC[0],courtZ],[wingD[0],courtZ]]
export const eastRoof:XY[]=[
  [wingD[0],courtZ],[cornerX,courtZ],[cornerX,stepZ],[parkX,stepZ],
  [parkX,cornerZ],[cornerX,cornerZ],[cornerX,parkZ],[wingD[0],parkZ],
  [wingD[0],cornerZ],[linkX,cornerZ],[linkX,stepZ],[wingD[0],stepZ],
]
export const linkRoof:XY[]=[[redEnd,linkZ],[linkX,linkZ],[linkX,galleryZ],[redEnd,galleryZ]]
export const servicesOutline:XY[]=[
  blockBack,wingA,wingB,wingC,[wingC[0],courtZ],...eastRoof.slice(1,10),
  [linkX,galleryZ],[westReturn,galleryZ],[westReturn,westBack],titleReturn,
  titleEnd,titleCorner,[westX,titleCorner[1]],[westX,blockEnd[1]],blockEnd,blockCorner,
]
export const servicesWalls:XY[][]=[northRoof,hallRoof,westRoof,titleRoof,blockRoof,
  linkRoof,courtRoof,eastRoof]
