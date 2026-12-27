import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {resolve} from 'node:path'
const result = await build({entryPoints:['round.js'], nodePaths:[resolve('node_modules')],
  bundle:true, format:'esm', write:false})
const {Round, hz, duration, CarMode} = await import('data:text/javascript;base64,' +
  Buffer.from(result.outputFiles[0].contents).toString('base64'))

test('full run includes lift, recovery, AI scoring and a frozen finish', () => {
  const r = new Round(123)
  let lifted = false, recovered = false
  for (let i=0; i<duration*hz; i++) {
    r.step({boost:i<140})
    if (i===60) assert.ok(r.cars[0].boost<1)
    if (r.cars[0].mode===CarMode.Lifted) {
      lifted = true
      assert.ok(!r.paid.includes(0))
    }
    if (lifted && r.cars[0].mode===CarMode.Ground) recovered = true
    assert.ok(r.cars.every((c,j) => Number.isFinite(r.distance(j)+c.position.y+c.velocity.length())))
  }
  assert.ok(lifted && recovered && r.done)
  assert.ok(r.points.every(x=>x>0))
  const scores = r.points.slice()
  r.step()
  assert.deepEqual(r.points,scores)
  assert.equal(r.time,duration)
  assert.equal(new Round(123).score(),0)
})

test('steering and handbrake use the original car simulation', () => {
  const r = new Round(1)
  for (let i=0; i<hz; i++) r.step()
  for (let i=0; i<25; i++) r.step({steer:-1,drift:true})
  assert.ok(r.cars[0].position.x<0 && r.cars[0].yaw>0)
  assert.ok(r.cars[0].isDrifting)
})
