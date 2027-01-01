import type {Section} from './construction'
import {ALUMINUM,LOUVER,PERFORATED_STEEL,SANDED} from './mesh'
import {asphaltY} from './vehicleSite'

const steel='#8b8b81',sage='#527972',dark='#47615d',apron='#c4baad'
// The smaller enclosure east of the lab has bare ground returns inside
// its walls, and a single row of green equipment visible from above.
function yard(s:Section){
  const a=42.836,b=50.277,z=4.858,end=9.65,h=3.886
  for(const x of [a,b]){
    s.box(x,(1.326+h)*.5,(z+end)/2,.153,h-1.326,end-z,apron,SANDED)
    s.box(x,h,(z+end)/2,.202,.067,end-z+.061,'#e4d9ca')
  }
  s.block(a,b,1.318,h,end-.072,end+.067,apron,SANDED)
  s.block(a-.098,b+.098,h-.033,h+.024,end-.102,end+.103,'#e4d9ca')
  for(const x of [a+.023,(a+b)*.5,b-.023])s.box(x,2.7,z,.097,2.389,.087,steel)
  for(const y of [1.679,3.741])s.box((a+b)/2,y,z,b-a,.089,.088,steel)
  s.face(b,a,1.657,3.724,z-.021,'#797969',PERFORATED_STEEL)
  s.face(a,b,1.657,3.724,z+.021,'#797969',PERFORATED_STEEL)
  s.block(43.895,48.713,1.502,1.683,6.013,8.286,'#aa9f8c',SANDED)
  for(const [l,r,t] of [[44.14,45.79,3.993],[45.82,47.42,4.114],[47.45,48.413,4.098]]){
    s.block(l,r,1.673,t,6.27,8.041,sage)
    s.block(l-.028,r+.028,t-.021,t+.047,6.227,8.078,'#699087',ALUMINUM)
    s.face(r-.12,l+.119,1.989,2.951,6.256,dark,LOUVER)
    s.box((l+r)*.5,t-.041,6.118,r-l-.103,.333,.28,'#6b9489',ALUMINUM)
    for(const k of [-1,1]){
      const x=(l+r)*.5+k*.192
      s.post(x,t+.05,7.08,.063,.19,'#b0b6ab',6)
      s.pipe([x,t+.216,7.08],[x,t+.216,7.439],.052,steel)
      s.post(x,t,7.438,.047,.237,steel,6)
    }
  }
}

// Rectangular white store beside the service road in both aerials.
// Its top is 2.55 m above the asphalt. No vehicle or team livery.
function store(s:Section){
  const x=41.731,r=48.226,n=1.991,f=4.438,h=3.96,b=1.536
  const body='#dfdfda',rim='#babcb5'
  s.block(x,r,b,h,n,f,body)
  for(const u of [x+.054,r-.054]){
    s.block(u-.054,u+.054,asphaltY(u,n)-.041,h+.028,n-.028,f+.028,rim,ALUMINUM)
    for(const v of [n+.19,f-.19])s.box(u,b-.086,v,.232,.213,.183,steel)
  }
  for(const z of [n-.022,f+.022])for(const y of [b+.041,h-.019])
    s.box((x+r)/2,y,z,r-x,.093,.058,rim,ALUMINUM)
  for(let j=1;j<=21;j++){
    const u=x+(r-x)*j/22
    s.box(u,(h+b)*.5,n-.021,.067,h-b-.089,.048,'#d3d5d0')
  }
  const end=s.turn(r,(n+f)/2,-Math.PI/2)
  end.box(0,(b+h)/2,.012,.018,h-b,.025,steel)
  for(const k of [-1,1]){
    for(const u of [.219,.966]){
      end.post(k*u,b+.078,.057,.016,h-b-.134,steel,5)
      for(const y of [b+.166,3.789])end.box(k*u,y,.054,.119,.076,.077,rim)
    }
    end.box(k*.367,2.443,.098,.346,.042,.026,steel)
  }
}

export function vehicleYard(s:Section){
  yard(s)
  store(s)
}
