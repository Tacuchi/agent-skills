import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import test from 'node:test';

const root = resolve(import.meta.dirname, '..');
const skillDir = join(root, 'skills', 'management', 'notion-project-board');
const script = join(skillDir, 'scripts', 'board.mjs');

const PROJECT_A = 'https://app.notion.com/p/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
const PROJECT_B = 'https://app.notion.com/p/bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';
const card = (n) => `https://app.notion.com/p/${String(n).padStart(32, 'c')}`;

const EN = {
  tasks: {
    data_source: 'collection://tasks',
    properties: { name: 'Name', status: 'Status', project: 'Project', spec: 'Spec', plan: 'Plan', closed: 'Closed', type: 'Type', owner: 'Owner' },
    statuses: { backlog: 'Backlog', todo: 'To do', in_progress: 'In progress', blocked: 'Blocked', done: 'Done' },
    new_card: { type: 'Feature', owner: 'Agent' },
    person: 'Me',
  },
  projects: {
    data_source: 'collection://projects',
    properties: { name: 'Name', hub: 'Hub', next_step: 'Next step' },
  },
};

// A board whose columns and states are not in English; accents are escaped to satisfy the language policy.
const OTHER = {
  tasks: {
    data_source: 'collection://tareas',
    properties: { name: 'Nombre', status: 'Estado', project: 'Proyecto', spec: 'Spec', plan: 'Plan', closed: 'Cerrada', type: 'Tipo', owner: 'Qui\u00e9n' },
    statuses: { backlog: 'Backlog', todo: 'Por hacer', in_progress: 'En curso', blocked: 'Bloqueada', done: 'Hecho' },
    new_card: { type: 'Funcionalidad', owner: 'Agente' },
    person: 'Yo',
  },
  projects: {
    data_source: 'collection://proyectos',
    properties: { name: 'Nombre', hub: 'Hub', next_step: 'Siguiente paso' },
  },
};

function workdir(t) {
  const dir = mkdtempSync(join(tmpdir(), 'notion-project-board-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function put(dir, name, value) {
  const file = join(dir, name);
  writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value), 'utf8');
  return file;
}

function run(args) {
  const result = spawnSync('node', [script, ...args], { encoding: 'utf8', timeout: 15000 });
  let json = null;
  try {
    json = JSON.parse(result.stdout);
  } catch {
    json = null;
  }
  return { ...result, json };
}

const spec = (number, status, slug = `spec-${number}`) => ({ number, slug, status });
const plan = (number, state, specNumber, closed = '2026-11-30') => ({ number, state, specNumber, closed });
const hub = (name, specs, plans = []) => ({ name, specs, plans });

// Writes a hub as the folder of numbered documents a sync reads.
function writeHub(dir, { name, specs, plans }) {
  const hubDir = join(dir, name);
  mkdirSync(join(hubDir, 'docs', 'specs'), { recursive: true });
  mkdirSync(join(hubDir, 'docs', 'plans'), { recursive: true });
  for (const item of specs) {
    const header = item.status ? `---\nstatus: ${item.status}\n---\n\n` : '';
    writeFileSync(join(hubDir, 'docs', 'specs', `${item.number}-spec-${item.slug}.md`), `${header}# Spec ${item.number}\n`, 'utf8');
  }
  for (const item of plans) {
    const origin = item.specNumber ? `> Derived from docs/specs/${item.specNumber}-spec-any.md` : '> Standalone: conversation';
    const close = item.state === 'done' && item.closed ? `> Cierre: ${item.closed}\n` : '';
    const body = `# Plan ${item.number}\n\n${origin}\n> Estado: ${item.state}\n${close}\n### F1\n> Estado: validada\n`;
    writeFileSync(join(hubDir, 'docs', 'plans', `${item.number}-plan-plan-${item.number}.md`), body, 'utf8');
  }
  return hubDir;
}

function task(config, fields) {
  const p = config.tasks.properties;
  const row = {
    [p.name]: fields.name ?? 'A card',
    [p.status]: fields.status ?? config.tasks.statuses.backlog,
    [p.project]: JSON.stringify(fields.project ? [fields.project] : []),
    [p.spec]: fields.spec ?? '',
    [p.plan]: fields.plan ?? '',
    [p.type]: fields.type ?? 'Feature',
    [p.owner]: fields.owner ?? 'Agent',
    Notes: fields.notes ?? '',
    url: fields.url ?? card(1),
  };
  if (fields.closed) row[`date:${p.closed}:start`] = fields.closed;
  return row;
}

const project = (config, name, url, hubValue = name, nextStep = '') => ({
  [config.projects.properties.name]: name,
  [config.projects.properties.hub]: hubValue,
  [config.projects.properties.next_step]: nextStep,
  url,
});

