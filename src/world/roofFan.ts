import type {Section} from './construction'
import {ALUMINUM,PERFORATED_STEEL} from './mesh'

const ink='#252a36',graphite='#3c414a',metal='#9d988f'

export function fan(t:Section,x:number,z:number,y:number,r:number,detail:boolean){
  t.post(x,y-.033,z,r+.05,.073,metal,16,r+.037,ALUMINUM)
  t.post(x,y+.041,z,r,.012,ink,16,r,PERFORATED_STEEL)
  if(!detail)return
  for(let j=0;j<5;j++){
    const a=j*Math.PI*.4
    t.pipe([x,y+.064,z],[x+r*Math.cos(a),y+.064,z+r*Math.sin(a)],.009,metal)
  }
  t.post(x,y+.049,z,r*.198,.045,graphite,8,r*.156)
}
