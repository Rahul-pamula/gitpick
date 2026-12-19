import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { pipelineStages, pipelineTabStyles, type PipelineStage } from './pipelineStage';

describe('pipeline stage tab colors', () => {
  const expected = {
    claimed: 'amber',
    assigned: 'blue',
    review: 'violet',
    merged: 'emerald',
    dropped: 'red',
  } as const;

  for (const [stage, color] of Object.entries(expected)) {
    it(stage + ' tab and count use the existing ' + color + ' stage color', () => {
      const tabStyles = pipelineTabStyles(stage as PipelineStage, true);
      assert.equal(
        pipelineStages[stage as PipelineStage].color,
        `text-${color}-700 bg-${color}-50`,
      );
      assert.ok(tabStyles.tab.includes(`text-${color}-700 bg-${color}-50`));
      assert.ok(tabStyles.count.includes('bg-current/10 text-current'));
    });
  }

  it('keeps Discovery and Saved selected styling neutral', () => {
    const discoveryStyles = pipelineTabStyles(null, true);
    const savedStyles = pipelineTabStyles('saved', true);

    assert.equal(discoveryStyles.tab, 'bg-zinc-900 text-white shadow-xs');
    assert.equal(discoveryStyles.count, 'bg-zinc-700 text-zinc-100');
    assert.deepEqual(savedStyles, discoveryStyles);
  });

  it('preserves the existing neutral styling for inactive tabs and counts', () => {
    const inactiveStyles = pipelineTabStyles('claimed', false);

    assert.equal(inactiveStyles.tab, 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100/80');
    assert.equal(inactiveStyles.count, 'bg-zinc-100 text-zinc-600');
  });

  it('keeps stage badge colors consistent with the workflow tabs', () => {
    assert.equal(pipelineStages.dropped.color, 'text-red-700 bg-red-50');
    assert.equal(pipelineStages.saved.color, 'text-zinc-600 bg-zinc-100');
  });
});