function diff(t, { config = EN, hubState, tasks = [], projects = [project(config, 'alpha', PROJECT_A)], extra = [], prepare }) {
  const dir = workdir(t);
  const hubDir = writeHub(dir, hubState);
  prepare?.(hubDir, dir);
  const result = run([
    'diff',
    '--config', put(dir, 'config.json', config),
    '--hub', hubDir,
    ...extra,
    '--tasks', put(dir, 'tasks.json', { results: tasks, has_more: false }),
    '--projects', put(dir, 'projects.json', { results: projects, has_more: false }),
  ]);
  assert.equal(result.status, 0, result.stderr);
  return result.json;
}

const kinds = (out, kind) => out.changes.filter((change) => change.kind === kind);

test('diff lists pending work that has no card as untracked, in the state the hub gives it, and creates no card', async (t) => {
  const cases = [
    ['a draft spec', [spec('001', 'draft')], [], 'Backlog', ''],
    ['a spec ready for a plan', [spec('001', 'ready-for-plan')], [], 'To do', ''],
    ['a spec with an open plan', [spec('001', 'ready-for-plan')], [plan('004', 'in-progress', '001')], 'In progress', '004'],
  ];
  for (const [label, specs, plans, status, planNumbers] of cases) {
    await t.test(label, (caseT) => {
      const out = diff(caseT, { hubState: hub('alpha', specs, plans) });
      assert.deepEqual(out.changes, []);
      assert.deepEqual(out.untracked, [
        { spec: '001', plans: planNumbers ? [planNumbers] : [], slug: 'spec-001', source: 'docs/specs/001-spec-spec-001.md', status },
      ]);
    });
  }
});

test('diff does not fill the board with work that is already finished', (t) => {
  const specs = [];
  const plans = [];
  for (let i = 1; i <= 10; i++) {
    const number = String(i).padStart(3, '0');
    specs.push(spec(number, 'ready-for-plan'));
    plans.push(plan(number, 'done', number));
  }
  specs.push(spec('011', 'draft'));
  const out = diff(t, { hubState: hub('alpha', specs, plans) });
  assert.deepEqual(out.untracked.map((item) => item.spec), ['011']);
  assert.deepEqual(out.changes, []);
});

test('diff tells apart the same spec number in two projects', (t) => {
  const tasks = [task(EN, { name: 'Other project card', project: PROJECT_B, spec: '003', url: card(7) })];
  const projects = [project(EN, 'alpha', PROJECT_A), project(EN, 'beta', PROJECT_B)];
  const out = diff(t, { hubState: hub('alpha', [spec('003', 'draft')]), tasks, projects });
  assert.deepEqual(out.untracked.map((item) => item.spec), ['003']);
  assert.ok(!JSON.stringify(out).includes(card(7)), 'the card of the other project is not mentioned');
});

test('diff never creates a second card for a spec that already has one', (t) => {
  const tasks = [task(EN, { project: PROJECT_A, spec: '3', status: 'Backlog' })];
  const out = diff(t, { hubState: hub('alpha', [spec('003', 'draft')]), tasks });
  assert.deepEqual(out.changes, []);
});

test('diff advances a card to done with the close date and the plan number', (t) => {
  const tasks = [task(EN, { name: 'Ship it', project: PROJECT_A, spec: '001', status: 'To do', url: card(2) })];
  const out = diff(t, { hubState: hub('alpha', [spec('001', 'ready-for-plan')], [plan('004', 'done', '001', '2026-12-01')]), tasks });
  assert.deepEqual(out.changes, [
    {
      kind: 'update_card',
      url: card(2),
      name: 'Ship it',
      from: 'To do',
      to: 'Done',
      properties: { Status: 'Done', Plan: '004', 'date:Closed:start': '2026-12-01', 'date:Closed:is_datetime': 0 },
    },
  ]);
});

test('diff moves a card to done without a date when the plan has no close line', (t) => {
  const tasks = [task(EN, { project: PROJECT_A, spec: '001', plan: '004', status: 'In progress' })];
  const out = diff(t, { hubState: hub('alpha', [spec('001', 'ready-for-plan')], [plan('004', 'done', '001', null)]), tasks });
  assert.deepEqual(out.changes[0].properties, { Status: 'Done' });
});

test('diff reads a spec without a status line as a draft', (t) => {
  const out = diff(t, { hubState: hub('alpha', [spec('001', null)]) });
  assert.equal(out.untracked[0].status, 'Backlog');
});

test('diff reads the status only from the front matter at the top of a spec', (t) => {
  const dir = workdir(t);
  const hubDir = writeHub(dir, hub('alpha', []));
  writeFileSync(join(hubDir, 'docs', 'specs', '001-spec-notes.md'), '# Spec 001\n\n---\nstatus: ready-for-plan\n---\n', 'utf8');
  const empty = put(dir, 'rows.json', { results: [] });
  const projects = put(dir, 'projects.json', { results: [project(EN, 'alpha', PROJECT_A)] });
  const result = run(['diff', '--config', put(dir, 'config.json', EN), '--hub', hubDir, '--tasks', empty, '--projects', projects]);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.json.untracked[0].status, 'Backlog');
});

test('diff matches a card to its project when a page URL carries a query string', (t) => {
  const tasks = [task(EN, { project: PROJECT_A, spec: '001', status: 'Backlog' })];
  const projects = [project(EN, 'alpha', `${PROJECT_A}?pvs=204`)];
  const out = diff(t, { hubState: hub('alpha', [spec('001', 'draft')]), tasks, projects });
  assert.deepEqual(out.changes, []);
});

test('diff takes the hub name from --name when the folder is called something else', (t) => {
  const out = diff(t, { hubState: hub('checkout-7', [spec('001', 'draft')]), extra: ['--name', 'alpha'] });
  assert.equal(out.hub, 'alpha');
  assert.deepEqual(out.project, { url: PROJECT_A, name: 'alpha' });
});

test('diff refuses a folder that holds no specs and no plans', (t) => {
  const dir = workdir(t);
  const empty = put(dir, 'rows.json', { results: [] });
  const result = run(['diff', '--config', put(dir, 'config.json', EN), '--hub', dir, '--tasks', empty, '--projects', empty]);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /hub: expected a folder with docs\/specs or docs\/plans/);
});

test('diff leaves a blocked card alone and reports what the hub says', (t) => {
  const tasks = [task(EN, { name: 'Stuck', project: PROJECT_A, spec: '001', plan: '004', status: 'Blocked', url: card(3) })];
  const out = diff(t, { hubState: hub('alpha', [spec('001', 'ready-for-plan')], [plan('004', 'in-progress', '001')]), tasks });
  assert.deepEqual(out.changes, []);
  assert.deepEqual(out.notices, [{ kind: 'blocked', url: card(3), name: 'Stuck', board: 'Blocked', hub: 'In progress' }]);
});

test('diff never moves a card backwards', (t) => {
  const tasks = [task(EN, { name: 'Early', project: PROJECT_A, spec: '001', status: 'Done', closed: '2026-11-01', url: card(4) })];
  const out = diff(t, { hubState: hub('alpha', [spec('001', 'draft')]), tasks });
  assert.deepEqual(out.changes, []);
  assert.deepEqual(out.notices, [{ kind: 'ahead', url: card(4), name: 'Early', board: 'Done', hub: 'Backlog' }]);
});

test('diff only writes state, numbers and close date, and ignores cards without spec or plan', (t) => {
  const tasks = [
    task(EN, { name: 'Hand made', project: PROJECT_A, status: 'To do', url: card(5) }),
    task(EN, { name: 'Tracked', project: PROJECT_A, spec: '001', status: 'Backlog', type: 'Bug', owner: 'Me', notes: 'keep me', url: card(6) }),
  ];
  const out = diff(t, { hubState: hub('alpha', [spec('001', 'ready-for-plan')], [plan('002', 'done', '001')]), tasks });
  assert.ok(!JSON.stringify(out).includes(card(5)), 'a card without spec or plan is never mentioned');
  const allowed = new Set(['Status', 'Spec', 'Plan', 'date:Closed:start', 'date:Closed:is_datetime']);
  for (const change of kinds(out, 'update_card')) {
    assert.deepEqual(Object.keys(change.properties).filter((key) => !allowed.has(key)), []);
  }
  assert.equal(kinds(out, 'update_card').length, 1);
});

test('diff proposes the project row when the hub has none, and still creates no card', (t) => {
  const out = diff(t, { hubState: hub('gamma', [spec('001', 'draft')]), projects: [project(EN, 'alpha', PROJECT_A)] });
  assert.equal(out.project, null);
  assert.deepEqual(out.changes, [{ kind: 'create_project', properties: { Name: 'gamma', Hub: 'gamma' } }]);
  assert.deepEqual(out.untracked.map((item) => item.spec), ['001']);
});

test('diff finds the project by the last segment of its hub path', (t) => {
  const projects = [project(EN, 'Alpha (renamed)', PROJECT_A, 'lab/projects/alpha')];
  const out = diff(t, { hubState: hub('alpha', [spec('001', 'draft')]), projects });
  assert.deepEqual(out.project, { url: PROJECT_A, name: 'Alpha (renamed)' });
});

