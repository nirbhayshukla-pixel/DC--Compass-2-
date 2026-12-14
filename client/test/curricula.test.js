import test from 'node:test'
import assert from 'node:assert/strict'
import { CURRICULA_PATHWAYS } from '../src/data/curricula.js'

test('curriculum guide covers the agreed initial board and programme families', () => {
  const ids = CURRICULA_PATHWAYS.map(item => item.id)
  assert.deepEqual(ids, ['maharashtra-ssc', 'cbse', 'cisce', 'cambridge', 'ib'])
  assert.equal(new Set(ids).size, ids.length)
})

test('every pathway has parent-facing guidance and an official reference', () => {
  for (const item of CURRICULA_PATHWAYS) {
    assert.ok(item.name, item.id + ' has a name')
    assert.ok(item.overview.length > 80, item.id + ' has a useful overview')
    assert.ok(item.consider.length >= 3, item.id + ' has consideration prompts')
    assert.ok(item.ask.length >= 3, item.id + ' has campus questions')
    assert.match(item.official, /^https:\/\//, item.id + ' has an HTTPS official reference')
    assert.ok(item.sourceLabel, item.id + ' has a source label')
  }
})

test('Indian boards are distinguished from international curriculum programmes', () => {
  const indian = CURRICULA_PATHWAYS.filter(item => item.family === 'Indian pathway')
  const international = CURRICULA_PATHWAYS.filter(item => item.family === 'International programme')
  assert.deepEqual(indian.map(item => item.id), ['maharashtra-ssc', 'cbse', 'cisce'])
  assert.deepEqual(international.map(item => item.id), ['cambridge', 'ib'])
})
