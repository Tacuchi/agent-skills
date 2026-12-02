import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join, relative, resolve } from 'node:path';
import test from 'node:test';

const root = resolve(import.meta.dirname, '..');
const offer = join(root, 'skills', 'orchestration', 'master');
const skill = readFileSync(join(offer, 'SKILL.md'), 'utf8');
const references = ['launch.md', 'layouts.md', 'profile.md'];
const reference = (name) => readFileSync(join(offer, 'references', name), 'utf8');
const HARNESS = /\baw\b|\.workflow\/|agent-workflow|scratchpad|\/Users\/|w\d+:p\w+|OPENCODE_CONFIG|\bQTC\b/i;

test('an isolated install keeps identity, license, history and references', (t) => {
  const fixture = mkdtempSync(join(tmpdir(), 'master-only-'));
  t.after(() => rmSync(fixture, { recursive: true, force: true }));
  const target = join(fixture, 'skills', 'master');
  cpSync(offer, target, { recursive: true });
  assert.deepEqual(readdirSync(join(fixture, 'skills')), ['master']);
  assert.match(skill, /^---\nname: master\ndescription: "[^"]+"\n---/);
  assert.deepEqual(readdirSync(join(target, 'references')).sort(), references);
  for (const [, href] of skill.matchAll(/\]\(([^)]+)\)/g)) {
    const linked = resolve(target, href);
    const within = relative(target, linked);
    assert.ok(!isAbsolute(href) && within && !within.startsWith('..'), `link inside the offer: ${href}`);
    assert.ok(existsSync(linked), `existing link: ${href}`);
  }
  for (const name of references) assert.ok(skill.includes(`](references/${name})`), `${name}: reachable from SKILL.md`);
  for (const text of [skill, ...references.map(reference)]) assert.doesNotMatch(text, HARNESS);
  assert.match(readFileSync(join(target, 'LICENSE'), 'utf8'), /MIT License[\s\S]*Tacuchi/);
  const version = /^## \[(\d+\.\d+\.\d+)\]/m.exec(readFileSync(join(target, 'CHANGELOG.md'), 'utf8'))[1];
  const notes = readFileSync(join(target, 'RELEASE_NOTES.md'), 'utf8');
  assert.match(notes, new RegExp(`^# master ${version.replaceAll('.', '\\.')}$`, 'm'));
  assert.ok(notes.includes(`skill/master/v${version}`));
});

const description = /^description: "([^"]+)"$/m.exec(skill)[1];
const authority = skill.split('## Establish launch authority')[1].split('\n## ')[0];
const launch = reference('launch.md');
const layouts = reference('layouts.md');

test('literal and natural-language requests have different authority', () => {
  assert.ok(description.length >= 400 && description.length <= 600);
  assert.match(description, /Use when.*\/master.*\$master.*orchestrate/);
  assert.match(description, /Not for a git master branch, nor for supervising workers someone else launched, which the `coordinating-agents` skill covers/);
  assert.doesNotMatch(description, /[<>]|run-scoped effects described below/);
  assert.match(authority, /literal `\/master` or `\$master`.*appended to a command/);
  assert.match(authority, /natural-language request[\s\S]*?Ask the person about each reserved effect/);
  assert.match(authority, /quoted invocation.*grants no authority/);
});