test('diff reports an abandoned spec with an open card and creates nothing for abandoned work', (t) => {
  const tasks = [task(EN, { name: 'Dropped', project: PROJECT_A, spec: '001', status: 'To do', url: card(8) })];
  const out = diff(t, { hubState: hub('alpha', [spec('001', 'abandoned'), spec('002', 'abandoned')]), tasks });
  assert.deepEqual(out.changes, []);
  assert.deepEqual(out.notices, [{ kind: 'abandoned', url: card(8), name: 'Dropped', board: 'To do', hub: null }]);
});

test('diff lists an open plan without a spec as untracked, and leaves out a finished one', (t) => {
  const out = diff(t, { hubState: hub('alpha', [], [plan('005', 'in-progress', null), plan('006', 'done', null)]) });
  assert.deepEqual(out.changes, []);
  assert.deepEqual(out.untracked, [{ spec: '', plans: ['005'], slug: 'plan-005', source: 'docs/plans/005-plan-plan-005.md', status: 'In progress' }]);
});

test('diff works with a board whose columns and states are in another language', (t) => {
  const tasks = [task(OTHER, { name: 'Lector', project: PROJECT_A, spec: '009', status: 'Por hacer', url: card(9) })];
  const out = diff(t, {
    config: OTHER,
    hubState: hub('alpha', [spec('009', 'ready-for-plan'), spec('010', 'draft')], [plan('012', 'in-progress', '009')]),
    tasks,
    projects: [project(OTHER, 'alpha', PROJECT_A)],
  });
  assert.deepEqual(kinds(out, 'update_card')[0].properties, { Estado: 'En curso', Plan: '012' });
  assert.deepEqual(out.untracked.map((item) => [item.spec, item.status]), [['010', 'Backlog']]);
});

test('diff lists pending work, most advanced first, and the current next step', (t) => {
  const projects = [project(EN, 'alpha', PROJECT_A, 'alpha', 'Old step')];
  const out = diff(t, {
    hubState: hub('alpha', [spec('001', 'draft'), spec('002', 'ready-for-plan'), spec('003', 'ready-for-plan')], [plan('007', 'in-progress', '003')]),
    projects,
  });
  assert.equal(out.next_step, 'Old step');
  assert.deepEqual(out.pending.map((item) => [item.spec, item.status]), [['003', 'In progress'], ['002', 'To do'], ['001', 'Backlog']]);
});

// The same board with every optional role configured.
const FULL = structuredClone(EN);
FULL.tasks.statuses.discarded = 'Dropped';
Object.assign(FULL.tasks.properties, { evidence: 'Evidence', closes_project: 'Closes project' });
FULL.projects.properties.last_activity = 'Last activity';

