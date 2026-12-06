#!/usr/bin/env node
// Computes what a Notion project board needs, from files. It never talks to Notion:
// the agent reads and writes through its Notion tools and hands the data to this script.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

const USAGE = `usage: board.mjs (check|diff|report) --config <file> ...
  check   --config <file> --tasks-schema <file> --projects-schema <file>
  diff    --config <file> --hub <folder> --tasks <file> --projects <file> [--name <hub name>] [--source <folder>]... [--today <YYYY-MM-DD>]
  report  --config <file> --tasks <file> --projects <file> [--project <name>] [--days <n>] [--today <YYYY-MM-DD>]`;

const ROLES = ['backlog', 'todo', 'in_progress', 'blocked', 'done'];
const RANK = { backlog: 0, todo: 1, in_progress: 2, done: 3 };
const REQUIRED = [
  'tasks.data_source',
  ...['name', 'status', 'project', 'spec', 'plan', 'closed'].map((key) => `tasks.properties.${key}`),
  ...ROLES.map((key) => `tasks.statuses.${key}`),
  'projects.data_source',
  ...['name', 'hub', 'next_step'].map((key) => `projects.properties.${key}`),
];

class UsageError extends Error {}

function fail(message) {
  throw new UsageError(message);
}

function parseArgs(argv) {
  const [command, ...rest] = argv;
  if (!['check', 'diff', 'report'].includes(command)) fail(USAGE);
  const flags = {};
  for (let i = 0; i < rest.length; i += 2) {
    const flag = rest[i];
    if (!flag.startsWith('--') || rest[i + 1] === undefined) fail(`expected "--flag value" pairs, got "${flag}"\n${USAGE}`);
    if (flag === '--source') flags.source = [...(flags.source ?? []), rest[i + 1]];
    else flags[flag.slice(2)] = rest[i + 1];
  }
  return { command, flags };
}

function need(flags, name) {
  if (!flags[name]) fail(`missing --${name}\n${USAGE}`);
  return flags[name];
}

function readJson(file, label) {
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch (error) {
    fail(`${label}: cannot read ${file} (${error.code})`);
  }
  try {
    return JSON.parse(text);
  } catch {
    fail(`${label}: ${file} is not JSON`);
  }
}

function readConfig(file) {
  const config = readJson(file, 'config');
  for (const path of REQUIRED) {
    const value = path.split('.').reduce((node, key) => node?.[key], config);
    if (typeof value !== 'string' || !value.trim()) fail(`config: ${path} must be a non-empty string, got ${JSON.stringify(value)}`);
  }
  return config;
}

function readRows(file, label) {
  const data = readJson(file, label);
  const rows = Array.isArray(data) ? data : data?.results;
  if (!Array.isArray(rows)) fail(`${label}: expected an array of rows or an object with "results", got ${typeof data}`);
  return rows;
}

