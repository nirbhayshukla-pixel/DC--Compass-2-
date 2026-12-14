import test from 'node:test'
import assert from 'node:assert/strict'
import { SAMPLE_SCHOOLS } from '../src/data/schools.js'

test('PCMC starter directory contains four real, source-linked campuses', () => {
  assert.equal(SAMPLE_SCHOOLS.length, 4)
  const names = SAMPLE_SCHOOLS.map(s => s.name)
  assert.ok(names.includes('Elpro International School'))
  assert.ok(names.includes('Pratibha International School'))
  assert.ok(names.includes('Podar International School'))
  assert.ok(names.includes('ASM Empros International School'))
  for (const school of SAMPLE_SCHOOLS) {
    assert.equal(school.demo, false)
    assert.ok(school.sources.length > 0, school.name + ' must have source links')
    assert.ok(school.website.startsWith('https://'))
    assert.ok(school.mapUrl.startsWith('https://www.google.com/maps/'))
  }
})

test('unknown fees, safety, age and transport are not fabricated', () => {
  for (const school of SAMPLE_SCHOOLS) {
    assert.equal(school.tuition, null)
    assert.equal(school.otherFees, null)
    assert.equal(school.safetyVerified, null)
    assert.equal(school.ageVerified, false)
    assert.equal(school.transportAvail, null)
    assert.ok(Object.values(school.ratings).every(value => value === null))
  }
})

test('admission session and parent communication are explicitly unverified', () => {
  for (const school of SAMPLE_SCHOOLS) {
    assert.equal(school.sessionsVerified, false)
    assert.equal(school.commLanguagesKnown, false)
  }
})