// Commits everything in a folder with a fixed date; returns the short hash.
function commitAll(folder, day, message = 'change') {
  const env = { ...process.env, GIT_AUTHOR_DATE: `${day}T12:00:00Z`, GIT_COMMITTER_DATE: `${day}T12:00:00Z` };
  const git = (...args) => {
    const result = spawnSync('git', ['-C', folder, ...args], { encoding: 'utf8', env });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  if (!existsSync(join(folder, '.git'))) git('init', '-q');
  git('add', '-A');
  git('-c', 'user.name=test', '-c', 'user.email=test@example.invalid', 'commit', '-q', '-m', message);
  return git('log', '-1', '--format=%h');
}

test('diff moves the card of an abandoned spec to the discarded state, dated today', (t) => {
  const tasks = [task(FULL, { name: 'Dropped work', project: PROJECT_A, spec: '001', status: 'To do', url: card(8) })];
  const out = diff(t, { config: FULL, hubState: hub('alpha', [spec('001', 'abandoned')]), tasks, extra: ['--today', '2026-12-06'] });
  assert.deepEqual(out.changes, [
    {
      kind: 'update_card',
      url: card(8),
      name: 'Dropped work',
      from: 'To do',
      to: 'Dropped',
      properties: { Status: 'Dropped', 'date:Closed:start': '2026-12-06', 'date:Closed:is_datetime': 0 },
    },
  ]);
  assert.deepEqual(out.notices, []);
});

test('diff never moves a discarded card and says so when the hub still has the work', (t) => {
  const tasks = [task(FULL, { name: 'Set aside', project: PROJECT_A, spec: '001', status: 'Dropped', url: card(9) })];
  const out = diff(t, { config: FULL, hubState: hub('alpha', [spec('001', 'ready-for-plan')], [plan('002', 'done', '001')]), tasks });
  assert.deepEqual(kinds(out, 'update_card').filter((change) => change.properties.Status), []);
  assert.deepEqual(out.notices, [{ kind: 'discarded', url: card(9), name: 'Set aside', board: 'Dropped', hub: 'Done' }]);
});

test('diff proposes the plan and its closing commit as evidence, only when the evidence is empty', async (t) => {
  const hubState = hub('alpha', [spec('001', 'ready-for-plan')], [plan('004', 'done', '001', '2026-12-01')]);
  let closing = '';
  const prepare = (hubDir) => {
    closing = commitAll(hubDir, '2026-12-01', 'close plan 004');
    writeFileSync(join(hubDir, 'docs', 'plans', '004-plan-plan-004.md'), `${readFileSync(join(hubDir, 'docs', 'plans', '004-plan-plan-004.md'), 'utf8')}\nA later note.\n`);
    commitAll(hubDir, '2026-12-02', 'touch plan 004');
  };
  await t.test('empty evidence', (caseT) => {
    const tasks = [task(FULL, { project: PROJECT_A, spec: '001', plan: '004', status: 'In progress', url: card(2) })];
    const out = diff(caseT, { config: FULL, hubState, tasks, prepare });
    assert.equal(kinds(out, 'update_card')[0].properties.Evidence, `plan 004 \u00b7 commit ${closing}`);
  });
  await t.test('evidence already written', (caseT) => {
    const tasks = [task(FULL, { project: PROJECT_A, spec: '001', plan: '004', status: 'In progress', url: card(2) })];
    tasks[0].Evidence = 'release v1.0.0';
    const out = diff(caseT, { config: FULL, hubState, tasks, prepare });
    assert.deepEqual(kinds(out, 'update_card')[0].properties, { Status: 'Done', 'date:Closed:start': '2026-12-01', 'date:Closed:is_datetime': 0 });
  });
  await t.test('hub outside git', (caseT) => {
    const tasks = [task(FULL, { project: PROJECT_A, spec: '001', plan: '004', status: 'In progress', url: card(2) })];
    const out = diff(caseT, { config: FULL, hubState, tasks });
    assert.equal(kinds(out, 'update_card')[0].properties.Evidence, 'plan 004');
  });
});

test('diff proposes the last activity of the hub and its sources only when it is newer', async (t) => {
  const hubState = hub('alpha', [spec('001', 'draft')]);
  const tasks = [task(FULL, { project: PROJECT_A, spec: '001', status: 'Backlog' })];
  const withActivity = (day) => [{ ...project(FULL, 'alpha', PROJECT_A), 'date:Last activity:start': day }];
  await t.test('newer than the board', (caseT) => {
    const out = diff(caseT, { config: FULL, hubState, tasks, projects: withActivity('2026-11-20'), prepare: (hubDir) => commitAll(hubDir, '2026-12-01') });
    assert.deepEqual(out.changes, [
      { kind: 'update_project', url: PROJECT_A, name: 'alpha', properties: { 'date:Last activity:start': '2026-12-01', 'date:Last activity:is_datetime': 0 } },
    ]);
  });
  await t.test('a source with a newer commit wins', (caseT) => {
    const dir = workdir(caseT);
    const source = join(dir, 'source');
    mkdirSync(source);
    writeFileSync(join(source, 'README.md'), 'source\n');
    commitAll(source, '2026-12-04');
    const out = diff(caseT, { config: FULL, hubState, tasks, projects: withActivity('2026-11-20'), prepare: (hubDir) => commitAll(hubDir, '2026-12-01'), extra: ['--source', source] });
    assert.equal(out.changes[0].properties['date:Last activity:start'], '2026-12-04');
  });
  await t.test('not newer than the board', (caseT) => {
    const out = diff(caseT, { config: FULL, hubState, tasks, projects: withActivity('2026-12-01'), prepare: (hubDir) => commitAll(hubDir, '2026-12-01') });
    assert.deepEqual(out.changes, []);
  });
});

function report(t, extra = [], config = EN) {
  const dir = workdir(t);
  const tasks = [
    task(config, { name: 'Draft idea', project: PROJECT_A, status: 'Backlog', url: card(1) }),
    task(config, { name: 'Review result', project: PROJECT_A, status: 'To do', owner: 'Me', url: card(2) }),
    task(config, { name: 'Waiting on vendor', project: PROJECT_A, status: 'Blocked', url: card(3) }),
    task(config, { name: 'Shipped this week', project: PROJECT_A, status: 'Done', closed: '2026-12-03', url: card(4) }),
    task(config, { name: 'Shipped long ago', project: PROJECT_A, status: 'Done', closed: '2026-11-01', owner: 'Me', url: card(5) }),
    task(config, { name: 'Beta work', project: PROJECT_B, status: 'In progress', url: card(6) }),
  ];
  const projects = [project(config, 'alpha', PROJECT_A, 'alpha', 'Review the result'), project(config, 'beta', PROJECT_B)];
  const result = run([
    'report',
    '--config', put(dir, 'config.json', config),
    '--tasks', put(dir, 'tasks.json', { results: tasks }),
    '--projects', put(dir, 'projects.json', { results: projects }),
    '--today', '2026-12-05',
    ...extra,
  ]);
  return result;
}

test('report counts every project over the last 7 days by default', (t) => {
  const result = report(t);
  assert.equal(result.status, 0, result.stderr);
  const out = result.json;
  assert.deepEqual(out.period, { days: 7, from: '2026-11-28', to: '2026-12-05' });
  assert.deepEqual(out.projects.map((item) => item.name), ['alpha', 'beta']);
  const alpha = out.projects[0];
  assert.deepEqual(alpha.counts, { Backlog: 1, 'To do': 1, 'In progress': 0, Blocked: 1, Done: 2 });
  assert.equal(alpha.open, 3);
  assert.deepEqual(alpha.blocked, ['Waiting on vendor']);
  assert.deepEqual(alpha.waiting_on_person, ['Review result']);
  assert.deepEqual(alpha.closed_in_period, [{ name: 'Shipped this week', closed: '2026-12-03' }]);
  assert.equal(alpha.next_step, 'Review the result');
  assert.deepEqual(out.totals, { counts: { Backlog: 1, 'To do': 1, 'In progress': 1, Blocked: 1, Done: 2 }, open: 4, blocked: 1, waiting_on_person: 1, closed_in_period: 1 });
});

test('report counts discarded cards apart, never as open, and gives progress over the cards that close a project', (t) => {
  const dir = workdir(t);
  const marked = (fields) => ({ ...task(FULL, fields), 'Closes project': '__YES__' });
  const tasks = [
    marked({ name: 'Core done', project: PROJECT_A, status: 'Done', closed: '2026-12-01', url: card(1) }),
    marked({ name: 'Core dropped', project: PROJECT_A, status: 'Dropped', closed: '2026-12-02', url: card(2) }),
    marked({ name: 'Core open', project: PROJECT_A, status: 'To do', url: card(3) }),
    task(FULL, { name: 'Side quest', project: PROJECT_A, status: 'Backlog', url: card(4) }),
    task(FULL, { name: 'Beta work', project: PROJECT_B, status: 'In progress', url: card(5) }),
  ];
  const projects = [project(FULL, 'alpha', PROJECT_A), project(FULL, 'beta', PROJECT_B)];
  const result = run([
    'report',
    '--config', put(dir, 'config.json', FULL),
    '--tasks', put(dir, 'tasks.json', { results: tasks }),
    '--projects', put(dir, 'projects.json', { results: projects }),
    '--today', '2026-12-05',
  ]);
  assert.equal(result.status, 0, result.stderr);
  const [alpha, beta] = result.json.projects;
  assert.deepEqual(alpha.counts, { Backlog: 1, 'To do': 1, 'In progress': 0, Blocked: 0, Done: 1, Dropped: 1 });
  assert.equal(alpha.open, 2);
  assert.deepEqual(alpha.progress, { closed: 2, total: 3 });
  assert.equal(beta.progress, null);
  assert.equal(result.json.totals.open, 3);
});

test('report without the optional roles keeps its previous shape', (t) => {
  const result = report(t);
  assert.ok(!('progress' in result.json.projects[0]));
  assert.ok(!('Dropped' in result.json.totals.counts));
});

test('report narrows to one project and widens the period on request', (t) => {
  const result = report(t, ['--project', 'alpha', '--days', '60']);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(result.json.projects.map((item) => item.name), ['alpha']);
  assert.equal(result.json.projects[0].closed_in_period.length, 2);
  assert.equal(result.json.totals.closed_in_period, 2);
});

test('report names the projects it knows when the requested one does not exist', (t) => {
  const result = report(t, ['--project', 'missing']);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /no project named "missing".*alpha, beta/s);
});

