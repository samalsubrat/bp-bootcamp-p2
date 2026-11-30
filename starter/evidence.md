# Project 2 evidence: playable TypeScript game

Owned by you. Write, speak, annotate or record each response; a pair shares the artifact but gives two
individual responses. Record observations you actually made, not what you expected to see.

Learner id (synthetic, e.g. `learner-01`): ______  Pair/team id (e.g. `p2-team-a`): ______
Genre route chosen in `src/genre.ts` (`treasure` / `range`) and the game identity kept from your brief:

## 1. Plan check (Thursday PM, minute 0-20)
- Brief, minimum slice and acceptance examples brought from W2.10:
- The seven outcomes and which owned file delivers each:

## 2. Typed models (acceptance 1)
- Field names, permitted actions and one invariant (quote `src/models.ts`): `position`, `movesRemaining`, `score`, `collected`, `status: "playing"|"won"|"lost"`; action `{type:"move", direction}`. Invariant: `movesRemaining` only decreases on an accepted move and never below 0.
- Incompatible value you tried, the compiler diagnostic (code + message), and the restored valid source: `status: "paused"` → `error TS2322: Type '"paused"' is not assignable to type 'Status'.` Removed; `tsc --noEmit` clean.

## 3. Core logic (acceptance 2)
- `npm run check:rules` result (first red run, then green): paste the pass/fail/skipped lines. Starter: 14 fail / 6 skipped. Now: `tests 21, pass 15, fail 0, skipped 6` ([log](../evidence/02-regression-after-fix.log)).
- Your changed-input regression: before-state, action, expected result worked out by hand **before** running: (1,0), 3 moves, score 10, collected [t1] + east → accepted, (2,0), 2 moves, score 10, collected [t1], playing (treasure scores once).
- Evidence that inputs are unchanged and invalid/completed actions are rejected: the fixtures deep-freeze every input and compare its JSON after `evaluate()`. `tests/learner.test.mjs` adds a purity test (4 states × 6 actions, including invalid and after-win): the input is unchanged, an accepted move returns a new `state`/`position`/`collected`, and a rejected action returns the state unchanged (F03, F04, F09A/B, F10A/B).

## 4. Checkpoints
- Minute 120: start / accepted / rejected checks you can show:
- Minute 180: one browser action rendered from returned state; the remaining handoff:
- Minute 270 (midpoint, about 60%): what is complete, what remains, support requested:

## 5. Browser lifecycle (acceptance 3)
- Public start -> progress -> finish -> fresh restart: steps and what the page showed at each:

## 6. API loading and failure (acceptance 4)
- Loading observed before response (how):
- Success message:
- HTTP failure / malformed JSON / unexpected definition: message shown for each, and the command or check used:
- Failed reload kept the last confirmed session (state before and after):

## 7. Debugging (acceptance 5)
- Reproducible failing behaviour (input and observed result): *Defect deliberately injected by the AI assistant to prove the regression works; it was not found naturally.* In `src/rules.ts`, a move that collects nothing returned `state.collected` itself rather than a copy. All 13 contract fixtures still passed; the purity test failed with "collected must not be shared".
- Responsible boundary and the narrow correction: `evaluate()` in `src/rules.ts` (rules boundary). The fix is one line: `: [...state.collected]`.
- Same regression failing before / passing after (paste both runs): [before: pass 14, fail 1](../evidence/01-regression-before-fix.log) · [after: pass 15, fail 0](../evidence/02-regression-after-fix.log)
- Diagnostic variant requested? (yes/no; when; in which preserved copy): not yet.

## 8. Event (acceptance 6)
- Displayed run ID, sequence, action, acceptance: *(automated run against `playable-02`; a manual run by the learner is still to do)* `run-06e83ae3`: 1 east accepted, 2 north rejected (EDGE).
- Saved event-view row (paste the row text before stopping the collector): saved in [08-release-events.json.log](../evidence/08-release-events.json.log) before the collector stopped.
- Comparison of the row's before/after with the page: row 1 goes from (0,0), 6 moves to (1,0), 5 moves, matching the page after East. Row 2 has before = after, matching the unchanged page after the rejected North. `tests/browser/learner-events.spec.mjs` checks that these rows survive reloading both the game page and `events.html`. Rows are stored in server memory only and are lost when the server stops.

## 9. Release (acceptance 7)
- `npm test` result: check:rules 15 pass / 6 skipped; check:browser 12 passed (10 supplied + 2 learner) ([log](../evidence/03-npm-test-dev.log)).
- Release name, `pack` and `verify` output, `release.json` retained at: `playable-02` (current): 47 files; verified before and after the run ([log](../evidence/04-release-pack-verify.log)). At `../releases/playable-02/release.json`. `playable-01` is kept as the earlier release.
- `P2_URL=http://127.0.0.1:4182 npm run check:browser` result against the running release: 12 passed against `playable-02`. The learner check asserts `X-Lab-Release` is not `development`, and it was `playable-02` ([log](../evidence/07-browser-against-release.log), [headers](../evidence/06-release-game-data.log)).
- Source vs artifact vs process: what each was in your run, and the accurate scope label (local only): source is `starter/src` (TypeScript); the artifact is `releases/playable-02` (compiled `dist/`, supplied server, SHA-256 `release.json`); the process is `python releases/playable-02/serve.py` on 127.0.0.1:4182. Scope: local release only, not a container or BP deployment.

## 10. Individual responses
- Changed invalid or completion input: prediction from the brief, execution, actual result:
- Public-start trace and one bounded change you made yourself:

## 11. Assistance and status
- Supplied examples/hints/checkpoints reused (name them): Owned files (`models.ts`, `rules.ts`, `api.ts`, `app.ts`, `learner.test.mjs`) were **generated by an AI assistant (Claude)** at the learner's request. So were `tests/browser/learner-events.spec.mjs`, the injected-defect regression in section 7, and the logs in `../evidence/`. Reviewer feedback applied: the top-level summary, the purity regression, and the event-persistence and packed-release checks.
- Status per outcome: demonstrated independently / demonstrated with a prompt / completed with guided support / not yet demonstrated Outcomes 1–7: **completed with guided support** until the learner explains and changes them individually.
- Environment blocked (separately, with what was blocked):
- Next in-class revisit:
