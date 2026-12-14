# Recommendation engine specification

## Contract
Implement a pure function with no React, storage, network or AI dependencies:

```js
recommend(familyProfile, schools, config)
```

Inputs should be normalized before evaluation. The output must be deterministic and include an engine version.

## Pipeline
1. **Normalize** family answers and school facts without coercing unknowns.
2. **Evaluate baseline trust gates** (recognition and baseline safety policy).
3. **Evaluate explicit hard constraints** (grade/session, must-have, format, fee ceiling) using verified school facts only.
4. **Match preferences** against corresponding school attributes.
5. **Calculate evidence coverage** for the attributes relevant to this family's preferences.
6. **Calculate fit** only when minimum evidence coverage is met.
7. **Group and explain** results: recommended, partial match, needs verification, excluded, insufficient evidence.
8. **Attach visit prompts** for unresolved or subjective questions.

## Three-state filter outcomes
Each filter returns one of:
- `pass`: the relevant fact is verified and satisfies the condition.
- `fail`: the relevant fact is verified and does not satisfy the condition.
- `unconfirmed`: fact missing, stale, pending or otherwise not verified.

Unknown is not fail. Only a verified fail may hard-exclude a school, except the explicit baseline trust display policy: schools with unconfirmed safety/recognition are held out of the recommended shortlist and placed in a separate “needs verification” group. Clearly distinguish this from a verified failure.

## Scoring
- Every scored preference must map to one explicit school attribute and matching function.
- Family weights (current C25 concept) set relative importance across domains; normalize weights and validate non-negative values.
- A must-have can be a hard constraint only when the school fact is verified. If unknown, the school moves to “needs verification” or receives an unresolved requirement flag; do not silently fail it.
- Optional and nice-to-have preferences contribute proportionately to match, partial match or gap.
- Do not score child observations in v1.
- Do not add points for partner status, advertising, popularity or paid placement.
- Do not turn missing school ratings into zero.
- Do not renormalize sparse evidence into a deceptively perfect score without showing coverage and applying a minimum threshold.

A proposed initial rule is to withhold a numeric fit score below 60% relevant evidence coverage and show “Not enough verified information to score.” This threshold is a design proposal and must be validated with test fixtures and stakeholder review before public use.

## Fees
- A blank or unverified fee is unknown, never ₹0.
- Report known fee components separately and show a “known subtotal” where the full total cannot be calculated.
- Compare like fee years and disclose exclusions (transport, meals, deposits, uniforms, books, one-time charges).
- If a fee ceiling is unknown or skipped, do not apply a hidden budget default.
- If a family's budget excludes transport, do not silently include or exclude transport.
- Stretch-budget behavior must be explicitly selected by the parent and visibly labelled.

## Location and commute
- Store the family's chosen locality or a privacy-preserving origin label and travel mode.
- A distance/time estimate must be labelled as an estimate with method and timestamp.
- Do not hard-exclude a school based only on an unverified commute estimate.
- If no routing provider is configured, say commute is not assessed; do not imply that locality matching equals travel time.

## Explanations
Return structured codes, not LLM-authored facts. Each reason should identify:
- dimension;
- outcome (match / gap / unknown / exclusion);
- family preference;
- school fact and verification status;
- evidence source reference;
- human-readable next step where relevant.

Later AI may paraphrase these structured reasons for readability. It must not create facts, sources, verification states, scores, ranks or filter outcomes.

## Required invariants and tests
- Same input + same engine version => same output.
- An unknown value never creates a verified failure or verified pass.
- A blank fee never behaves as zero.
- A school with zero relevant evidence never receives a 100% fit score.
- A partner badge never changes rank.
- Changing a scored preference changes at least the matching dimension or explanation when relevant.
- A school with unconfirmed baseline safety/recognition is not in recommended results.
- Every excluded result has a reason code and evidence basis.
- A stale/unknown fact reduces coverage or produces a verification prompt.
