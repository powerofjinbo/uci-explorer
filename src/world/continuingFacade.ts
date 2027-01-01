import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,LIGHT,LOUVER,SANDED} from './mesh'
import {bay,cast,curtain,frame,guard,shadow,side,steel,white} from './continuingGlass'
import {columns,east,fifth,fourth,low,north,rows,south,southGate,terrace,third,west} from './continuingPlan'

// One girder and one column on every grid line. The dark elevator
// core occupies the solid middle of the otherwise glazed east facade.
function rowsAbove(t:Section,g:Section|undefined,centres:number[],aspect:'north'|'east'|'south'){
  const a=centres[0]-.381,b=centres.at(-1)!+.381
  const bands=[third,fourth,fifth,31.71]
  for(let k=0;k<3;k++){
    const y=bands[k],h=bands[k+1]
    t.face(a,b,y-.744,y,0,k===2&&aspect==='south'?'#947965':cast,SANDED)
    for(let j=0;j<centres.length;j++){
      const x=centres[j],l=x+.381,r=centres[j+1]-.381
      t.face(x-.381,l,y,h-.744,0,k===2&&aspect==='south'?steel:cast,SANDED)
      if(j===centres.length-1)continue
      if(aspect==='south'&&k===0&&j===3){
        guard(t,l,r,-.077,y,!!g)
      }else if(aspect==='east'&&(j===5||j===6)){
        t.face(l,Math.min(r,22.977),y,h-.744,0,cast,SANDED)
        if(j===6)bay(t,g,22.977,r,y,h,false,2)
      }else bay(t,g,l,r,y,h,aspect==='south'&&k<2,5,!!g&&aspect!=='south'&&(k+j)%3===0)
    }
  }
}
function eastWall(s:Section,f:Section|undefined){
  const t=s.turn(0,east,Math.PI),g=f?.turn(0,east,Math.PI)
  const centres=columns.map(x=>-x).reverse()
  rowsAbove(t,g,centres,'east')
  t.face(-south,22.977,8.321,terrace,-.181,shadow,SANDED)
  for(let j=0;j<centres.length-1;j++){
    const u=centres[j],a=u+.381,b=Math.min(22.977,centres[j+1]-.381)
    if(a>22.977)break
    // Carry each column back through the recessed panels. A flat
    // front leaves a visible slit when looking along the switchback.
    t.block(u-.381,a,8.278,third-.744,-.191,0,cast,SANDED)
    if(j>=5){
      t.face(a,b,terrace,third-.744,0,cast,SANDED)
      continue
    }
    t.face(a,b,terrace,16.59,-.181,cast,SANDED)
    curtain(t,g,a,b,16.59,17.911,5,{inset:.314,depth:1.653})
    t.face(a,b,17.911,third-.744,-.181,cast,SANDED)
  }
  s.turn(-22.977,0,side).face(east,-13.084,8.296,third-.744,0,cast,SANDED)
}

function southWall(s:Section,f:Section|undefined,text?:Inscriptions){
  const t=s.turn(south,0,-side),g=f?.turn(south,0,-side)
  const c=rows.map(x=>-x).reverse()
  rowsAbove(t,g,c,'south')
  for(let j=0;j<c.length;j++){
    const x=c[j],a=x+.381
    t.block(x-.381,a,12.795,third-.744,-.138,0,cast,SANDED)
    if(j===c.length-1)continue
    const b=c[j+1]-.381
    const l=j===3?-southGate:a
    t.face(l,b,12.76,third-.744,-.114,'#b3997c',SANDED)
    if(g){
      t.face(l,b,16.381,16.398,-.097,shadow)
      t.box((b+l)/2,18.425,-.067,.56,.056,.153,white,LIGHT)
    }
  }
  // The address panel stands proud of the stair pier and spans two
  // levels. The 2026 Corporate Education cover gives the reading order.
  t.block(5.407,7.244,14.705,fourth-.756,-.104,.052,'#7a8588',ALUMINUM)
  text?.put(t.at(6.326,18.652,.079),t.grid.angle,'CONTINUING EDUCATION',6.47,.574,'#eae4d5',0,side)
  t.block(4.568,5.447,third,fourth-.752,-.238,0,cast,SANDED)
  if(g){
    t.box(1.338,18.579,-.774,.357,.028,.357,white,LIGHT)
    for(const x of [2.38,3.244,4.104])t.box(x,18.874,-.257,.044,.29,.084,steel)
  }
}

function northWall(s:Section,f:Section|undefined,text?:Inscriptions){
  const t=s.turn(north,0,side),g=f?.turn(north,0,side)
  rowsAbove(t,g,rows.slice(0,5),'north')
  t.box(11.025,fifth-.671,.064,6.698,.055,.187,frame,ALUMINUM)
  text?.put(t.at(11.025,fifth-.383,.091),t.grid.angle,'CONTINUING EDUCATION',6.623,.57,'#35383a')
  text?.put(s.at(-33.641,fifth-.364,17.848),s.grid.angle,'510',.457,.227,'#262d2f')
}

export function outside(s:Section,f:Section|undefined,text?:Inscriptions){
  eastWall(s,f)
  northWall(s,f,text)
  southWall(s,f,text)
  const t=s.turn(0,west),g=f?.turn(0,west)
  // One vertical slit per landing on the outer stair core.
  t.face(16.559,south,low,terrace,0,shadow,SANDED)
  for(const [lo,hi] of [[terrace,third],[third,fourth],[fourth,fifth],[fifth,30.966]]){
    const a=19.059,b=19.767
    t.face(16.559,a,lo,hi,0,cast,SANDED)
    t.face(b,south,lo,hi,0,cast,SANDED)
    t.face(a,b,lo,lo+.258,0,cast,SANDED)
    t.face(a,b,hi-.547,hi,0,cast,SANDED)
    curtain(t,g,a,b,lo+.258,hi-.547,1,{depth:1.11,inset:.113})
    t.face(16.559,south,lo,lo+.031,.004,shadow)
  }
  t.face(12.16,16.559,fourth,30.966,0,'#786e63',LOUVER,1,88)
}
