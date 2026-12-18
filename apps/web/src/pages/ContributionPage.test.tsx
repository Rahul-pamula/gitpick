import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';
import { ContributionPage } from './ContributionPage';
import { pipelineStage } from '../utils/pipelineStage';
import type { MissionControlContextType } from './MissionControlContext';
import type { Task } from '../types';
const mocks = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock('../services/supabase', () => ({
  supabase: { functions: { invoke: mocks.invoke } },
  getGitHubTokenHeaders: () => ({}),
}));
afterEach(cleanup);
const task = (id: string, state: Task['state'], extra: Partial<Task> = {}): Task => ({
  id,
  state,
  title: `Contribution ${id}`,
  repo_name: 'owner/project',
  external_url: `https://github.com/owner/project/issues/${id}`,
  external_id: id,
  platform: 'github',
  user_id: 'user',
  created_at: '2026-12-05T00:00:00Z',
  updated_at: '2026-12-05T00:00:00Z',
  ...extra,
});
function mount(
  stage: Parameters<typeof ContributionPage>[0]['stage'],
  tasks: Task[],
  overrides: Partial<MissionControlContextType> = {},
) {
  const ctx = {
    trackedIssues: tasks,
    isTrackingLoading: false,
    trackingError: null,
    pendingIssues: {},
    handleUpdateState: vi.fn().mockResolvedValue(undefined),
    handleUpdateNotesUrl: vi.fn().mockResolvedValue(undefined),
    fetchPipeline: vi.fn().mockResolvedValue(undefined),
    openDossier: vi.fn(),
    ...overrides,
  } as unknown as MissionControlContextType;
  render(
    <MemoryRouter>
      <Routes>
        <Route element={<Outlet context={ctx} />}>
          <Route path="/" element={<ContributionPage stage={stage} />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
  return ctx;
}
it('keeps details and contribution notes hidden until a row is expanded', () => {
  mount('merged', [task('1', 'COMPLETED')]);
  expect(screen.queryByRole('link', { name: /GitHub issue/ })).toBeNull();
  expect(screen.queryByRole('textbox', { name: 'Contribution notes URL' })).toBeNull();
  const row = screen.getByRole('button', { name: /Contribution 1/ });
  fireEvent.click(row);
  expect(row.getAttribute('aria-expanded')).toBe('true');
  expect(screen.getByRole('link', { name: /GitHub issue/ }).getAttribute('href')).toContain(
    '/issues/1',
  );
  expect(screen.getByRole('textbox', { name: 'Contribution notes URL' })).toBeTruthy();
  fireEvent.click(row);
  expect(screen.queryByRole('textbox', { name: 'Contribution notes URL' })).toBeNull();
});
it('classifies saved requests separately and clears review when returning to assigned', () => {
  expect(pipelineStage(task('1', 'DISCOVERED', { comment_status: 'uncertain' }))).toBe('saved');
  expect(pipelineStage(task('2', 'ENGAGED'))).toBe('claimed');
  expect(
    pipelineStage(task('3', 'ASSIGNED', { contribution_checklist: { under_review: true } })),
  ).toBe('review');
  const ctx = mount('review', [
    task('3', 'ASSIGNED', { contribution_checklist: { under_review: true } }),
  ]);
  fireEvent.click(screen.getByRole('button', { name: /Contribution 3/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Back to assigned' }));
  expect(ctx.handleUpdateState).toHaveBeenCalledWith('3', 'ASSIGNED');
});
it('searches rows and can group matching results by repository', () => {
  mount('claimed', [task('1', 'ENGAGED'), task('2', 'ENGAGED', { repo_name: 'another/repo' })]);
  fireEvent.change(screen.getByRole('textbox', { name: 'Search contributions' }), {
    target: { value: 'another' },
  });
  expect(screen.queryByRole('button', { name: /Contribution 1/ })).toBeNull();
  expect(screen.getByRole('button', { name: /Contribution 2/ })).toBeTruthy();
  fireEvent.change(screen.getByRole('combobox', { name: 'Group contributions' }), {
    target: { value: 'repo' },
  });
  expect(screen.getByRole('region', { name: 'another/repo' })).toBeTruthy();
});
it('uses semantic colors for pipeline actions and keeps GitHub utilities neutral', () => {
  const cases = [
    {
      stage: 'claimed' as const,
      state: 'ENGAGED' as const,
      actions: [
        {
          label: 'Mark assigned',
          color: 'text-blue-700',
          background: 'bg-blue-50',
          hover: 'hover:bg-blue-100',
          focus: 'focus-visible:outline-blue-700',
        },
      ],
    },
    {
      stage: 'assigned' as const,
      state: 'ASSIGNED' as const,
      actions: [
        {
          label: 'Move to review',
          color: 'text-violet-700',
          background: 'bg-violet-50',
          hover: 'hover:bg-violet-100',
          focus: 'focus-visible:outline-violet-700',
        },
      ],
    },
    {
      stage: 'review' as const,
      state: 'REVIEW' as const,
      actions: [
        {
          label: 'Mark merged',
          color: 'text-emerald-700',
          background: 'bg-emerald-50',
          hover: 'hover:bg-emerald-100',
          focus: 'focus-visible:outline-emerald-700',
        },
        {
          label: 'Back to assigned',
          color: 'text-blue-700',
          background: 'bg-blue-50',
          hover: 'hover:bg-blue-100',
          focus: 'focus-visible:outline-blue-700',
        },
      ],
    },
    {
      stage: 'merged' as const,
      state: 'COMPLETED' as const,
      actions: [
        {
          label: 'Back to review',
          color: 'text-violet-700',
          background: 'bg-violet-50',
          hover: 'hover:bg-violet-100',
          focus: 'focus-visible:outline-violet-700',
        },
      ],
    },
  ];
  for (const item of cases) {
    cleanup();
    mount(item.stage, [task(item.stage, item.state)]);
    fireEvent.click(screen.getByRole('button', { name: new RegExp('Contribution ' + item.stage) }));
    for (const action of item.actions) {
      const button = screen.getByRole('button', { name: action.label });
      expect(button.className).toContain(action.color);
      expect(button.className).toContain(action.background);
      expect(button.className).toContain('border-transparent');
      expect(button.className).toContain(action.hover);
      expect(button.className).toContain(action.focus);
      expect(button.className).toContain('disabled:opacity-50');
      expect(button.className).not.toContain('bg-white');
      expect(button.className).not.toContain('text-zinc-700');
      expect(button.className).not.toContain('hover:bg-zinc-50');
    }
  }
  cleanup();
  mount('claimed', [
    task('utility', 'ENGAGED', { pr_url: 'https://github.com/owner/project/pull/4' }),
  ]);
  fireEvent.click(screen.getByRole('button', { name: /Contribution utility/ }));
  const dropButton = screen.getByRole('button', { name: 'Drop issue' });
  expect(dropButton.className).toContain('bg-red-50');
  expect(dropButton.className).toContain('text-red-800');
  expect(dropButton.className).toContain('hover:bg-red-100');
  expect(dropButton.className).toContain('focus-visible:outline-red-700');
  expect(dropButton.className).toContain('disabled:opacity-50');
  expect(dropButton.className).not.toContain('bg-white');
  expect(dropButton.className).not.toContain('text-zinc-700');
  for (const button of [
    screen.getByRole('link', { name: /GitHub issue/ }),
    screen.getByRole('link', { name: /Pull request/ }),
    screen.getByRole('button', { name: 'Check GitHub' }),
  ]) {
    expect(button.className).toContain('bg-white');
    expect(button.className).toContain('text-zinc-700');
    expect(button.className).toContain('hover:bg-zinc-50');
    expect(button.className).toContain('focus-visible:outline-emerald-600');
    expect(button.className).toContain('disabled:opacity-50');
  }
  cleanup();
  mount('dropped', [task('restore', 'REJECTED')]);
  fireEvent.click(screen.getByRole('button', { name: /Contribution restore/ }));
  const restoreButton = screen.getByRole('button', { name: 'Restore to saved' });
  expect(restoreButton.className).toContain('bg-white');
  expect(restoreButton.className).toContain('text-zinc-700');
  expect(restoreButton.className).toContain('hover:bg-zinc-50');
});
it('sends each expanded-row action to its expected destination state', async () => {
  const cases = [
    { stage: 'claimed', state: 'ENGAGED', action: 'Mark assigned', destination: 'ASSIGNED' },
    { stage: 'assigned', state: 'ASSIGNED', action: 'Move to review', destination: 'REVIEW' },
    { stage: 'review', state: 'REVIEW', action: 'Mark merged', destination: 'COMPLETED' },
    { stage: 'review', state: 'REVIEW', action: 'Back to assigned', destination: 'ASSIGNED' },
    { stage: 'merged', state: 'COMPLETED', action: 'Back to review', destination: 'REVIEW' },
    { stage: 'claimed', state: 'ENGAGED', action: 'Drop issue', destination: 'REJECTED' },
    { stage: 'dropped', state: 'REJECTED', action: 'Restore to saved', destination: 'DISCOVERED' },
  ] as const;

  for (const item of cases) {
    cleanup();
    const ctx = mount(item.stage, [task('transition', item.state)]);
    fireEvent.click(screen.getByRole('button', { name: /Contribution transition/ }));
    fireEvent.click(screen.getByRole('button', { name: item.action }));
    await waitFor(() => {
      expect(ctx.handleUpdateState).toHaveBeenCalledWith('transition', item.destination);
    });
  }
});
it('disables transition and verification actions while an issue update is pending', () => {
  mount('claimed', [task('pending', 'ENGAGED')], { pendingIssues: { pending: 1 } });
  fireEvent.click(screen.getByRole('button', { name: /Contribution pending/ }));

  for (const label of ['Mark assigned', 'Drop issue', 'Check GitHub']) {
    const button = screen.getByRole('button', { name: label });
    expect((button as HTMLButtonElement).disabled).toBe(true);
    expect(button.className).toContain('disabled:opacity-50');
  }
});
it('recovery only invokes a GitHub read check and refreshes the pipeline', async () => {
  mocks.invoke.mockResolvedValue({ data: { message: 'No matching comment found.' }, error: null });
  const ctx = mount('saved', [task('1', 'DISCOVERED', { comment_status: 'uncertain' })]);
  fireEvent.click(screen.getByRole('button', { name: /Contribution 1/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Check GitHub' }));
  await waitFor(() => expect(ctx.fetchPipeline).toHaveBeenCalled());
  expect(mocks.invoke).toHaveBeenCalledWith(
    'tracking',
    expect.objectContaining({ body: { action: 'reconcile', id: '1' } }),
  );
  expect(mocks.invoke.mock.calls.some(([name]) => name === 'engage')).toBe(false);
  expect(screen.getByRole('status').textContent).toContain('No matching comment');
});
it('does not hide failed stage changes', async () => {
  mount('claimed', [task('1', 'ENGAGED')], {
    handleUpdateState: vi.fn().mockRejectedValue(new Error('Connection lost')),
  });
  fireEvent.click(screen.getByRole('button', { name: /Contribution 1/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Mark assigned' }));
  await waitFor(() => expect(screen.getByRole('status').textContent).toContain('Connection lost'));
});

it('offers interview preparation only after merge and copies an evidence outline without API calls', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
  try {
    mount('merged', [
      task('9', 'COMPLETED', { pr_url: 'https://github.com/owner/project/pull/21' }),
    ]);
    expect(screen.queryByText('Prepare interview notes')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Contribution 9/ }));
    const summary = screen.getByText('Prepare interview notes');
    expect(summary.closest('details')?.open).toBe(false);
    fireEvent.click(summary);
    fireEvent.click(screen.getByRole('button', { name: 'Copy notes template' }));
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(writeText.mock.calls[0][0]).toContain('https://github.com/owner/project/pull/21');
    expect(writeText.mock.calls[0][0]).toContain('[What did I personally change?');
    expect(writeText.mock.calls[0][0]).not.toContain('I identified and resolved');
    expect(mocks.invoke).not.toHaveBeenCalled();
    cleanup();
    mount('review', [task('10', 'ASSIGNED', { contribution_checklist: { under_review: true } })]);
    fireEvent.click(screen.getByRole('button', { name: /Contribution 10/ }));
    expect(screen.queryByText('Prepare interview notes')).toBeNull();
  } finally {
    vi.unstubAllGlobals();
  }
});
