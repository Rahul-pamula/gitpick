import type { NormalizedIssue, Task, UserProfile } from '../types';

export const DEMO_PROJECT_URL = 'https://demo.local';

const now = () => new Date().toISOString();
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

const DEMO_ISSUES: NormalizedIssue[] = [
  {
    id: 'demo-issue-101',
    url: 'https://github.com/acme/ui-kit/issues/101',
    title: 'Improve keyboard focus outline on segmented pipeline filter',
    body: 'Several buttons inside the toolbar lose visible focus rings on Safari and Firefox when navigated via Tab.',
    repoName: 'acme/ui-kit',
    repoUrl: 'https://github.com/acme/ui-kit',
    state: 'open',
    isAssigned: false,
    labels: ['good first issue', 'accessibility'],
    createdAt: daysAgo(2),
    updatedAt: daysAgo(1),
    commentsCount: 0,
    repoStars: 1420,
    language: 'TypeScript',
    repositoryTopics: ['react', 'typescript', 'accessibility'],
  },
  {
    id: 'demo-issue-204',
    url: 'https://github.com/acme/query-engine/issues/204',
    title: 'Add unit tests for empty-state fallback query builder',
    body: 'We need coverage for relaxed queries when no language tags are configured on the user profile.',
    repoName: 'acme/query-engine',
    repoUrl: 'https://github.com/acme/query-engine',
    state: 'open',
    isAssigned: false,
    labels: ['help wanted', 'testing'],
    createdAt: daysAgo(5),
    updatedAt: daysAgo(2),
    commentsCount: 1,
    repoStars: 680,
    language: 'TypeScript',
    repositoryTopics: ['typescript', 'vitest'],
  },
  {
    id: 'demo-issue-309',
    url: 'https://github.com/acme/py-cli/issues/309',
    title: 'Handle quoted workspace paths in doctor command',
    body: 'Running the CLI diagnostics inside paths containing spaces raises an unescaped argument error on macOS.',
    repoName: 'acme/py-cli',
    repoUrl: 'https://github.com/acme/py-cli',
    state: 'open',
    isAssigned: false,
    labels: ['bug', 'good first issue'],
    createdAt: daysAgo(4),
    updatedAt: daysAgo(1),
    commentsCount: 0,
    repoStars: 910,
    language: 'Python',
    repositoryTopics: ['python', 'cli'],
  },
];