function fetched(name, schema) {
  const state = JSON.stringify({ name, schema });
  return { metadata: { type: 'data_source' }, text: `<data-source url="collection://x">\n<data-source-state>\n${state}\n</data-source-state>\n</data-source>` };
}

const statusOptions = (names) => ({
  type: 'status',
  groups: { to_do: names.slice(0, 2).map((name) => ({ name })), in_progress: names.slice(2, 4).map((name) => ({ name })), complete: names.slice(4).map((name) => ({ name })) },
});

function schemas(statuses = ['Backlog', 'To do', 'In progress', 'Blocked', 'Done'], drop = []) {
  const tasks = {
    Name: { type: 'title' },
    Status: statusOptions(statuses),
    Project: { type: 'relation' },
    Spec: { type: 'text' },
    Plan: { type: 'text' },
    Closed: { type: 'date' },
    Type: { type: 'select', options: [{ name: 'Feature' }, { name: 'Bug' }] },
    Owner: { type: 'select', options: [{ name: 'Me' }, { name: 'Agent' }] },
  };
  for (const name of drop) delete tasks[name];
  const projects = { Name: { type: 'title' }, Hub: { type: 'text' }, 'Next step': { type: 'text' } };
  return { tasks: fetched('Tasks', tasks), projects: fetched('Projects', projects) };
}

