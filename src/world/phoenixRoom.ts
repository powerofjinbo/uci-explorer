import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,LIGHT,LOUVER,POLISHED,SANDED,WOOD} from './mesh'
import {corner,floor,frame,lowGlass,paint,rear,reveal,shed,silver,steel,threshold,west} from './phoenixPlan'

const wood='#90664b',fabric='#534039',seat='#363738',cream='#e9d9ba'
function pendant(s:Section,x:number,z:number,h:number,top:number){
  s.pipe([x,h+.109,z],[x,top,z],.015,frame,4)
  s.post(x,h+.057,z,.268,.148,'#78675a',10,.063,ALUMINUM)
  s.post(x,h+.2,z,.056,.092,frame,5,.037,ALUMINUM)
  // Rolled shade, luminous glass bowl and fine radial wire cage.
  const gold='#ffdaa1'
  for(let i=0;i<10;i++){
    const rim=(j:number,y:number,r=.261)=>s.at(x+r*Math.cos(j*Math.PI/5),h+y,z+r*Math.sin(j*Math.PI/5))
    const a=rim(i,0),b=rim(i+1,0)
    s.g.quad(a,rim(i,.062),rim(i+1,.062),b,gold,LIGHT)
    const tip=s.at(x,h-.068,z)
    s.g.tri(tip,a,b,gold,LIGHT)
    if(i%2===0)s.g.rod(tip,a,.006,frame,3)
  }
}

function tables(s:Section,x:number,z:number){
  const t=s.turn(x,z)
  t.box(0,floor+.738,0,.884,.047,.769,'#c6baa4',POLISHED)
  t.post(0,floor,0,.045,.719,frame,6)
  for(const sign of [-1,1]){
    const chair=t.turn(.604*sign,0,-sign*Math.PI/2)
    chair.box(0,floor+.446,0,.459,.043,.395,seat)
    chair.box(0,floor+.722,.214,.436,.205,.043,seat)
    for(const side of [-.203,.203]){
      chair.pipe([side,floor,-.151],[side,floor+.44,-.189],.016,silver,4)
      chair.pipe([side,floor,.154],[side,floor+.818,.232],.016,silver,4)
    }
  }
}

// The current campus dining directory identifies the four tenants.
// Counter positions, table counts and the changing menu graphics are
// representative of the interior seen through the two curtain walls.
function vendor(s:Section,t:Inscriptions|undefined,title:string,x:number,color:string){
  const a=s.turn(x)
  a.block(-1.801,1.801,floor,threshold,-2.826,-2.621,color,SANDED)
  a.block(-1.813,1.813,floor+2.719,threshold,-1.067,-.329,color,SANDED)
  a.block(-1.794,1.794,floor,floor+.959,-.695,.045,wood,WOOD)
  a.block(-1.818,1.818,floor+.959,floor+1.043,-.714,.091,'#e2d5bf',POLISHED)
  a.box(0,floor+2.736,-.638,3.162,.061,.129,'#f9e4c2',LIGHT)
  t?.put(a.at(0,floor+3.059,-.314),a.grid.angle,title,2.787,.307,paint)
  for(const u of [-1.031,0,1.031]){
    a.box(u,floor+2.011,-2.49,1.006,.699,.085,frame)
    a.face(u-.472,u+.472,floor+1.707,floor+2.312,-2.441,cream,LIGHT)
    for(let i=0;i<4;i++){
      const y=floor+1.806+i*.109
      a.face(u-.388,u+.298-i*.061,y,y+.028,-2.43,fabric)
    }
  }
  a.box(-.964,floor+1.147,-.213,.254,.211,.172,reveal)
  a.box(-.964,floor+1.343,-.163,.474,.258,.058,seat,ALUMINUM)
  a.box(.863,floor+1.398,-.205,.946,.731,.486,silver,ALUMINUM)
  a.face(.464,1.262,floor+1.167,floor+1.683,.047,fabric)
  for(let i=0;i<4;i++)a.box(.582+i*.184,floor+1.319,.055,.138,.181,.036,'#c58c5b')
}

export function phoenixRoom(s:Section,text?:Inscriptions){
  s.block(west,-4.94,3.881,floor,rear,corner,'#b7ac96',WOOD)
  s.block(-4.94,6.316,3.914,floor,rear,3.001,'#b5a993',WOOD)
  s.block(lowGlass,6.316,3.184,floor,3.001,12.066,'#b6a994',WOOD)
  const a=lowGlass,b=5.788
  s.g.quad(s.at(a,floor,12.066),s.at(a,floor,14.297),s.at(b,floor,12.089),s.at(b,floor,12.066),'#b6a994',WOOD)
  s.block(-6.493,-4.871,4.053,floor,corner,3.001,fabric)
  s.block(-5.226,-4.948,floor,threshold,-9.742,-4.153,'#8c5740',SANDED)
  s.block(-5.227,-4.947,threshold,9.784,rear,2.351,'#9d6643',SANDED)

  const counters=s.turn(2.613,-4.687,Math.PI/2)
  for(const [i,[title,color]] of [
    ['TORTILLA FRESCA','#b84e36'],['B + F','#95372c'],
    ['CHOP N TOP','#91aa4d'],['EINSTEIN BROS. BAGELS','#74503b'],
  ].entries())vendor(counters,text,title,1.797+3.597*i,color)
  s.block(5.272,5.612,floor,threshold,9.684,12.327,wood,WOOD)
  for(const x of [-13.475,-10.814,-8.153]){
    for(const z of [-7.842,-5.609,-.012])tables(s,x,z)
    for(const z of [-7.523,-4.89,-2.257,.376])pendant(s,x,z,9.064+.096*z,shed(z)-.138)
  }
  for(const z of [7.684,9.793,11.691])tables(s,-2.618,z)
  for(const z of [-2.274,.822,3.918,7.014,10.11])pendant(s,.331,z,7.759,threshold)
  s.block(-12.551,-11.865,10.169,10.589,-9.559,1.693,'#d2cbbc',SANDED)
  for(const z of [-7.523,-4.89,-2.257,.376]){
    for(const sign of [-1,1])s.box(-12.208,10.375,z+sign*.312,.701,.451,.056,'#c5c1b5',ALUMINUM)
    s.box(-12.211,10.171,z,.445,.044,.531,'#918e83',LOUVER)
    for(const x of [-12.534,-11.877])s.pipe([x,10.232,z],[x,shed(z)-.15,z],.015,silver,4)
  }
  // Ceiling battens cross the exposed structural joists over the seats.
  for(const x of [-14.821,-13.498,-12.176,-9.458,-8.125,-6.802]){
    const e=s.turn(x,0,Math.PI/2)
    e.pipe([rear,shed(rear)-.208,0],[corner,shed(corner)-.208,0],.073,'#d5cebb',4)
  }
  s.box(-12.201,10.13,-8.957,5.149,.341,.706,steel,ALUMINUM)
  s.box(-5.356,6.996,-6.311,.181,1.022,1.828,reveal,ALUMINUM)
  s.box(-5.459,6.996,-6.311,.027,.915,1.709,'#3f5b64',POLISHED)
  s.post(.567,floor,9.837,.337,threshold-floor,'#bead92',12,.337,SANDED)
}
