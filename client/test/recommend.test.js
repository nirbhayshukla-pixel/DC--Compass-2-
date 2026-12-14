import test from 'node:test';
import assert from 'node:assert/strict';
import { recommend, ENGINE_VERSION } from '../src/engine/recommend.js';

const fact = (value, status = 'verified') => ({
  value, status, source: { type: 'demo', reference: 'fixture:test' },
});

const school = (overrides = {}) => ({
  id: 'campus-1',
  name: 'Demo Campus',
  demo: true,
  curricula: fact(['CBSE']),
  languages: {
    additionalLanguages: fact([{ language: 'French', delivery: 'timetabled_subject' }]),
    mediumOfInstruction: fact(['English']),
    parentCommunication: fact(['English']),
  },
  learning: { teachingApproach: fact(['inquiry']) },
  trust: { baselineSafety: fact(true), recognition: fact(true) },
  fees: {
    tuitionAnnualINR: fact(100000),
    mandatoryAnnualFeesINR: fact(10000),
    transportAnnualINR: fact(15000),
  },
  ...overrides,
});

const family = (overrides = {}) => ({
  preferences: {
    curriculum: [{ value: 'CBSE', priority: 'preferred', domain: 'pathway' }],
    additionalLanguages: [{
      value: 'French', priority: 'must_have', domain: 'language',
      acceptableDelivery: ['timetabled_subject'],
    }],
  },
  weights: { pathway: 1, language: 1 },
  constraints: {},
  ...overrides,
});

test('returns deterministic output and a version', () => {
  const first = recommend(family(), [school()]);
  const second = recommend(family(), [school()]);
  assert.equal(first.engineVersion, ENGINE_VERSION);
  assert.deepEqual(first, second);
  assert.equal(first.recommended[0].fit, 100);
});

test('an unknown preference fact is not treated as a negative', () => {
  const s = school({ curricula: fact(null, 'not_available') });
  const result = recommend(family(), [s]);
  assert.equal(result.excluded.length, 0);
  assert.equal(result.needsVerification.length, 0);
  assert.equal(result.insufficientEvidence.length, 1);
  assert.equal(result.insufficientEvidence[0].fit, null);
});

test('an unknown must-have is sent to verification, not excluded', () => {
  const s = school({
    languages: {
      additionalLanguages: fact(null, 'pending'),
      mediumOfInstruction: fact(['English']),
      parentCommunication: fact(['English']),
    },
  });
  const result = recommend(family(), [s]);
  assert.equal(result.needsVerification.length, 1);
  assert.equal(result.excluded.length, 0);
});

test('a verified failure of a must-have excludes the campus', () => {
  const s = school({
    languages: {
      additionalLanguages: fact([{ language: 'French', delivery: 'club' }]),
      mediumOfInstruction: fact(['English']),
      parentCommunication: fact(['English']),
    },
  });
  const result = recommend(family(), [s]);
  assert.equal(result.excluded.length, 1);
  assert.equal(result.excluded[0].filters.some(item => item.outcome === 'fail'), true);
});

test('unknown baseline safety is held for verification, not called unsafe', () => {
  const s = school({ trust: { baselineSafety: fact(null, 'unverified'), recognition: fact(true) } });
  const result = recommend(family(), [s]);
  assert.equal(result.needsVerification.length, 1);
  assert.equal(result.excluded.length, 0);
});

test('verified baseline failure excludes a campus', () => {
  const s = school({ trust: { baselineSafety: fact(false), recognition: fact(true) } });
  const result = recommend(family(), [s]);
  assert.equal(result.excluded.length, 1);
});

test('unknown fee components never become zero or pass a budget filter', () => {
  const s = school({ fees: {
    tuitionAnnualINR: fact(100000),
    mandatoryAnnualFeesINR: fact(null, 'not_available'),
    transportAnnualINR: fact(15000),
  } });
  const f = family({ constraints: { annualBudgetINR: { amount: 120000, includesTransport: true } } });
  const result = recommend(f, [s]);
  assert.equal(result.needsVerification.length, 1);
  assert.match(result.needsVerification[0].filters.find(item => item.id === 'annualBudget').detail, /no total has been assumed/i);
});

test('verified fees above budget fail the budget filter', () => {
  const f = family({ constraints: { annualBudgetINR: { amount: 120000, includesTransport: true } } });
  const result = recommend(f, [school()], { baselineFacts: ['trust.baselineSafety', 'trust.recognition'] });
  assert.equal(result.excluded.length, 1);
  assert.equal(result.excluded[0].filters.some(item => item.id === 'annualBudget' && item.outcome === 'fail'), true);
});

test('partner status has no influence on fit or group', () => {
  const a = recommend(family(), [school({ partner: true })]);
  const b = recommend(family(), [school({ partner: false })]);
  assert.equal(a.all[0].fit, b.all[0].fit);
  assert.equal(a.all[0].group, b.all[0].group);
});

test('additional language matching is case-insensitive and delivery-aware', () => {
  const f = family({ preferences: {
    additionalLanguages: [{ value: 'fReNcH', priority: 'must_have', acceptableDelivery: ['timetabled_subject'] }],
  } });
  assert.equal(recommend(f, [school()]).recommended.length, 1);
  const clubOnly = school({ languages: {
    additionalLanguages: fact([{ language: 'French', delivery: 'club' }]),
    mediumOfInstruction: fact(['English']),
    parentCommunication: fact(['English']),
  } });
  assert.equal(recommend(f, [clubOnly]).excluded.length, 1);
});
