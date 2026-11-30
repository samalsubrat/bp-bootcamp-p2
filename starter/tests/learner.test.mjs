// OWNED BY YOU. Changed-input regressions with INDEPENDENT expected values (worked out by hand).
//
// Run with: npm run check:rules   (it builds first, then imports the compiled rules from dist/)

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseConfig } from "../dist/supplied/config.js";
import { evaluate } from "../dist/rules.js";

const board = JSON.parse(readFileSync(new URL("../fixtures/board-reference.json", import.meta.url), "utf8"));
const config = parseConfig("treasure", board);

function deepFreeze(value) {
  if (typeof value === "object" && value !== null) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

// Bug caught: scoring the treasure every time its square is entered instead of once
// (e.g. checking only position, not `collected`). Brief: "treasure gives ten once".
test("re-entering a collected treasure square costs a move but does not score again", () => {
  const state = deepFreeze({ position: { x: 1, y: 0 }, movesRemaining: 3, score: 10, collected: ["t1"], status: "playing" });
  const before = JSON.stringify(state);

  const result = evaluate(config, state, { type: "move", direction: "east" });

  assert.deepStrictEqual(result, {
    accepted: true,
    reason: null,
    state: { position: { x: 2, y: 0 }, movesRemaining: 2, score: 10, collected: ["t1"], status: "playing" },
  });
  assert.equal(JSON.stringify(state), before, "input state must not be mutated");
});

// Bug caught: an accepted move that edits or shares the previous state's objects
// (e.g. `state.collected.push(id)` or reusing `state.position`). The app keeps the previous
// state as the event's `before`, so any sharing would silently rewrite history.
test("evaluate() is pure: every action leaves the input unchanged and shares no objects", () => {
  const actions = ["north", "east", "south", "west", "up", undefined].map((direction) => ({ type: "move", direction }));
  const states = [
    { position: { x: 0, y: 0 }, movesRemaining: 6, score: 0, collected: [], status: "playing" },
    { position: { x: 1, y: 0 }, movesRemaining: 5, score: 0, collected: [], status: "playing" },
    { position: { x: 2, y: 1 }, movesRemaining: 1, score: 10, collected: ["t1"], status: "playing" },
    { position: { x: 2, y: 2 }, movesRemaining: 2, score: 10, collected: ["t1"], status: "won" },
  ];

  for (const raw of states) {
    for (const action of actions) {
      const state = deepFreeze(structuredClone(raw));
      const before = JSON.stringify(state);
      const result = evaluate(config, state, deepFreeze(structuredClone(action)));

      assert.equal(JSON.stringify(state), before, `input mutated by ${action.direction}`);
      if (result.accepted) {
        assert.notEqual(result.state, state, "accepted move must return a new state");
        assert.notEqual(result.state.position, state.position, "position must not be shared");
        assert.notEqual(result.state.collected, state.collected, "collected must not be shared");
      } else {
        assert.deepStrictEqual(result.state, raw, "rejected action must keep the state unchanged");
      }
    }
  }
});