function createInitialTasks(): Task[] {
  return [
    {
      id: 'demo-task-saved-1',
      user_id: 'demo-user-1',
      platform: 'github',
      external_id: '412',
      external_url: 'https://github.com/acme/docs-site/issues/412',
      github_issue_url: 'https://github.com/acme/docs-site/issues/412',
      title: 'Clarify local development environment variables in README',
      description: 'Add a short example showing how contributors can preview UI changes locally.',
      repo_name: 'acme/docs-site',
      state: 'DISCOVERED',
      comment_status: 'saved',
      match_score: 88,
      created_at: daysAgo(3),
      updated_at: daysAgo(1),
      contribution_checklist: { state_source: 'user' },
    },
    {
      id: 'demo-task-saved-uncertain',
      user_id: 'demo-user-1',
      platform: 'github',
      external_id: '418',
      external_url: 'https://github.com/acme/docs-site/issues/418',
      github_issue_url: 'https://github.com/acme/docs-site/issues/418',
      title: 'Fix anchor scrolling offset under sticky documentation header',
      description:
        'Clicking a table-of-contents link scrolls the heading slightly underneath the sticky nav.',
      repo_name: 'acme/docs-site',
      state: 'DISCOVERED',
      comment_status: 'uncertain',
      match_score: 84,
      created_at: daysAgo(2),
      updated_at: daysAgo(1),
      contribution_checklist: { state_source: 'user' },
    },
    {
      id: 'demo-task-claimed-1',
      user_id: 'demo-user-1',
      platform: 'github',
      external_id: '501',
      external_url: 'https://github.com/acme/ui-kit/issues/501',
      github_issue_url: 'https://github.com/acme/ui-kit/issues/501',
      title: 'Use stage-specific colors for Mission Control pipeline action buttons',
      description:
        'Replace uniform white action boxes with semantic stage colors (orange, blue, violet, green, red).',
      repo_name: 'acme/ui-kit',
      state: 'ENGAGED',
      comment_status: 'confirmed',
      match_score: 94,
      created_at: daysAgo(4),
      updated_at: daysAgo(1),
      contribution_checklist: {
        maintainer_assigned: false,
        under_review: false,
        state_source: 'user',
      },
    },
    {
      id: 'demo-task-assigned-1',
      user_id: 'demo-user-1',
      platform: 'github',
      external_id: '502',
      external_url: 'https://github.com/acme/query-engine/issues/502',
      github_issue_url: 'https://github.com/acme/query-engine/issues/502',
      title: 'Prevent duplicate language qualifiers in relaxed search queries',
      description:
        'Deduplicate normalized Linguist languages before building the GitHub search string.',
      repo_name: 'acme/query-engine',
      state: 'ASSIGNED',
      comment_status: 'confirmed',
      match_score: 91,
      created_at: daysAgo(6),
      updated_at: daysAgo(2),
      contribution_checklist: {
        maintainer_assigned: true,
        under_review: false,
        state_source: 'github',
      },
    },
    {
      id: 'demo-task-review-1',
      user_id: 'demo-user-1',
      platform: 'github',
      external_id: '503',
      external_url: 'https://github.com/acme/ui-kit/issues/503',
      github_issue_url: 'https://github.com/acme/ui-kit/issues/503',
      title: 'Add mobile drawer keyboard focus restoration on Escape',
      description:
        'Ensure closing the navigation drawer returns keyboard focus to the menu button.',
      repo_name: 'acme/ui-kit',
      state: 'ASSIGNED',
      comment_status: 'confirmed',
      pr_url: 'https://github.com/acme/ui-kit/pull/540',
      match_score: 89,
      created_at: daysAgo(8),
      updated_at: daysAgo(1),
      contribution_checklist: {
        maintainer_assigned: true,
        under_review: true,
        state_source: 'github',
        pr_state: 'open',
      },
    },
    {
      id: 'demo-task-merged-1',
      user_id: 'demo-user-1',
      platform: 'github',
      external_id: '488',
      external_url: 'https://github.com/acme/query-engine/issues/488',
      github_issue_url: 'https://github.com/acme/query-engine/issues/488',
      title: 'Normalize topic synonyms for Next.js and Tailwind CSS',
      description: 'Ensure dashed and dotted framework variants map consistently to GitHub topics.',
      repo_name: 'acme/query-engine',
      state: 'COMPLETED',
      comment_status: 'confirmed',
      pr_url: 'https://github.com/acme/query-engine/pull/492',
      interview_notes_url: 'https://docs.google.com/document/d/demo-notes-example',
      match_score: 96,
      created_at: daysAgo(12),
      updated_at: daysAgo(3),
      contribution_checklist: {
        maintainer_assigned: true,
        under_review: false,
        state_source: 'github',
        pr_state: 'merged',
      },
    },
    {
      id: 'demo-task-dropped-1',
      user_id: 'demo-user-1',
      platform: 'github',
      external_id: '390',
      external_url: 'https://github.com/acme/py-cli/issues/390',
      github_issue_url: 'https://github.com/acme/py-cli/issues/390',
      title: 'Support legacy Python 3.8 compatibility flags',
      description: 'Maintainer closed scope for 3.8 support; kept in Dropped for reference.',
      repo_name: 'acme/py-cli',
      state: 'REJECTED',
      comment_status: 'saved',
      match_score: 62,
      created_at: daysAgo(15),
      updated_at: daysAgo(7),
      contribution_checklist: { state_source: 'user' },
    },
  ];
}

