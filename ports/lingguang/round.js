import {makeCarState, stepCar, restControls, CarMode, liftRadius} from '../../too-close/src/car/drive.ts'
import {think, restMind, readTemper, setLuck} from '../../too-close/src/bots/think.ts'
import {loneStorm, makeStormMoment, readStorms} from '../../too-close/src/storm/path.ts'
import {pickPaid, score} from '../../too-close/src/round/leader.ts'
import {makeBody, partBodies} from '../../too-close/src/car/bodies.ts'

export {CarMode, liftRadius}
export const hz = 60, duration = 90
export const rates = score.shares.map(share => share * 20)
export const colors = ['#ffbf14','#f45438','#32cced','#c58aff','#dcf350']
export class Round {
  constructor(seed = Math.floor(Math.random() * 9973)) {
    this.plan = {seed, storms: [{...loneStorm, rests: 2}]}
    this.storms = [makeStormMoment()]
    readStorms(this.plan, 0, this.storms)
    this.storm = this.storms[0]
    setLuck(seed)
    this.ticks = 0
    this.cars = [[0,46],[-3,55],[3,55],[-3,64],[3,64]].map(([x,z]) => makeCarState(x,z,0))
    this.minds = this.cars.map((_, i) => ({
      ...restMind, ...readTemper(i), lane: (i-2.5) * 0.45, temper: 0
    }))
    this.bodies = this.cars.map(() => makeBody())
    this.points = this.cars.map(() => 0)
    this.paid = rates.map(() => -1)
    this.held = rates.map(() => 0)
  }
  get time() { return this.ticks / hz }
  get done() { return this.time >= duration }
  get rank() { return 1 + this.points.filter(n => n > this.points[0]).length }
  distance(i) {
    const {x,z} = this.cars[i].position
    return Math.hypot(x - this.storm.x, z - this.storm.z)
  }
  step(controls = {}) {
    if (this.done) return
    this.ticks++
    const now = this.time
    const world = {now, plan:this.plan, stormSeconds:now, isHeld:false}
    readStorms(this.plan, now, this.storms)
    const seen = this.cars.map(({position, velocity, yaw, mode, slamAt, slamSide, shovedAt, shovedBy},seat) => ({
      seat, x:position.x, z:position.z, vx:velocity.x, vz:velocity.z,
      yaw, mode, slamAt, slamSide, shovedAt, shovedBy, points:this.points[seat], isPerson:seat===0
    }))
    this.cars.forEach((car, seat) => {
      const input = seat === 0 ? {...restControls, throttle:1, ...controls} :
        think(this.minds[seat], car, seat, seen, this.storms, this.paid[0], true, now, this.paid.slice(1))
      stepCar(car, {...input, slamLeft:false, slamRight:false}, world, 1/hz)
      Object.assign(this.bodies[seat], {
        x:car.position.x, y:car.position.y, z:car.position.z,
        vx:car.velocity.x, vy:car.velocity.y, vz:car.velocity.z,
        yaw:car.yaw, yawRate:car.yawRate, mode:car.mode, leans:car.leans
      })
    })
    partBodies(this.bodies, this.bodies.length, 1/hz)
    const candidates = this.cars.map((car, seat) => {
      const b = this.bodies[seat]
      car.position.set(b.x,b.y,b.z)
      car.velocity.set(b.vx,b.vy,b.vz)
      car.yawRate = b.yawRate
      car.leans = b.leans
      return {seat, distance:this.distance(seat), canHold:car.mode===CarMode.Ground}
    })
    const next = pickPaid(candidates, this.paid, this.held)
    next.forEach((seat, i) => {
      this.held[i] = seat === this.paid[i] ? this.held[i]+1/hz : 0
      // Store point-ticks so the final leaderboard never depends on float rounding.
      if (seat >= 0) this.points[seat] += rates[i]
    })
    this.paid = next
  }
  score(i=0) { return Math.floor(this.points[i]/hz) }
}