const norm = (value) => String(value ?? '').trim().toLowerCase();
const numbers = (value) => (String(value ?? '').match(/\d+/g) ?? []).map(Number);
// A page is the same page with or without dashes in its id and with or without a query string.
const pageId = (url) => {
  const path = String(url ?? '').split(/[?#]/)[0].replaceAll('-', '');
  return path.match(/[0-9a-f]{32}(?![0-9a-f])/gi)?.pop()?.toLowerCase() ?? norm(path);
};

function relationIds(value) {
  let list = value;
  if (typeof value === 'string') {
    try {
      list = JSON.parse(value);
    } catch {
      list = value ? [value] : [];
    }
  }
  return (Array.isArray(list) ? list : []).map(pageId);
}

function findProject(config, projects, wanted) {
  const { name, hub } = config.projects.properties;
  const target = norm(wanted);
  return (
    projects.find((row) => norm(row[hub]).split('/').pop() === target) ??
    projects.find((row) => norm(row[name]) === target) ??
    null
  );
}

const rolesOf = (config) => (config.tasks.statuses.discarded ? [...ROLES, 'discarded'] : ROLES);
const closedRole = (role) => role === 'done' || role === 'discarded';
const checked = (value) => value === true || norm(value) === '__yes__';

function roleOf(config, statusName) {
  return rolesOf(config).find((role) => norm(config.tasks.statuses[role]) === norm(statusName)) ?? null;
}

function git(folder, args) {
  const result = spawnSync('git', ['-C', folder, ...args], { encoding: 'utf8' });
  return result.status === 0 ? result.stdout.trim() : '';
}

// The commit that wrote the plan's own done line; empty when the hub is not in git.
const closingCommit = (hubDir, planFile) => git(hubDir, ['log', '-1', '--format=%h', '-G', '^> Estado: done', '--', planFile]);
const lastCommitDay = (folder) => git(folder, ['log', '-1', '--format=%cs', '--', '.']);

// A hub is a folder that keeps numbered specs in docs/specs and numbered plans in docs/plans.
function numbered(dir, kind) {
  if (!existsSync(dir)) return [];
  const pattern = new RegExp(`^(\\d+)-${kind}(?:-(.+))?\\.md$`);
  return readdirSync(dir)
    .sort()
    .flatMap((file) => {
      const found = file.match(pattern);
      return found ? [{ number: found[1], slug: found[2] ?? '', file, text: readFileSync(join(dir, file), 'utf8') }] : [];
    });
}

function readHub(folder, name) {
  const specs = numbered(join(folder, 'docs', 'specs'), 'spec').map(({ number, slug, file, text }) => ({
    number,
    slug,
    file: `docs/specs/${file}`,
    // The status line of the front matter that opens the file; a spec without one is still a draft.
    status: text.match(/^---\n([\s\S]*?)\n---/)?.[1].match(/^status:\s*([\w-]+)/m)?.[1] ?? 'draft',
  }));
  const plans = numbered(join(folder, 'docs', 'plans'), 'plan').map(({ number, slug, file, text }) => ({
    number,
    slug,
    file: `docs/plans/${file}`,
    // The first state line is the plan's own; later ones belong to its phases.
    state: text.match(/^>\s*Estado:\s*([\w-]+)/m)?.[1] ?? 'open',
    spec: text.match(/^>\s*Derived from\s+\S*?(\d+)-spec/m)?.[1] ?? null,
    closed: text.match(/^>\s*Cierre:\s*(\d{4}-\d{2}-\d{2})/m)?.[1] ?? null,
  }));
  if (!existsSync(join(folder, 'docs', 'specs')) && !existsSync(join(folder, 'docs', 'plans'))) {
    fail(`hub: expected a folder with docs/specs or docs/plans, got ${folder}`);
  }
  return { name: name ?? basename(resolve(folder)), specs, plans };
}

function hubUnits(hub) {
  const plans = hub.plans.filter((plan) => plan.state !== 'abandoned');
  const specOf = (plan) => (plan.spec ? Number(plan.spec) : null);
  const closedOf = (list) => list.map((plan) => plan.closed).filter(Boolean).sort().pop() ?? null;
  const closingOf = (list) => [...list].sort((a, b) => String(a.closed ?? '').localeCompare(String(b.closed ?? '')) || Number(a.number) - Number(b.number)).pop();
  const units = [];
  for (const spec of hub.specs) {
    const own = plans.filter((plan) => specOf(plan) === Number(spec.number));
    const base = { spec: spec.number, plans: own.map((plan) => plan.number), slug: spec.slug, source: spec.file };
    if (spec.status === 'abandoned') {
      units.push({ ...base, role: null });
    } else if (own.length === 0) {
      units.push({ ...base, role: spec.status === 'ready-for-plan' ? 'todo' : 'backlog' });
    } else if (own.some((plan) => plan.state !== 'done')) {
      units.push({ ...base, role: 'in_progress' });
    } else {
      units.push({ ...base, role: 'done', closed: closedOf(own), closing: closingOf(own) });
    }
  }
  for (const plan of plans.filter((item) => specOf(item) === null)) {
    const done = plan.state === 'done';
    units.push({ spec: '', plans: [plan.number], slug: plan.slug, source: plan.file, role: done ? 'done' : 'in_progress', closed: done ? plan.closed : null, closing: done ? plan : null });
  }
  return units;
}

function diff(flags) {
  const config = readConfig(need(flags, 'config'));
  const hubDir = need(flags, 'hub');
  const hub = readHub(hubDir, flags.name);
  const hubName = hub.name;
  const tasks = readRows(need(flags, 'tasks'), 'tasks');
  const projects = readRows(need(flags, 'projects'), 'projects');
  const today = isoDay(flags.today ?? localToday(), '--today');
  const P = config.tasks.properties;
  const S = config.tasks.statuses;
  const PP = config.projects.properties;
  const project = findProject(config, projects, hubName);
  const cards = project ? tasks.filter((row) => relationIds(row[P.project]).includes(pageId(project.url))) : [];
  const changes = [];
  const notices = [];
  const untracked = [];
  const lastActivity = PP.last_activity ? [hubDir, ...(flags.source ?? [])].map(lastCommitDay).filter(Boolean).sort().pop() ?? null : null;
  const activityKeys = { [`date:${PP.last_activity}:start`]: lastActivity, [`date:${PP.last_activity}:is_datetime`]: 0 };
  if (!project) {
    const properties = { [PP.name]: hubName, [PP.hub]: hubName };
    if (lastActivity) Object.assign(properties, activityKeys);
    changes.push({ kind: 'create_project', properties });
  }
  const units = hubUnits(hub);
  for (const unit of units) {
    const matches = cards.filter((row) =>
      unit.spec
        ? numbers(row[P.spec])[0] === Number(unit.spec)
        : numbers(row[P.spec]).length === 0 && numbers(row[P.plan]).includes(Number(unit.plans[0])),
    );
    const [row, ...extra] = matches;
    const notice = (kind, target) => notices.push({ kind, url: target.url, name: target[P.name], board: target[P.status], hub: unit.role ? S[unit.role] : null });
    if (unit.role === null) {
      if (!row || closedRole(roleOf(config, row[P.status]))) continue;
      if (!S.discarded) notice('abandoned', row);
      else {
        const properties = { [P.status]: S.discarded, [`date:${P.closed}:start`]: today, [`date:${P.closed}:is_datetime`]: 0 };
        changes.push({ kind: 'update_card', url: row.url, name: row[P.name], from: row[P.status], to: S.discarded, properties });
      }
      continue;
    }
    if (!row) {
      if (unit.role !== 'done') untracked.push({ spec: unit.spec, plans: unit.plans, slug: unit.slug, source: unit.source, status: S[unit.role] });
      continue;
    }
    for (const duplicate of extra) notice('duplicate', duplicate);
    const boardRole = roleOf(config, row[P.status]);
    const properties = {};
    let moved = false;
    if (boardRole === null) notice('unknown_status', row);
    else if (boardRole === 'discarded') notice('discarded', row);
    else if (boardRole === 'blocked') notice('blocked', row);
    else if (RANK[unit.role] > RANK[boardRole]) {
      properties[P.status] = S[unit.role];
      moved = true;
    } else if (RANK[unit.role] < RANK[boardRole]) notice('ahead', row);
    if (unit.spec) {
      const missing = unit.plans.filter((number) => !numbers(row[P.plan]).includes(Number(number)));
      if (missing.length) properties[P.plan] = [String(row[P.plan] ?? '').trim(), ...missing].filter(Boolean).join(', ');
    }
    const reachesDone = unit.role === 'done' && (moved || boardRole === 'done');
    if (reachesDone && unit.closed && !row[`date:${P.closed}:start`]) {
      properties[`date:${P.closed}:start`] = unit.closed;
      properties[`date:${P.closed}:is_datetime`] = 0;
    }
    if (reachesDone && P.evidence && unit.closing && !String(row[P.evidence] ?? '').trim()) {
      const commit = closingCommit(hubDir, unit.closing.file);
      properties[P.evidence] = commit ? `plan ${unit.closing.number} · commit ${commit}` : `plan ${unit.closing.number}`;
    }
    if (Object.keys(properties).length === 0) continue;
    const change = { kind: 'update_card', url: row.url, name: row[P.name] };
    if (moved) Object.assign(change, { from: row[P.status], to: S[unit.role] });
    changes.push({ ...change, properties });
  }
  if (project && lastActivity && lastActivity > String(project[`date:${PP.last_activity}:start`] ?? '').slice(0, 10)) {
    changes.push({ kind: 'update_project', url: project.url, name: project[PP.name], properties: activityKeys });
  }
  const pending = units
    .filter((unit) => unit.role && unit.role !== 'done')
    .sort((a, b) => RANK[b.role] - RANK[a.role] || Number(a.spec || a.plans[0]) - Number(b.spec || b.plans[0]))
    .map((unit) => ({ spec: unit.spec, plans: unit.plans, slug: unit.slug, status: S[unit.role] }));
  return {
    hub: hubName,
    project: project ? { url: project.url, name: project[PP.name] } : null,
    next_step: project ? String(project[PP.next_step] ?? '') : '',
    changes,
    notices,
    untracked,
    pending,
  };
}

function isoDay(value, label) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) fail(`${label}: expected YYYY-MM-DD, got "${value}"`);
  return value;
}