export function createDemoSupabaseClient() {
  const demoUser = {
    id: 'demo-user-1',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'demo-contributor@gitpick.local',
    user_metadata: {
      user_name: 'demo-contributor',
      preferred_username: 'demo-contributor',
    },
    app_metadata: { provider: 'github', providers: ['github'] },
  };
  const demoSession = {
    access_token: 'demo-access-token',
    refresh_token: 'demo-refresh-token',
    provider_token: 'demo-github-token',
    token_type: 'bearer',
    expires_in: 3600,
    user: demoUser,
  };

  const DEMO_STORAGE_KEY = 'gitpick_demo_state_v1';
  const defaultProfile: UserProfile = {
    bio: 'Frontend and full-stack contributor exploring TypeScript, React, and accessibility issues.',
    skills: ['TypeScript', 'React', 'Tailwind', 'Python'],
    github_handle: 'demo-contributor',
    automation_count_today: 0,
    last_automation_date: now().slice(0, 10),
    custom_comment_enabled: false,
    custom_comment_text: '',
    experience_level: 'Intermediate',
  };

  let profile: UserProfile = defaultProfile;
  let tasks: Task[] = createInitialTasks();

  const loadPersisted = () => {
    try {
      if (typeof sessionStorage === 'undefined') return;
      const raw = sessionStorage.getItem(DEMO_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { profile?: UserProfile; tasks?: Task[] };
      if (parsed.profile) profile = parsed.profile;
      if (Array.isArray(parsed.tasks)) tasks = parsed.tasks;
    } catch {
      /* Ignore storage errors and keep in-memory state. */
    }
  };
  const savePersisted = () => {
    try {
      if (typeof sessionStorage === 'undefined') return;
      sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify({ profile, tasks }));
    } catch {
      /* Ignore storage errors. */
    }
  };
  loadPersisted();

  const applyStateUpdate = (task: Task, requestedState: string): Task => {
    const checklist = { ...(task.contribution_checklist || {}), state_source: 'user' };
    if (requestedState === 'REVIEW') {
      return {
        ...task,
        state: 'ASSIGNED',
        updated_at: now(),
        contribution_checklist: { ...checklist, maintainer_assigned: true, under_review: true },
      };
    }
    if (requestedState === 'ASSIGNED') {
      return {
        ...task,
        state: 'ASSIGNED',
        updated_at: now(),
        contribution_checklist: { ...checklist, maintainer_assigned: true, under_review: false },
      };
    }
    if (requestedState === 'ENGAGED') {
      return {
        ...task,
        state: 'ENGAGED',
        updated_at: now(),
        contribution_checklist: { ...checklist, maintainer_assigned: false, under_review: false },
      };
    }
    if (requestedState === 'COMPLETED') {
      return {
        ...task,
        state: 'COMPLETED',
        updated_at: now(),
        contribution_checklist: checklist,
      };
    }
    if (requestedState === 'REJECTED') {
      return {
        ...task,
        state: 'REJECTED',
        updated_at: now(),
        contribution_checklist: checklist,
      };
    }
    return {
      ...task,
      state: 'DISCOVERED',
      updated_at: now(),
      contribution_checklist: { ...checklist, maintainer_assigned: false, under_review: false },
    };
  };

  return {
    auth: {
      onAuthStateChange(callback: (event: string, session: unknown) => void) {
        queueMicrotask(() => callback('INITIAL_SESSION', demoSession));
        return { data: { subscription: { unsubscribe: () => {} } } };
      },
      async signInWithOAuth() {
        return { data: { provider: 'github', url: null }, error: null };
      },
      async signOut() {
        return { error: null };
      },
    },
    from(table: string) {
      if (table !== 'users') {
        throw new Error(`Demo mode does not support table "${table}".`);
      }
      return {
        select() {
          const chain = {
            eq() {
              return chain;
            },
            abortSignal() {
              return chain;
            },
            async maybeSingle() {
              return { data: { ...profile }, error: null };
            },
          };
          return chain;
        },
        async upsert(payload: Partial<UserProfile>) {
          profile = { ...profile, ...payload };
          savePersisted();
          return { data: { ...profile }, error: null };
        },
      };
    },
    functions: {
      async invoke(fnName: string, options?: { body?: Record<string, any> }) {
        const body = options?.body || {};
        if (fnName === 'search') {
          return {
            data: {
              data: DEMO_ISSUES,
              meta: {
                total_fetched: DEMO_ISSUES.length,
                total_eligible: DEMO_ISSUES.length,
                filtered_out: 0,
                stage: 'demo',
              },
            },
            error: null,
          };
        }
        if (fnName === 'dossier') {
          if (body.action === 'get_issue') {
            const url = `https://github.com/${body.owner}/${body.repo}/issues/${body.number}`;
            const found =
              DEMO_ISSUES.find((item) => item.url === url) ||
              tasks.find((item) => item.external_url === url);
            return {
              data: {
                data: {
                  id: found?.id || `demo-${body.number}`,
                  url,
                  title: found?.title || `Demo issue #${body.number} in ${body.owner}/${body.repo}`,
                  body:
                    (found && 'body' in found ? found.body : undefined) ||
                    (found && 'description' in found ? found.description : undefined) ||
                    'Sample issue description loaded in local Demo Mode.',
                  repoName: `${body.owner}/${body.repo}`,
                  repoUrl: `https://github.com/${body.owner}/${body.repo}`,
                  state: 'open',
                  isAssigned: false,
                  labels: ['good first issue'],
                  createdAt: daysAgo(1),
                },
              },
              error: null,
            };
          }
          return { data: { data: [] }, error: null };
        }
        if (fnName === 'engage') {
          const url = `https://github.com/${body.owner}/${body.repo}/issues/${body.number}`;
          const existing = tasks.find((t) => t.external_url.toLowerCase() === url.toLowerCase());
          if (existing) {
            tasks = tasks.map((t) =>
              t.id === existing.id
                ? { ...applyStateUpdate(t, 'ENGAGED'), comment_status: 'confirmed' }
                : t,
            );
          } else {
            const match = DEMO_ISSUES.find((i) => i.url.toLowerCase() === url.toLowerCase());
            tasks = [
              {
                id: `demo-task-${Date.now()}`,
                user_id: demoUser.id,
                platform: 'github',
                external_id: String(body.number),
                external_url: url,
                github_issue_url: url,
                title: match?.title || `Demo issue #${body.number}`,
                description: match?.body,
                repo_name: `${body.owner}/${body.repo}`,
                state: 'ENGAGED',
                comment_status: 'confirmed',
                created_at: now(),
                updated_at: now(),
                contribution_checklist: {
                  maintainer_assigned: false,
                  under_review: false,
                  state_source: 'user',
                },
              },
              ...tasks,
            ];
          }
          savePersisted();
          return {
            data: {
              data: {
                commentId: `demo-comment-${Date.now()}`,
                url: `${url}#issuecomment-demo`,
                trackingPending: false,
              },
            },
            error: null,
          };
        }
        if (fnName === 'sync') {
          return { data: { checked: tasks.length, errors: [] }, error: null };
        }
        if (fnName === 'tracking') {
          const action = body.action;
          if (action === 'list') {
            return { data: { data: tasks.map((t) => ({ ...t })) }, error: null };
          }
          if (action === 'save') {
            const issueData = body.issueData || {};
            const url = String(issueData.external_url || issueData.github_issue_url || '');
            if (tasks.some((t) => t.external_url.toLowerCase() === url.toLowerCase())) {
              return { data: null, error: { message: 'Already tracked in Demo Mode.' } };
            }
            const created: Task = {
              id: `demo-task-${Date.now()}`,
              user_id: demoUser.id,
              platform: 'github',
              external_id: String(issueData.external_id || Date.now()),
              external_url: url,
              github_issue_url: url,
              title: String(issueData.title || 'Saved demo issue'),
              repo_name: String(issueData.repo_name || 'acme/demo'),
              match_score: issueData.match_score,
              state: 'DISCOVERED',
              comment_status: 'saved',
              created_at: now(),
              updated_at: now(),
              contribution_checklist: { state_source: 'user' },
            };
            tasks = [created, ...tasks];
            savePersisted();
            return { data: { data: created }, error: null };
          }
          if (action === 'fetch_and_save') {
            const url = String(body.github_url || '');
            const match = url.match(/github\.com\/([^/]+\/[^/]+)\/issues\/(\d+)/i);
            const repoName = match ? match[1] : 'acme/external-repo';
            const num = match ? match[2] : String(Date.now());
            const created: Task = {
              id: `demo-task-${Date.now()}`,
              user_id: demoUser.id,
              platform: 'github',
              external_id: num,
              external_url: url,
              github_issue_url: url,
              title: `Demo imported issue #${num}`,
              repo_name: repoName,
              state: 'DISCOVERED',
              comment_status: 'saved',
              created_at: now(),
              updated_at: now(),
              contribution_checklist: { state_source: 'user' },
            };
            tasks = [created, ...tasks];
            savePersisted();
            return { data: { data: created }, error: null };
          }
          if (action === 'update_state') {
            tasks = tasks.map((t) =>
              t.id === body.id ? applyStateUpdate(t, String(body.state || '')) : t,
            );
            savePersisted();
            return { data: { message: 'State updated in Demo Mode.' }, error: null };
          }
          if (action === 'update_checklist') {
            tasks = tasks.map((t) =>
              t.id === body.id
                ? { ...t, contribution_checklist: body.checklist, updated_at: now() }
                : t,
            );
            savePersisted();
            return { data: { message: 'Checklist updated in Demo Mode.' }, error: null };
          }
          if (action === 'update_notes_url') {
            tasks = tasks.map((t) =>
              t.id === body.id
                ? {
                    ...t,
                    interview_notes_url: String(body.interview_notes_url || ''),
                    updated_at: now(),
                  }
                : t,
            );
            savePersisted();
            return { data: { message: 'Notes URL updated in Demo Mode.' }, error: null };
          }
          if (action === 'reconcile') {
            tasks = tasks.map((t) =>
              t.id === body.id && t.comment_status === 'uncertain'
                ? { ...applyStateUpdate(t, 'ENGAGED'), comment_status: 'confirmed' }
                : t,
            );
            savePersisted();
            return {
              data: { message: 'Checked in Demo Mode (local fixture).' },
              error: null,
            };
          }
          if (action === 'link_pr') {
            tasks = tasks.map((t) =>
              t.id === body.id
                ? {
                    ...t,
                    pr_url: String(body.pr_url || ''),
                    updated_at: now(),
                    contribution_checklist: {
                      ...(t.contribution_checklist || {}),
                      maintainer_assigned: true,
                      under_review: true,
                      state_source: 'github',
                      pr_state: 'open',
                    },
                  }
                : t,
            );
            savePersisted();
            return { data: { message: 'PR linked in Demo Mode.' }, error: null };
          }
        }
        return { data: null, error: { message: `Unsupported demo function: ${fnName}` } };
      },
    },
  };
}
