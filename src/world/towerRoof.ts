import { Section } from './construction'
import { LOUVER, MEMBRANE } from './mesh'
import { duct, exhaust, roofUnit } from './roofWorks'

// A hipped concrete roof is bisected by a deep service well. The four arms
// have independent flat decks almost 3.4 metres below its eaves.
export function towerRoof(s:Section,detailed:boolean){
  const {g,box}=s
  const chalk='#d4cbb8',membrane='#c5b8a3',edge='#ded9c8',rail='#a2a19b'
  const deck=41.234
  box(0,42.597,0,22.438,3.864,22.438,'#a9a698',LOUVER)
  box(0,44.462,0,22.577,.256,22.589,edge)
  for(const sign of [-1,1]){
    const a=s.turn(0,0,sign<0?Math.PI:0)
    const q=a.at
    // Four planes meet at about 46.23 m if extrapolated to the centre.
    // The centre strip is excised over the equipment gallery.
    const h0=45.944,h1=44.592,a0=1.934,a1=11.124
    g.quad(q(-a0,h0,a0),q(-a1,h1,a1),q(a1,h1,a1),q(a0,h0,a0),membrane,MEMBRANE)
    for(const k of [-1,1]){
      const e=q(a1*k,h1,a1),r=q(a0*k,h0,a0),b=q(a1*k,h1,a0)
      if(k===1)g.tri(e,b,r,membrane,MEMBRANE)
      else g.tri(e,r,b,membrane,MEMBRANE)
      // Main roof beams are upstands. Their shadows reveal the fall
      // between the ridge and the top of the outer louvre screens.
      a.box(k*1.908,45.599,6.474,.238,2.113,9.271,'#b8b29f')
      a.box(k*1.908,46.662,6.474,.281,.115,9.32,edge)
      a.pipe([k*1.954,h0+.022,a0],[k*a1,h1+.041,a1],.048,'#b8b2a1',6)
    }
    a.box(0,45.551,1.923,22.345,2.238,.161,'#b5b1a6')
    a.box(0,46.705,1.924,22.422,.116,.244,edge)
    if(!detailed)continue
    for(const k of [-1,1]){
      const u=k*2.226
      a.pipe([u,46.142,2.216],[k*2.054,44.825,11.156],.071,rail)
      a.pipe([k*1.996,46.129,2.206],[k*1.717,44.826,11.176],.073,'#868a85')
      a.pipe([k*4.013,46.145,2.331],[k*10.776,44.808,11.04],.129,k===sign?'#9d7762':rail,8)
      a.pipe([k*3.545,46.212,2.361],[k*10.117,44.845,11.037],.059,rail)
    }
    if(sign<0){
      for(const k of [-1,1]){
        a.pipe([k*.518,46.059,2.122],[k*.518,44.667,11.031],.055,rail)
        a.pipe([k*.518,46.812,2.122],[k*.518,45.456,11.031],.029,rail)
        for(let j=0;j<5;j++)a.box(k*.519,46.363-.326*j,2.206+j*2.14,.039,.854,.047,rail)
      }
      for(let j=0;j<14;j++)a.box(0,46.014-.0981*j,2.657+j*.626,1.146,.075,.271,'#cac8bc')
    }
  }
  box(0,45.037,0,22.487,1.024,3.744,'#9b978a')
  for(const sign of [-1,1]){
    box(sign*10.99,46.106,0,.233,1.208,4.018,edge)
    box(sign*8.87,46.059,0,.119,1.182,4.13,rail)
    box(sign*4.332,46.163,0,4.639,1.223,1.358,'#8b8880',LOUVER)
  }
  for(let k=0;k<4;k++){
    const f=s.turn(0,0,k*Math.PI*.5)
    const span=k%2?22.991:20.523
    for(const side of [-1,1]){
      const u=6.538*side
      f.box(u,41.132,(span+11.137)/2,9.41,.204,span-11.137,chalk)
      f.box(u,41.778,span-.433,9.417,1.112,.245,edge)
      if(!detailed)continue
      const rear=k%2?13.21:11.25
      for(const x of [side*1.932,side*11.129]) {
        const near=side*x<2?span-1.991:rear
        f.box(x,41.741,(near+span-.47)/2,.193,1.049,span-.47-near,edge)
        f.box(x,42.309,(near+span-.47)/2,.252,.113,span-.47-near+.156,'#e3e1d9')
      }
      f.box(u,42.396,span-.432,9.49,.125,.317,edge)
    }
    if(k%2){
      f.box(0,41.142,17.437,3.732,.182,11.96,chalk)
      f.box(0,43.94,22.41,3.728,.088,2.617,'#bdc0b7')
      const mirror=k===1?1:-1
      const off=-.734*mirror
      f.box(off,42.823,17.476,7.526,3.143,3.883,'#aeaca5',LOUVER)
      f.box(off,44.378,17.476,7.587,.111,3.936,'#e1e1d9')
      if(!detailed)continue
      for(const u of [-3.9,-1.99,.02,2.02,3.85]){
        f.box(u*.94+off,44.467,17.476,.069,.076,3.932,rail)
        f.box(u*.94+off,42.81,19.457,.104,3.161,.133,rail)
      }
      duct(f,-7.892,21.089,7.463,21.089,41.341,.591,.704)
      for(const sign of [-1,1]){
        const x=sign*7.998
        duct(f,x,21.04,x,17.736,41.417,.734,.964)
        duct(f,x,17.736,x*.644,17.736,41.494,.699,.771)
        roofUnit(f,x,16.282,deck,1.556,1.689,1.164,1)
        for(const u of [4.2,6.044,8.676,10.107]){
          const length=sign===mirror?1.943:1.354
          f.post(sign*u,42.364,span-.549,.052,length,rail,6)
          f.pipe([sign*u,42.4,span-.549],[sign*u,42.787,span-1.33],.052,rail)
        }
        f.box(sign*7.03,43.117,span-.573,6.917,.063,.064,rail)
        if(sign===mirror){
          for(const u of [4.91,5.78,6.66]){
            exhaust(f,u*sign,18.858,deck,.272,1.706)
            f.pipe([sign*u,42.173,18.96],[sign*u,42.173,20.277],.184,'#9d9f9a')
          }
        }
      }
    }else{
      f.box(0,41.136,14.921,3.771,.201,7.425,chalk)
      f.box(0,41.77,18.512,3.94,1.085,.174,edge)
      if(detailed){
        f.box(0,42.335,18.506,4.04,.114,.223,edge)
        for(const side of [-1,1]){
          const end=side*10.749
          for(let j=0;j<3;j++){
            f.box(end,42.55,16.83+j*1.069,.091,1.496,.109,rail)
            f.box(end+side*.649,43.178,16.83+j*1.069,1.364,.089,.102,rail)
          }
        }
      }
    }
  }
  if(!detailed)return
  roofUnit(s,1.177,14.705,deck,6.686,2.846,3.069,0,'#d9d8c9')
  for(let j=0;j<=10;j++)box(-1.869+.604*j,44.417,14.705,.064,.086,2.881,'#b5b5ae')
  roofUnit(s,-4.386,14.712,deck,1.834,2.105,1.934,1)
  duct(s,-4.421,14.805,-1.961,14.772,41.643,.885,1.328)
  exhaust(s,6.73,8.684,44.869,.58,1.676)
  exhaust(s,-7.712,-13.345,deck,.693,1.414)
  for(let i=0;i<2;i++){
    const k=i===0?1:-1
    roofUnit(s,k*4.627,0,45.547,3.686,2.004,1.089,2)
    exhaust(s,k*.876,k*.516,45.577,.415,2.714)
    box(.086,46.211,k*1.538,16.487,.177,.28,'#9f8c75')
    duct(s,k*6.147,.103,k*8.608,.122,45.88,.746,.63)
    for(let j=0;j<4;j++)s.post(k*(6.011+j*.649),45.581,.909,.151,1.111,'#c6c7bd',7)
  }
  box(0,47.047,0,.21,.181,4.217,rail)
  for(const x of [-1.3,1.16])s.post(x,46.147,1.451,.067,2.262,rail)
}
