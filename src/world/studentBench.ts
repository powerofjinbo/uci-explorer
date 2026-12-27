import type {Section} from './construction'
import {AGED_BRONZE} from './mesh'
import {cast} from './studentBronze'

// A small, original natural-history casting on the lobby bench. The
// haunch bears on the slats, the tail spills over the open end, and
// both feet meet the terrace. Coordinates are relative to the seat.
const patina='#544a40',dark='#383732',rub='#947455',warm='#796350'
export function readingBronze(s:Section,h:number){
  cast(s,[[-.018,h+.026,0,.041,.071],[-.019,h+.099,0,.153,.167],
    [-.029,h+.226,0,.158,.169],[-.033,h+.327,0,.149,.154],
    [-.018,h+.413,0,.115,.125],[.016,h+.489,0,.094,.099],
    [.099,h+.511,0,.089,.084],[.181,h+.478,0,.058,.059],
    [.268,h+.411,0,.035,.042],[.316,h+.342,0,.022,.026]],
    patina,14,3,.038)
  cast(s,[[.294,h+.374,0,.019,.023],[.317,h+.343,0,.024,.026],
    [.323,h+.331,0,.011,.017]],dark,9,2)
  // Turn the tail into a second frame so its rings follow the bend.
  const q=s.turn(0,0,-Math.PI/2)
  cast(q,[[.077,h+.122,-.082,.064,.069],[.167,h+.193,-.128,.097,.102],
    [.274,h+.219,-.157,.127,.117],[.352,h+.183,-.133,.12,.119],
    [.389,h+.054,-.086,.098,.107],[.386,h-.092,-.024,.047,.064],
    [.364,h-.146,.015,.008,.017]],dark,14,3,.143)
  for(const k of [-1,1]){
    const z=k*.119
    cast(s,[[.018,h+.089,z,.071,.086],[.143,h+.078,z,.089,.081],
      [.233,h+.057,z,.077,.074],[.289,h+.006,z,.061,.064],
      [.303,h-.122,z,.051,.054],[.329,h-.273,z,.043,.045],
      [.344,h-.356,z,.047,.056],[.405,h-.394,z,.048,.069],
      [.474,h-.399,z,.027,.059]],patina,10,2,.042)
    cast(s,[[-.062,h+.329,z,.047,.053],[-.005,h+.313,k*.142,.083,.074],
      [.042,h+.216,k*.164,.067,.056],[.086,h+.173,k*.165,.046,.052],
      [.173,h+.188,k*.126,.044,.041],[.216,h+.188,k*.091,.034,.042],
      [.245,h+.184,k*.076,.021,.026]],patina,10,2,.029)
    // Narrow shoulder stripe, rounded pinnae and a raised eye socket.
    cast(s,[[-.164,h+.189,.084*k,.006,.014],[-.112,h+.242,.134*k,.026,.019],
      [-.067,h+.298,.163*k,.031,.024],[.024,h+.376,.138*k,.026,.027],
      [.101,h+.389,.059*k,.009,.011]],dark,7,2)
    s.pipe([.019,h+.54,.068*k],[-.011,h+.585,.108*k],.022,warm,9,.034)
    s.pipe([-.007,h+.573,.097*k],[.001,h+.579,.117*k],.022,dark,8,.014)
    s.pipe([.124,h+.519,.062*k],[.126,h+.519,.084*k],.016,dark,9,.008)
    for(const j of [-1,0,1]){
      const v=z+.031*j
      s.pipe([.429,h-.401,v],[.481,h-.403,v],.019,warm,7,.014)
      s.pipe([.481,h-.403,v],[.494,h-.422,v],.014,rub,7,.004)
      const a=k*(.074+.023*j)
      s.pipe([.223,h+.196,a],[.251,h+.187,a],.009,warm,6,.007)
      s.pipe([.251,h+.187,a],[.256,h+.172,a],.007,rub,6,.002)
    }
  }
  s.box(.234,h+.155,0,.221,.016,.316,dark,AGED_BRONZE)
  for(let i=0;i<6;i++)
    s.box(.182+.024*i,h+.165,0,.021,.005,.287,warm,AGED_BRONZE)
  s.pipe([.337,h+.162,-.151],[.337,h+.162,.151],.011,rub,8)
  const screen=s.turn(.337,0,-Math.PI/2)
  for(const u of [-.151,.151])screen.pipe([u,h+.157,0],[u,h+.368,.065],.008,patina,6)
  for(const f of [-1,1]){
    const a=f*.156,d=f*.006
    s.g.quad(screen.at(a,h+.159,d),screen.at(a,h+.368,.065+d),
      screen.at(-a,h+.368,.065+d),screen.at(-a,h+.159,d),dark,AGED_BRONZE)
  }
  screen.box(0,h+.369,.066,.313,.015,.016,rub,AGED_BRONZE)
}