test('read-only and profile-limited launches exclude the unrestricted fallback', () => {
  assert.match(authority, /read-only task or a profile with `Unrestricted launch: no`.*never pass a permission-skipping flag/);
  assert.match(authority, /lacks a suitable narrower mode.*environment can contain the worker/);
  assert.match(authority, /exact task folder named in the invocation.*different folder.*--add-dir.*person's decision/);
  assert.match(launch, /--permission-mode auto/);
  assert.match(launch, /--sandbox read-only/);
  assert.match(launch, /another repo.*separate trust dialog|separate trust dialog.*another repo/);
});

test('a requested commit belongs to the master and stays within verified task paths', () => {
  assert.match(authority, /explicitly requested a commit.*master makes that commit itself after verifying the evidence.*only the paths of this work/);
  assert.match(authority, /profile prohibition on commits wins/);
  assert.match(authority, /every other proposed commit.*approval at the end/i);
  assert.match(authority, /Push, tag, publish and release each require the person's decision every time/);
});

test('a fresh account-specific reading is required above the weekly floor', () => {
  for (const field of ['openusage.limits.v2', 'providers', 'stale', 'fetchedAt', 'remaining', 'available']) {
    assert.ok(launch.includes(field), field);
  }
  assert.match(launch, /ambiguous.*stale.*missing.*exits 4/);
  assert.match(launch, /Exactly 15% is ineligible/);
  assert.match(launch, /--force.*does nothing/);
  assert.match(launch, /--no-daemon.*including in templates/);
  assert.match(launch, /codex debug models --bundled/);
  assert.match(launch, /agy models.*exact variant IDs/);
  assert.match(skill, /profile's model ID.*own catalog.*Tell the person when they differ/);
});

test('each worker surface has a usable handoff and evidence path', () => {
  for (const surface of ['Visible terminal', 'Structured worker or thread', 'Hidden or native subagent']) {
    assert.ok(skill.includes('| ' + surface + ' |'), surface);
  }
  for (const field of ['Task:', 'Folder and write limits:', 'Done when:', 'Limits:', 'Report:']) {
    assert.ok(skill.includes(field), field);
  }
  assert.match(skill, /more than one reading; if it does, ask the master/);
  assert.match(skill, /write the report.*before signaling.*bounded shell loop/i);
  assert.match(skill, /Check each deliverable, test or build in the authorized checkout/);
  assert.match(layouts, /120 × 40.*unmeasured.*when the tab is shown/);
  assert.match(layouts, /no master-child relationship.*hc wait --children/);
  assert.match(layouts, /close it and cut a fresh pane/);
});

test('persistent grants separate inspection from the four layout effects', () => {
  const { needs } = JSON.parse(readFileSync(join(offer, 'permissions.json'), 'utf8'));
  const windowRead = needs.find(need => need.id === 'herdr-window');
  const layout = needs.find(need => need.id === 'herdr-layout');
  assert.equal(windowRead.tier, 'low');
  assert.deepEqual(windowRead.prefixes, ['herdr-app --skill', 'herdr-app commands', 'herdr-app ls', 'herdr-app status']);
  assert.equal(layout.tier, 'high');
  assert.deepEqual(layout.prefixes, ['herdr-app do tab.new', 'herdr-app do pane.split', 'herdr-app do tab.select', 'herdr-app do layout.resize']);
  const commands = needs.flatMap(need => need.prefixes ?? []);
  assert.ok(!commands.some(prefix => prefix.startsWith('curl') || prefix === 'herdr-app do'));
  assert.ok(!commands.some(prefix => /\.close$|\.kill$|terminal\.open$/.test(prefix)));
});

test('the rules a run needs survive the shorter body', () => {
  for (const variable of ['HC_TERMINAL_ID', 'ORCA_TERMINAL_HANDLE', 'SUPERSET_TERMINAL_ID', 'AGENTSROOM_AGENT_ID', 'orchestrator_capabilities']) {
    assert.ok(skill.includes(variable), `detects the host by ${variable}`);
  }
  assert.match(skill, /Never split, send to or close your own pane/);
  assert.match(skill, /in the CLI's own list before launching; never guess an ID/);
  assert.match(skill, /fails the same check twice, stop it and relaunch that part.*do the part yourself or ask the person/);
  assert.match(skill, /reviewer to refute what the change promises with concrete inputs/);
  assert.match(skill, /died or returned nothing produced no result.*reviewer that never ran is not a clean review/);
  assert.match(skill, /save only after the person picks save/);
  for (const field of ['Master:', 'Mode: solo | delegated', 'Quota:', 'For you:']) assert.ok(skill.includes(field), field);
});

test("every agents' tab ends even with the layout for its agent count", () => {
  const placement = layouts.split('## Why these layouts')[0];
  const rows = Object.fromEntries([...placement.matchAll(/^\| (\d(?: to \d)?) \| ([^|]+) \|$/gm)].map(([, count, layout]) => [count, layout.trim()]));
  assert.deepEqual(Object.keys(rows), ['1', '2', '3', '4', '5 to 8']);
  assert.match(rows['3'], /two panes on top, one full-width pane below/);
  assert.match(rows['5 to 8'], /3\+2, 3\+3, 4\+3, 4\+4/);
  assert.match(layouts, /Never cut three columns: halving leaves 50\/25\/25/);
  assert.match(layouts, /Every agents' tab ends even.*measured before any agent starts/);
  assert.match(layouts, /Your own tab stays whole: never split it/);
  assert.match(reference('profile.md'), /\[date\] · \[agent\] \[model\] \[effort\] · \[kind of work\] -> \[outcome\] · evidence/);
  assert.match(reference('profile.md'), /Write only after the person chooses save/);
});