function check(t, { tasks, projects }, config = EN) {
  const dir = workdir(t);
  return run([
    'check',
    '--config', put(dir, 'config.json', config),
    '--tasks-schema', put(dir, 'tasks-schema.json', tasks),
    '--projects-schema', put(dir, 'projects-schema.json', projects),
  ]);
}

test('check accepts a board that has everything the skill needs', (t) => {
  const result = check(t, schemas());
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(result.json, { ok: true, missing: [] });
});

test('check names the column and the state a board lacks, and exits 1', (t) => {
  const result = check(t, schemas(['Backlog', 'To do', 'In progress', 'On hold', 'Done'], ['Closed']));
  assert.equal(result.status, 1);
  assert.deepEqual(result.json, {
    ok: false,
    missing: [
      { base: 'tasks', role: 'closed', property: 'Closed', problem: 'property not found' },
      { base: 'tasks', role: 'status', property: 'Status', problem: 'option not found: Blocked' },
    ],
  });
});

test('check rejects a column of the wrong type', (t) => {
  const boards = schemas();
  boards.tasks = fetched('Tasks', { ...JSON.parse(boards.tasks.text.split('\n')[2]).schema, Closed: { type: 'text' } });
  const result = check(t, boards);
  assert.equal(result.status, 1);
  assert.deepEqual(result.json.missing, [{ base: 'tasks', role: 'closed', property: 'Closed', problem: 'expected type date, found text' }]);
});

test('check validates the optional roles only when the configuration names them', (t) => {
  const schemaOf = (fetchedBase) => JSON.parse(fetchedBase.text.split('\n')[2]).schema;
  const boards = schemas(['Backlog', 'To do', 'In progress', 'Blocked', 'Done', 'Dropped']);
  const good = {
    tasks: fetched('Tasks', { ...schemaOf(boards.tasks), Evidence: { type: 'text' }, 'Closes project': { type: 'checkbox' } }),
    projects: fetched('Projects', { ...schemaOf(boards.projects), 'Last activity': { type: 'date' } }),
  };
  assert.deepEqual(check(t, good, FULL).json, { ok: true, missing: [] });
  const bad = {
    tasks: fetched('Tasks', { ...schemaOf(schemas().tasks), Evidence: { type: 'text' }, 'Closes project': { type: 'text' } }),
    projects: schemas().projects,
  };
  const result = check(t, bad, FULL);
  assert.equal(result.status, 1);
  assert.deepEqual(result.json.missing, [
    { base: 'tasks', role: 'closes_project', property: 'Closes project', problem: 'expected type checkbox, found text' },
    { base: 'projects', role: 'last_activity', property: 'Last activity', problem: 'property not found' },
    { base: 'tasks', role: 'status', property: 'Status', problem: 'option not found: Dropped' },
  ]);
});

test('a config without a required key fails naming the key', (t) => {
  const dir = workdir(t);
  const broken = structuredClone(EN);
  delete broken.tasks.statuses.blocked;
  const result = run([
    'diff',
    '--config', put(dir, 'config.json', broken),
    '--hub', writeHub(dir, hub('alpha', [])),
    '--tasks', put(dir, 'tasks.json', { results: [] }),
    '--projects', put(dir, 'projects.json', { results: [] }),
  ]);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /tasks\.statuses\.blocked/);
});

test('an unknown command prints the usage and exits 2', () => {
  const result = run(['sync']);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /usage: board\.mjs \(check\|diff\|report\)/);
});

function skillFiles(dir = skillDir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? skillFiles(join(dir, entry.name)) : [join(dir, entry.name)],
  );
}

const skillText = () => readFileSync(join(skillDir, 'SKILL.md'), 'utf8');

