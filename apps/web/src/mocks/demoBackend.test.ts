import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createDemoSupabaseClient } from './demoBackend.ts';
import { isDemoMode } from '../services/supabase.ts';
import { pipelineStage } from '../utils/pipelineStage.ts';
import type { NormalizedIssue, Task } from '../types.ts';

function asArray<T>(value: unknown): T[] {
  assert.ok(Array.isArray(value), 'Expected array payload from demo client');
  return value as T[];
}

describe('demoBackend local preview client', () => {
  it('stays disabled outside Vite dev server even if env is unset', () => {
    assert.equal(isDemoMode(), false);
  });

  it('seeds all pipeline stages and supports state, PR, notes, and discovery actions', async () => {
    const client = createDemoSupabaseClient();

    const listRes = await client.functions.invoke('tracking', { body: { action: 'list' } });
    assert.equal(listRes.error, null);
    const listTasks = asArray<Task>(listRes.data?.data);
    const stages = new Set(listTasks.map((task) => pipelineStage(task)));
    assert.deepEqual([...stages].sort(), [
      'assigned',
      'claimed',
      'dropped',
      'merged',
      'review',
      'saved',
    ]);

    const searchRes = await client.functions.invoke('search', { body: { query: 'is:issue' } });
    assert.equal(searchRes.error, null);
    const issues = asArray<NormalizedIssue>(searchRes.data?.data);
    assert.ok(issues.length >= 3);

    const claimed = listTasks.find((t) => pipelineStage(t) === 'claimed');
    assert.ok(claimed);
    await client.functions.invoke('tracking', {
      body: { action: 'update_state', id: claimed.id, state: 'ASSIGNED' },
    });
    const afterUpdate = await client.functions.invoke('tracking', { body: { action: 'list' } });
    const updated = asArray<Task>(afterUpdate.data?.data).find((t) => t.id === claimed.id);
    assert.ok(updated);
    assert.equal(pipelineStage(updated), 'assigned');

    await client.functions.invoke('tracking', {
      body: {
        action: 'link_pr',
        id: claimed.id,
        pr_url: 'https://github.com/acme/ui-kit/pull/999',
      },
    });
    const afterPr = await client.functions.invoke('tracking', { body: { action: 'list' } });
    const linked = asArray<Task>(afterPr.data?.data).find((t) => t.id === claimed.id);
    assert.ok(linked);
    assert.equal(pipelineStage(linked), 'review');
    assert.equal(linked.pr_url, 'https://github.com/acme/ui-kit/pull/999');
  });
});