function localToday() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
}

function report(flags) {
  const config = readConfig(need(flags, 'config'));
  const tasks = readRows(need(flags, 'tasks'), 'tasks');
  const projects = readRows(need(flags, 'projects'), 'projects');
  const days = Number(flags.days ?? 7);
  if (!Number.isInteger(days) || days < 1) fail(`--days: expected a positive integer, got "${flags.days}"`);
  const to = isoDay(flags.today ?? localToday(), '--today');
  const from = new Date(Date.parse(to) - days * 86400000).toISOString().slice(0, 10);
  const P = config.tasks.properties;
  const S = config.tasks.statuses;
  const nameOf = (row) => row[config.projects.properties.name];
  let selected = projects;
  if (flags.project) {
    const found = findProject(config, projects, flags.project);
    if (!found) fail(`no project named "${flags.project}"; known projects: ${projects.map(nameOf).join(', ')}`);
    selected = [found];
  }
  const emptyCounts = () => Object.fromEntries(rolesOf(config).map((role) => [S[role], 0]));
  const totals = { counts: emptyCounts(), open: 0, blocked: 0, waiting_on_person: 0, closed_in_period: 0 };
  const summarize = (name, url, nextStep, rows) => {
    const entry = { name, url, next_step: nextStep, counts: emptyCounts(), open: 0, blocked: [], waiting_on_person: [], closed_in_period: [] };
    const progress = { closed: 0, total: 0 };
    for (const row of rows) {
      const role = roleOf(config, row[P.status]);
      const key = role ? S[role] : String(row[P.status] ?? '');
      entry.counts[key] = (entry.counts[key] ?? 0) + 1;
      totals.counts[key] = (totals.counts[key] ?? 0) + 1;
      if (!closedRole(role)) entry.open += 1;
      if (P.closes_project && checked(row[P.closes_project])) {
        progress.total += 1;
        if (closedRole(role)) progress.closed += 1;
      }
      if (role === 'blocked') entry.blocked.push(row[P.name]);
      if (!closedRole(role) && config.tasks.person && P.owner && row[P.owner] === config.tasks.person) entry.waiting_on_person.push(row[P.name]);
      const closed = String(row[`date:${P.closed}:start`] ?? '').slice(0, 10);
      if (role === 'done' && closed && closed >= from && closed <= to) entry.closed_in_period.push({ name: row[P.name], closed });
    }
    if (P.closes_project) entry.progress = progress.total ? progress : null;
    totals.open += entry.open;
    for (const key of ['blocked', 'waiting_on_person', 'closed_in_period']) totals[key] += entry[key].length;
    return entry;
  };
  const byProject = new Map();
  const loose = [];
  for (const row of tasks) {
    const [id] = relationIds(row[P.project]);
    if (!id) loose.push(row);
    else byProject.set(id, [...(byProject.get(id) ?? []), row]);
  }
  const entries = [];
  for (const row of selected) {
    const rows = byProject.get(pageId(row.url)) ?? [];
    if (rows.length === 0 && !flags.project) continue;
    entries.push(summarize(nameOf(row), row.url, String(row[config.projects.properties.next_step] ?? ''), rows));
  }
  if (!flags.project && loose.length) entries.push(summarize(null, null, '', loose));
  return { period: { days, from, to }, projects: entries, totals };
}

