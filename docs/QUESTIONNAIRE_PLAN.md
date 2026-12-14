# Questionnaire plan

## Preserve and improve, do not rewrite wholesale
The current questionnaire contains 48 stable question IDs across modules A–D. Keep the useful question set and target the defects. Do not reuse an ID for a different question; removed IDs should remain retired in migration history.

## Module intent
- **A — Family and admission context:** grade/session, location, school format, mobility.
- **B — Child observations:** parent observations to guide school visits and family reflection; not scored in v1.
- **C — Educational preferences:** learning approach, assessment, language, pathways, school culture and family weighting.
- **D — Practical constraints:** fees, commute, must-haves, parent communication and practical needs.

## Targeted question changes from the audit
- Keep A01, A02, A04 and A05.
- Rewrite A03 as commute starting locality / preferred travel origin; do not imply an unbuilt map pin exists.
- Add A06 for grade sought, with stable new ID.
- Keep B01–B06; keep observations non-scoring. B07–B10 may be optional until a validated use exists.
- Keep C01 and C08 and map them to explicit scoring dimensions.
- Retire C24 because it overlaps C01/C08; do not reuse C24.
- Merge the progress-reporting intent of C04 into C22; retire C04 after migration.
- Keep C06 and C22 and score only where a school fact can be evidenced.
- Keep C02, C05, C15, C16, C20 and C21 as visit/discussion prompts unless a defensible evidence-backed scoring rule is defined.
- Keep C03 and C07 with lower weight.
- Rewrite C09 and C10 to distinguish medium of instruction from language outcomes.
- Keep C11 and C12 optional; treat sensitive inclusion-related answers carefully and match only verified practices.
- Keep C13, C14 and C23 for pathways and transfer continuity; C14 remains conditional.
- Keep C17 and C18 as scored preferences; C19 optional due to overlap.
- Keep C25 family weighting.
- Add C26 for additional languages. Support French, German, Spanish, Sanskrit, Japanese, Mandarin, Hindi, Marathi and a typed “other” language. For each language capture must-have vs nice-to-have and acceptable delivery: timetabled subject, club or external provider.

## Language concepts must remain separate
- B03: languages the child speaks/understands.
- C09: preferred medium of instruction.
- C10/C26: language outcomes and additional languages offered, with delivery type.
- D05: language in which the school communicates with parents.

## Answer states
Keep skipped, unsure, not observed, varies, prefer not to disclose and not applicable distinct. Do not infer “no” from any of these states. Do not force disclosure of sensitive information to complete the questionnaire.

## Mapping requirement
Before an answer can affect a score, document:
1. question ID and answer values;
2. preference dimension;
3. corresponding school fact key;
4. match/partial/gap logic;
5. weight and priority behavior;
6. behavior when either side is unknown;
7. user-facing explanation and verification prompt.

## Acceptance checks
- Every question's purpose is documented.
- Every scored question has a tested mapping to the engine.
- Visit prompts are visibly distinguished from scored preferences.
- Free-text additional languages are matched case-insensitively after normalization, not ignored.
- Medium of instruction is never conflated with parent communication language.
- A skipped or unsure answer does not become a negative preference.
