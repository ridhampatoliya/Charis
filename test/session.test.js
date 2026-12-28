import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SESSION_STATE, mergeSessionState } from '../lib/session.js';

test('merges top-level fields and deep-merges tailoring', () => {
  const next = mergeSessionState(DEFAULT_SESSION_STATE, { step: 3, tailoring: { status: 'running' } });
  assert.equal(next.step, 3);
  assert.equal(next.tailoring.status, 'running');
  assert.equal(next.tailoring.mode, 'conservative');
});

test('does not mutate the base state', () => {
  mergeSessionState(DEFAULT_SESSION_STATE, { tailoring: { status: 'error' } });
  assert.equal(DEFAULT_SESSION_STATE.tailoring.status, 'idle');
});

test('defaults apply when called with no arguments', () => {
  assert.deepEqual(mergeSessionState(), DEFAULT_SESSION_STATE);
});