function readSchema(file, label) {
  let data = readJson(file, label);
  if (typeof data?.text === 'string') {
    const state = data.text.match(/<data-source-state>\s*([\s\S]*?)\s*<\/data-source-state>/);
    try {
      data = JSON.parse(state?.[1] ?? '');
    } catch {
      fail(`${label}: expected the saved result of fetching a data source, with a <data-source-state> block`);
    }
  }
  const schema = data?.schema ?? data;
  if (!schema || typeof schema !== 'object' || Array.isArray(schema)) fail(`${label}: expected a schema object keyed by property name`);
  return schema;
}

function optionNames(property) {
  const grouped = Object.values(property.groups ?? {}).flat();
  return [...grouped, ...(property.options ?? [])].map((option) => option.name);
}

function check(flags) {
  const config = readConfig(need(flags, 'config'));
  const schemas = {
    tasks: readSchema(need(flags, 'tasks-schema'), 'tasks-schema'),
    projects: readSchema(need(flags, 'projects-schema'), 'projects-schema'),
  };
  const expected = {
    // type, owner, evidence, closes_project and last_activity are optional: checked only when configured.
    tasks: { name: ['title'], status: ['status', 'select'], project: ['relation'], spec: ['text'], plan: ['text'], closed: ['date'], type: ['select'], owner: ['select'], evidence: ['text'], closes_project: ['checkbox'] },
    projects: { name: ['title'], hub: ['text'], next_step: ['text'], last_activity: ['date'] },
  };
  const missing = [];
  for (const [base, roles] of Object.entries(expected)) {
    for (const [role, types] of Object.entries(roles)) {
      const property = config[base].properties[role];
      if (!property) continue;
      const found = schemas[base][property];
      if (!found) missing.push({ base, role, property, problem: 'property not found' });
      else if (!types.includes(found.type)) missing.push({ base, role, property, problem: `expected type ${types.join(' or ')}, found ${found.type}` });
    }
  }
  const options = (role, wanted) => {
    const property = config.tasks.properties[role];
    const found = property && schemas.tasks[property];
    if (!found || missing.some((item) => item.base === 'tasks' && item.role === role)) return;
    const names = optionNames(found).map(norm);
    for (const name of wanted.filter(Boolean)) {
      if (!names.includes(norm(name))) missing.push({ base: 'tasks', role, property, problem: `option not found: ${name}` });
    }
  };
  options('status', rolesOf(config).map((role) => config.tasks.statuses[role]));
  options('owner', [config.tasks.person]);
  return { ok: missing.length === 0, missing };
}

try {
  const { command, flags } = parseArgs(process.argv.slice(2));
  const result = { check, diff, report }[command](flags);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  process.exitCode = command === 'check' && !result.ok ? 1 : 0;
} catch (error) {
  if (!(error instanceof UsageError)) throw error;
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 2;
}
