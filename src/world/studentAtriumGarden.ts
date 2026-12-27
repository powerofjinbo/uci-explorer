import {random} from './campus'
import {atrium} from './studentMainPlan'
import {studentMainGrid,plan} from './surveySites'
import type {Section} from './construction'
import {shade,type XYZ} from './mesh'
import type {BankPlant} from './flowerBanks'

export function maGarden(list:BankPlant[]){
  const {left,y}=atrium
  const rng=random(497)
  function plant(u:number,v:number,h:number,d:number,w:number,elevated=true){
    const [x,z]=plan(studentMainGrid,u,v)
    list.push({x,z,base:y+h,w,d:w*.833,top:d,relative:true,elevated,
      yaw:rng()*6.28,low:true,light:.714+.342*rng(),flower:0})
  }
  for(let i=0;i<14;i++)
    plant(left+.664,38.082+.194*i,.529,.255+.226*rng(),.385,false)
  for(let i=0;i<9;i++)
    plant(35.831+.159*Math.sin(i*5.73),33.341+i*.054,.34,.467+.45*rng(),.614,false)
  for(let i=0;i<9;i++)
    plant(41.522+.139*rng(),31.394+rng()*1.592,.09+i*.214,.707+.647*rng(),.745,false)
}

// Arching ribbon leaves spill over the edge of the planters. Give
// the white trellis a light, irregular fringe with no ground shadow
// baked into the paving directly beneath the elevated stems.
export function maLeaves(t:Section){
  const rand=random(8721)
  const {left,y}=atrium
  const palette=['#5f7238','#7d8a49','#9fa665','#767338','#8b8e57','#b4b17e']
  function tuft(x:number,z:number,h:number,w:number,len:number,count:number,curtain:boolean){
    for(let j=0;j<count;j++){
      const a=j*2.398+rand()*.34,dx=Math.cos(a),dz=Math.sin(a)
      const reach=w*(.29+rand()*.716)
      const fall=len*(.174+rand()*.812)
      const rise=w*(.163+.817*rand())
      const leaf=shade(palette[Math.floor(rand()*palette.length)],.836+.478*rand())
      const thick=.008+rand()*.012
      const stem=x+.086*rand(),start=z+.167*(rand()-.5)
      function tip(q:number,side:number):XYZ{
        const r=Math.sin(q*1.573)*reach
        const lift=rise*(1-(1-1.78*q)**2)-fall*q**2.08
        const bend=.037*Math.sin(q*4.12)*dx
        const b=thick*side*(1.033-q*q)
        const step=curtain?(.41+.59*dx)*r:dx*r
        return t.at(stem+step+dz*b,y+h+lift+.479*b,start+dz*r+bend-dx*b)
      }
      let a0=tip(0,-1),b0=tip(0,1)
      for(let k=1;k<=4;k++){
        const a1=tip(k/4,-1),b1=tip(k/4,1)
        t.g.quad(a0,b0,b1,a1,leaf)
        t.g.quad(a1,b1,b0,a0,leaf)
        a0=a1;b0=b1
      }
    }
  }
  for(const [x,z,n] of [[left+.695,25.836,9],[left+.326,38.053,14]]){
    for(let i=0;i<n;i++){
      const v=z+i*.199
      tuft(x,v,z<30?1.932:2.107,.265,.287+.623*rand(),18,true)
    }
  }
  for(let i=0;i<3;i++)for(let j=0;j<6;j++){
    tuft(left+.43,38.889+j*.298,2.502+.451*i,.421,.526+.453*rand(),18,true)
  }
  for(let k=0;k<5;k++)tuft(35.832,33.24+k*.132,.677,.487,.331,16,false)
}
