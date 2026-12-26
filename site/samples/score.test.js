import { describe, expect, it } from 'vitest'
import * as oil from './oil-gas/content.js'
import * as mining from './mining/content.js'
import * as chemical from './chemical-processing/content.js'
import * as warehouse from './xr-skilllab/content.js'

const lessons = [
  ['oil-gas', oil],
  ['mining', mining],
  ['chemical-processing', chemical],
]

// Oil & Gas, Mining, and Chemical processing keep the four-hazard 15 + 10 scale.
// Warehouse scoring is covered separately because it spans six stages.

describe.each(lessons)('%s scoring', (name, lesson) => {
  it('has four hazards and does not score decoys', () => {
    expect(lesson.hazards).toHaveLength(4)
    const ids = new Set(lesson.hazards.map((hazard) => hazard.id))
    expect(ids.size).toBe(4)
    for (const id of Object.keys(lesson.decoys)) expect(ids.has(id)).toBe(false)
    for (const hazard of lesson.hazards) {
      expect(hazard.options.filter((option) => option.ok)).toHaveLength(1)
      expect(hazard.options.length).toBeGreaterThan(1)
    }
  })

  it('awards 15 for identifying and 10 for the preferred action, out of 100', () => {
    expect(lesson.score({})).toBe(0)
    const wrong = {}
    const right = {}
    for (const hazard of lesson.hazards) {
      wrong[hazard.id] = hazard.options.findIndex((option) => !option.ok)
      right[hazard.id] = hazard.options.findIndex((option) => option.ok)
    }
    expect(lesson.score(wrong)).toBe(60)
    expect(lesson.score(right)).toBe(100)
    const one = { [lesson.hazards[0].id]: right[lesson.hazards[0].id] }
    expect(lesson.score(one)).toBe(25)
    const decoyAnswers = { ...right, flare: 0, water: 1, sds: 2 }
    expect(lesson.score(decoyAnswers)).toBe(100)
  })

  it('ignores equipment ids so inspecting context never changes the score', () => {
    if (!lesson.equipment) return
    const right = {}
    for (const hazard of lesson.hazards) {
      right[hazard.id] = hazard.options.findIndex((option) => option.ok)
    }
    // Extra keys for every equipment id (including decoys). Do not overwrite real answers.
    const withEquipment = { ...right }
    for (const id of Object.keys(lesson.equipment)) {
      if (withEquipment[id] == null) withEquipment[id] = 0
    }
    expect(Object.keys(withEquipment).length).toBeGreaterThan(Object.keys(right).length)
    expect(lesson.score(withEquipment)).toBe(lesson.score(right))
    expect(lesson.score(withEquipment)).toBe(100)
  })
})

describe('warehouse six-stage scoring', () => {
  it('covers six stages with two hazards each and does not score decoys', () => {
    expect(warehouse.stages).toHaveLength(6)
    expect(warehouse.stages.map((stage) => stage.id)).toEqual([
      'receiving',
      'inspection',
      'storage',
      'picking',
      'packing',
      'dispatch',
    ])
    expect(warehouse.hazards).toHaveLength(12)
    const ids = new Set(warehouse.hazards.map((hazard) => hazard.id))
    expect(ids.size).toBe(12)
    for (const stage of warehouse.stages) {
      expect(warehouse.hazards.filter((hazard) => hazard.stage === stage.id)).toHaveLength(2)
    }
    for (const id of Object.keys(warehouse.decoys)) expect(ids.has(id)).toBe(false)
    for (const hazard of warehouse.hazards) {
      expect(hazard.options.filter((option) => option.ok)).toHaveLength(1)
    }
  })

  it('scales 15 + 10 raw points to a score out of 100', () => {
    expect(warehouse.score({})).toBe(0)
    const wrong = {}
    const right = {}
    for (const hazard of warehouse.hazards) {
      wrong[hazard.id] = hazard.options.findIndex((option) => !option.ok)
      right[hazard.id] = hazard.options.findIndex((option) => option.ok)
    }
    expect(warehouse.score(wrong)).toBe(60)
    expect(warehouse.score(right)).toBe(100)
    const one = { [warehouse.hazards[0].id]: right[warehouse.hazards[0].id] }
    expect(warehouse.score(one)).toBe(Math.round((25 / 300) * 100))
    expect(warehouse.score({ ...right, inboundTruck: 0, packBench: 1 })).toBe(100)
    expect(warehouse.scoreExplain()).toMatch(/out of 100/)
    expect(warehouse.scoreExplain()).toMatch(/12 hazards/)
  })

  it('exposes equipment hotspot fields for every inspectable object', () => {
    for (const hotspot of warehouse.hotspots) {
      const item = warehouse.equipment[hotspot.id]
      expect(item, hotspot.id).toBeTruthy()
      expect(item.name).toBeTruthy()
      expect(item.purpose).toBeTruthy()
      expect(item.role).toBeTruthy()
      expect(item.inputs).toBeTruthy()
      expect(item.outputs).toBeTruthy()
      expect(item.safety).toBeTruthy()
    }
  })

  it('returns stage-specific coach notes', () => {
    expect(warehouse.coachForStage('receiving', {})).toMatch(/Receiving/)
    expect(warehouse.tip(['chocks'])).toMatch(/receiving/i)
    expect(warehouse.tip(['conveyor'])).toMatch(/packing/i)
  })
})