test('the skill ships its mandatory files', () => {
  const names = skillFiles().map((file) => relative(skillDir, file)).sort();
  assert.deepEqual(names, [
    'CHANGELOG.md',
    'LICENSE',
    'RELEASE_NOTES.md',
    'SKILL.md',
    'references/board-contract.md',
    'references/notion-steps.md',
    'scripts/board.mjs',
  ]);
  assert.match(readFileSync(join(skillDir, 'CHANGELOG.md'), 'utf8'), /^## \[1\.0\.0\]/m);
  const notes = readFileSync(join(skillDir, 'RELEASE_NOTES.md'), 'utf8');
  assert.match(notes, /^# notion-project-board 1\.0\.0$/m);
  assert.match(notes, /skill\/notion-project-board\/v1\.0\.0/);
  assert.match(readFileSync(join(skillDir, 'LICENSE'), 'utf8'), /MIT License/);
});

test('the description routes on what a person types and stays inside the limits', () => {
  const header = skillText().match(/^---\nname: notion-project-board\ndescription: "([^"\n]+)"\n---\n/);
  assert.ok(header, 'name and a quoted one-line description');
  const [, description] = header;
  assert.ok(description.length <= 700, `description has ${description.length} characters`);
  assert.match(description, /Use when/);
  assert.match(description, /Not for/);
  for (const keyword of ['Notion', 'board', 'sync', 'status report', 'spec', 'plan']) {
    assert.ok(description.includes(keyword), `description names "${keyword}"`);
  }
});

test('every local link of the skill points to a file inside it', () => {
  const files = skillFiles().filter((file) => file.endsWith('.md'));
  let links = 0;
  for (const file of files) {
    for (const [, href] of readFileSync(file, 'utf8').matchAll(/\]\(([^)]+)\)/g)) {
      if (/^[a-z]+:\/\//i.test(href)) continue;
      const linked = resolve(file, '..', href.split('#', 1)[0]);
      assert.ok(!relative(skillDir, linked).startsWith('..'), `${href} stays inside the skill`);
      assert.ok(existsSync(linked), `${href} exists`);
      links++;
    }
  }
  assert.ok(links >= 2, 'both references are linked');
});

test('the skill carries no personal data, user path or board identifier', () => {
  const personal = /\/Users\/|\/home\/[a-z]|collection:\/\/[0-9a-f]{8}-|notion\.(?:so|com)\/(?:p\/)?[0-9a-f]{32}|[\w.+-]+@[\w-]+\.[a-z]{2,}|personal-lab/i;
  for (const file of skillFiles()) {
    const name = relative(skillDir, file);
    const content = readFileSync(file, 'utf8');
    assert.doesNotMatch(content, personal, name);
    if (!['LICENSE', 'RELEASE_NOTES.md'].includes(name)) assert.doesNotMatch(content, /tacuchi/i, name);
  }
});

test('the board contract defines both bases, the five states and the four views', () => {
  const contract = readFileSync(join(skillDir, 'references', 'board-contract.md'), 'utf8');
  for (const heading of ['## Tasks base', '## Projects base', '## States', '## Views', '## Configuration file']) {
    assert.ok(contract.includes(heading), heading);
  }
  for (const role of ['backlog', 'todo', 'in_progress', 'blocked', 'done']) assert.ok(contract.includes(`\`${role}\``), role);
  for (const view of ['Board by state', 'Board by project', 'Waiting on the person', 'Analysis']) assert.ok(contract.includes(view), view);
  assert.match(contract, /two-way relation/);
  const example = contract.match(/```json\n([\s\S]*?)\n```/);
  assert.ok(example, 'a JSON example of the configuration');
  const dir = mkdtempSync(join(tmpdir(), 'notion-project-board-config-'));
  try {
    const config = put(dir, 'config.json', example[1]);
    const empty = put(dir, 'rows.json', { results: [] });
    const result = run(['report', '--config', config, '--tasks', empty, '--projects', empty, '--today', '2026-12-05']);
    assert.equal(result.status, 0, result.stderr);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('SKILL.md binds every write to the diff output, one approval and honest failure reports', () => {
  const skill = skillText();
  assert.match(skill, /node "\$BOARD" diff --config "\$CONFIG"/);
  assert.match(skill, /node "\$BOARD" report --config "\$CONFIG"/);
  assert.match(skill, /node "\$BOARD" check --config "\$CONFIG"/);
  assert.match(skill, /one approval/i);
  assert.match(skill, /Without approval, write nothing/);
  assert.match(skill, /Never say the board is up to date/);
  assert.match(skill, /--hub "\$HUB"/);
  assert.ok(skill.split('\n').length <= 200, 'the body stays lean');
});

test('the skill tells the agent that a sync creates no card, how to pass sources and how to read without the query tool', () => {
  const skill = skillText();
  assert.match(skill, /never creates a card/);
  assert.match(skill, /without a card/i);
  assert.match(skill, /--source "FOLDER"/);
  assert.match(skill, /Without the query tool/);
  const steps = readFileSync(join(skillDir, 'references', 'notion-steps.md'), 'utf8');
  assert.match(steps, /\*\*Without the query tool\.\*\*/);
  assert.match(steps, /empty query, restricted to that data source/);
  const contract = readFileSync(join(skillDir, 'references', 'board-contract.md'), 'utf8');
  for (const role of ['discarded', 'evidence', 'closes_project', 'last_activity']) assert.ok(contract.includes(`\`${role}\``), role);
});
