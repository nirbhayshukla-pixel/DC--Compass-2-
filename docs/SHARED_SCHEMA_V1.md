# Shared schema v1 proposal

This implementation is deliberately additive. It does not change the current UI or promote legacy school fields into evidence.

## Verified facts
- A verified fact must have a non-null value, a recognised non-demo source with a non-empty reference, and a valid `verifiedOn` date.
- A fact with `validUntil` earlier than the caller-supplied `asOf` date is effectively `stale`; the stored source status is not rewritten.
- Fictional demo records must have `demo: true`; their facts cannot be `verified` and must use `source.type: "demo"`.

## Family preferences
- Standard preference priorities are `must_have`, `preferred`, and `optional`.
- Constraint keys are a closed set exported from `client/src/data/schema.js`. Unknown keys are validation errors and must be surfaced rather than silently dropped.
- Annual budget amounts must be finite and non-negative. Zero is valid only when explicitly entered.

## Migration behavior
- Existing family answer objects are preserved verbatim; migrations do not infer a negative answer from missing, skipped, unsure or legacy answer states.
- Existing school records are preserved under `legacyData` and marked as fictional demo records requiring review. Old booleans and ratings are not converted into verified facts.
- Rollback removes the schema marker while preserving all original family fields.

## Scope
The validators and pure migrations are not yet wired into the app's localStorage adapter. That integration requires a separate reviewed change so the existing demo screens are not broken.
