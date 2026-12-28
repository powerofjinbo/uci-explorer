import type {Section} from './construction'
import {ALUMINUM,SANDED,shade} from './mesh'
import {channelLetters} from './studentLetters'
import {productionStudioCanopy,productionStudioColumn,productionStudioFascia,productionStudioRed} from './productionStudioPlan'
import {studioFrames} from './productionStudioShell'

// Lines on the street wall, measured from its west corner. At the measured
// height of 0.30 m the shared capitals set both lines to their measured
// lengths within 5 cm, without stretching.
export const productionStudioTitle=[
  {text:'LEO FREEDMAN FOUNDATION',a:.4,b:6.82,y:2.01,h:.31},
  {text:'PRODUCTION STUDIO',a:.41,b:5.05,y:1.58,h:.3},
  {text:'723',a:1.68,b:2.07,y:2.82,h:.18},
]
const ink='#4b3a30',edge='#6a584a'
export function studioTitle(s:Section){
  const f=studioFrames(s)
  for(const {text,a,b,y,h} of productionStudioTitle)channelLetters(f.street.turn((a+b)/2),text,b-a,y,h,.012,ink,edge,ink,.026)
  // The older number stands on the concrete fascia near the same corner.
  channelLetters(f.south.turn(-17.87),'723',.34,5.85,.19,productionStudioFascia.out+.006,ink,edge,ink,.02)
}

// Four printed banners in slim frames. The artwork is reduced to blocks of
// its main colours as [left, right, bottom, top] fractions of the sheet.
type Patch=[number,number,number,number,string]
export const productionStudioBanners={first:10.475,pitch:2.29,w:1.5,y:-.63,h:3}
const prints:[string,Patch[]][]=[
  ['#c9d2dc',[[.24,.42,.03,.97,'#1d2436'],[.6,.94,.55,.84,'#2f5fae'],[.04,.96,.22,.5,'#4c4a4c'],[.24,.42,.03,.97,'#1d2436'],
    [.68,.78,.07,.57,'#d9783a'],[.1,.9,.03,.06,'#b9503f']]],
  ['#17203a',[[.18,.4,.3,.72,'#8d4f78'],[.42,.72,.42,.72,'#b4677f'],[.46,.68,.1,.42,'#a9a3c4'],[.08,.2,.05,.4,'#6c2f58'],[.08,.92,.9,.93,'#c9ccd6']]],
  ['#25202f',[[.06,.94,.88,.96,'#6d2a3c'],[.06,.5,.36,.62,'#c98e86'],[.52,.94,.42,.78,'#d3a29a'],[.1,.9,.2,.36,'#a2433f'],[.12,.88,.04,.07,'#c8a59a']]],
  ['#141a2a',[[.36,.66,.7,.82,'#8f6f50'],[.24,.78,.28,.66,'#262a35'],[.5,.6,.24,.6,'#7c2c30'],[.1,.26,.3,.38,'#b58e74'],[.78,.92,.06,.5,'#6a5330']]],
]
function banners(s:Section,detail:boolean){
  const t=studioFrames(s).street,{first,pitch,w,y,h}=productionStudioBanners
  for(const [i,[ground,patches]] of prints.entries()){
    const x=first+pitch*i,a=x-w/2,b=x+w/2,v=.055
    t.box(x,(y+h)/2,.028,w,h-y,.05,'#b9c6dc',ALUMINUM)
    t.face(a+.045,b-.045,y+.045,h-.045,v,ground,SANDED)
    if(!detail)continue
    const l=w-.09,k=h-y-.09
    for(const [j,[p,q,r,m,c]] of patches.entries())
      t.face(a+.045+p*l,a+.045+q*l,y+.045+r*k,y+.045+m*k,v+.002+.0012*j,c,SANDED)
    for(const u of [a+.12,b-.12])for(const z of [y-.03,h+.03])t.box(u,z,.022,.07,.06,.044,'#8d939b',ALUMINUM)
  }
}

// Red steel canopy in front of the building. The section takes any run of
// the same line, so the length over the lane can be added next to it.
export function productionStudioCanopyRun(s:Section,a:number,b:number,detail:boolean){
  const {back,crest,lip,low,top}=productionStudioCanopy,red='#a93340',p=s.at
  const ring:[number,number][]=[[back,low],[back,top],[crest,top],[lip,low+.05],[lip,low]]
  for(let i=0;i<ring.length;i++){
    const [v,y]=ring[i],[z,h]=ring[(i+1)%ring.length]
    s.g.quad(p(a,y,v),p(a,h,z),p(b,h,z),p(b,y,v),i===2?'#c04c54':i===4?shade(red,.7):red,ALUMINUM)
  }
  for(let i=2;i<ring.length;i++){
    const at=(u:number,k:number)=>p(u,ring[k][1],ring[k][0])
    s.g.tri(at(a,0),at(a,i),at(a,i-1),red,ALUMINUM)
    s.g.tri(at(b,0),at(b,i-1),at(b,i),red,ALUMINUM)
  }
  if(!detail)return
  // Splice plates of the outer channel.
  const n=Math.round((b-a)/2.4)
  for(let i=1;i<n;i++){
    const u=a+(b-a)*i/n
    s.g.quad(p(u-.03,top-.02,crest+.028),p(u-.03,low+.06,lip+.008),p(u+.03,low+.06,lip+.008),p(u+.03,top-.02,crest+.028),shade(red,.72),ALUMINUM)
  }
}
export const productionStudioCanopyWords=[{text:'CLAIRE',a:3.18,b:9.65},{text:'TREVOR',a:11.33,b:18.5}]
function canopy(s:Section,detail:boolean){
  const {from,to,low,top,back}=productionStudioCanopy,c=productionStudioColumn,dark='#39454a'
  productionStudioCanopyRun(s,from,to,detail)
  s.box(c.u,(low-4.35)/2,c.v,c.w,low+4.35,c.d,dark,ALUMINUM)
  // Short posts carry it over the roof of the red storey.
  for(const u of [10.4,15.4,20.4])s.box(u,(low+1.15)/2,c.v,.12,low-1.15,.12,dark,ALUMINUM)
  if(!detail)return
  s.box(c.u,-4.12,c.v,.42,.05,.52,'#6b7375',ALUMINUM)
  const v=back+.12
  for(const {text,a,b} of productionStudioCanopyWords){
    s.pipe([a-.1,top+.07,v+.02],[b+.1,top+.07,v+.02],.018,dark,6)
    for(let u=a+.05;u<b;u+=1.06)s.pipe([u,top,v+.02],[u,top+.09,v+.02],.014,dark,5)
    channelLetters(s.turn((a+b)/2,v),text,b-a,top+.09,.54,0,'#3a3035','#b9b4ae','#3a3035',.05,0,false,155)
  }
}

export function studioSigns(s:Section,detail:boolean){
  banners(s,detail)
  canopy(s,detail)
  if(detail)studioTitle(s)
}
export const studioCanopyDepth=productionStudioRed.south-productionStudioCanopy.lip
