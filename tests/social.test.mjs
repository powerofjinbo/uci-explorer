import { test } from 'node:test'
import assert from 'node:assert/strict'
import { modules, createCampus } from './load.mjs'

const [{ Campus }, { plan, metric, socialGrid }, site, design, { treeGround }, { figRow }] =
  await modules('world/campus', 'world/surveySites', 'world/socialSite', 'world/socialPlan',
    'world/trees', 'world/gardenSites')
const world = createCampus(Campus)
const point = (u, v) => plan(socialGrid, u, v)
function close(x, y, tolerance = .001) {
  assert.ok(Math.abs(x - y) < tolerance, x + ' differs from ' + y)
}

test('the five raised shade courses and the laboratory balconies keep separate modules', () => {
  close(2 * design.towerWidth / design.bay, 36)
  assert.equal(design.shades.length, 5)
  for (let i = 0; i < 5; i++) close(design.shades[i], 18.53 + 3.81 * i)
  close(design.labV - design.hallV, 36.584)
  for (let i = 0; i < 4; i++) close(design.labFloors[i], 10.766 + 4.268 * i, .002)
})

test('the shadowed passages beneath the two bridges retain the lower court height', () => {
  for (const u of [-4.68, -2.159, 31.43, 33.75, 34.41, 36.44]) {
    const at = point(u, 25.24)
    const lower = u > 0 ? site.stairBelow(u) : design.pavement
    close(world.deck(...at), 10.766)
    close(world.deck(...at, lower), lower)
    close(world.deck(...at, undefined, lower + 1.95), lower)
    assert.ok(world.surface(...at) < lower)
  }
  for (const v of [17.31, 37.12]) {
    close(world.deck(...point(10.03, v)), 5.014)
    close(world.deck(...point(6.94, v)), 5.452)
  }
})

test('both Ring Mall flights, the central descent and the sloping south approach match their landings', () => {
  for (const v of [15.42, 39.25]) {
    for (let j = 0; j < 13; j++) {
      const u = 37.541 + .394 * (j + .5)
      close(world.deck(...point(u, v)), 10.766 - (10.766 - 9.019) * j / 13)
    }
    close(world.deck(...point(42.81, v)), 9.019)
  }
  for (const [a,b,y,z,n] of site.underFlights) {
    for (let k = 0; k < Math.max(n,1); k++) {
      const u = a + (b-a) * (k+.5)/Math.max(n,1)
      const h = n ? y + (z-y) * (k+1)/n : (y+z)/2
      close(world.deck(...point(u, 28.2), h), h)
    }
  }
  close((site.accessFoot - 10.766)/(site.accessEnd-site.east), -.054, .001)
  close(world.deck(...point(40.0315, 82.44)), 10.59)
})

test('six pepper beds, four small palms and the four mall trees meet their own planting surfaces', () => {
  const trees = [...world.data.trees, ...figRow].map(tree => ({
    tree, local: metric(socialGrid, tree[0], tree[1]), base: treeGround(tree, world),
  }))
  function find(u, v, margin) {
    const matches = trees.filter(({local: [x,z]}) => Math.abs(x-u)<margin && Math.abs(z-v)<margin)
    assert.equal(matches.length, 1, 'tree at '+[u,v])
    return matches[0]
  }
  for (const [i,[x,z]] of site.treeWells.entries()) {
    const {tree, base} = find(x,z,2.25)
    close(base,site.pepperBase[i])
    assert.equal(tree[7],3)
  }
  for (const [x,z] of [[4.718,32.938],[4.672,21.519],[25.421,29.842],[25.36,24.711]]) {
    const {tree,base} = find(x,z,.11)
    assert.equal(tree[3],'palm')
    assert.equal(tree[7],23)
    assert.ok(tree[2]>3 && tree[2]<3.6)
    close(base,6.437)
  }
  for (const [i,[x,z]] of site.pinePads.entries()) {
    const {tree,base} = find(x,z,site.pineRadius)
    close(base,9.354)
    if (i===1) assert.ok(tree[2]<4)
    else {
      assert.equal(tree[3],'pine')
      assert.ok(tree[2]>11)
    }
  }
})
