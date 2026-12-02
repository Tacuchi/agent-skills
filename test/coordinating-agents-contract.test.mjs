import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join, relative, resolve } from 'node:path';
import test from 'node:test';

const root = resolve(import.meta.dirname, '..');
const offer = join(root, 'skills', 'orchestration', 'coordinating-agents');
const skill = readFileSync(join(offer, 'SKILL.md'), 'utf8');
const adapters = ['agentsroom.md', 'dorothy.md', 'herdr.md', 'orca.md', 'paradev.md', 't3code.md', 'teamctl.md'];
const references = [...adapters, 'agent-types.md', 'examples.md'].sort();
const reference = (name) => readFileSync(join(offer, 'references', name), 'utf8');
const HARNESS = /\baw\b|\.workflow\/|agent-workflow|scratchpad|\/Users\/|w\d+:p\w+|OPENCODE_CONFIG/i;

test('an isolated install keeps identity, license, history, adapters and standalone scope', (t) => {
  const fixture = mkdtempSync(join(tmpdir(), 'coordinating-agents-only-'));
  t.after(() => rmSync(fixture, { recursive: true, force: true }));
  const target = join(fixture, 'skills', 'coordinating-agents');
  cpSync(offer, target, { recursive: true });
  assert.deepEqual(readdirSync(join(fixture, 'skills')), ['coordinating-agents']);
  assert.match(skill, /^---\nname: coordinating-agents\ndescription: "[^"]+"\n---/);
  assert.match(skill, /interface is unavailable.*missing access.*remains unverified/);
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
  assert.match(readFileSync(join(target, 'CHANGELOG.md'), 'utf8'), /## \[1\.0\.0\][\s\S]*herdr-coordination/);
  const version = /^## \[(\d+\.\d+\.\d+)\]/m.exec(readFileSync(join(target, 'CHANGELOG.md'), 'utf8'))[1];
  assert.ok(readFileSync(join(target, 'RELEASE_NOTES.md'), 'utf8').includes(`skill/coordinating-agents/v${version}`));
});

const stateActions = Object.fromEntries(
  [...skill.matchAll(/^\| `(working|blocked|idle|done|unknown)` \| ([^|]+) \|$/gm)]
    .map(([, state, action]) => [state, action]),
);

test('observable worker states preserve the pending assignment until evidence is checked', () => {
  assert.deepEqual(Object.keys(stateActions).sort(), ['blocked', 'done', 'idle', 'unknown', 'working']);
  assert.match(stateActions.working, /wake or wait/);
  assert.match(stateActions.blocked, /reserved choice.*person.*wait/);
  assert.match(stateActions.idle, /question, error or result.*belongs to this task/);
  assert.match(stateActions.done, /Verify.*deliverable.*tests/);
  assert.match(stateActions.unknown, /identity, receipt and liveness.*unverified/);
});

test('an accepted send showing the previous task leaves receipt uncertain', () => {
  assert.match(skill, /accepted send with the previous task still displayed is an uncertain delivery/);
  assert.match(skill, /durable request ID or inspect the original handle before retrying/);
  assert.match(reference('orca.md'), /input_accepted.*turn_started.*--retry-request/);
});

test('a blocked launch keeps the exact authorization attached to the request', () => {
  assert.match(skill, /natural-language request to orchestrate has no automatic grant/);
  assert.match(skill, /human.*worker's interface/);
  assert.match(skill, /do not hand the decision to the blocked worker\. Without an answer, keep the block/);
  assert.match(skill, /answer to one request does not carry over to another/);
  assert.match(skill, /recommendation as its opinion, never as the person's choice/);
  assert.match(reference('examples.md'), /General authorization:.*publication is reserved/);
  const dorothy = reference('dorothy.md');
  assert.match(dorothy, /skipPermissions: false.*start_agent.*skipPermissions: true/);
  assert.match(dorothy, /idle, completed or errored.*starts work with skipped permissions/);
  assert.match(dorothy, /permission-preserving launch path or leave startup to the person/);
  assert.ok(!dorothy.includes('pollIntervalSeconds'));
});

test('split timeout and restart recover the original worker before another action', () => {
  assert.match(skill, /timed-out split.*List the layout before retrying/);
  assert.match(skill, /Match the worker's handle, checkout and last received instruction/);
  assert.match(skill, /only the verified current instance/);
  assert.match(reference('orca.md'), /--retry-split <leafId>/);
  assert.match(reference('agentsroom.md'), /heldReason.*startsByItself/);
});

test('adapter instructions identify their control surfaces and decision evidence', () => {
  for (const name of adapters) {
    const adapter = reference(name);
    for (const state of ['working', 'blocked', 'idle', 'done', 'unknown']) {
      assert.ok(adapter.includes('`' + state + '`'), name + ': ' + state);
    }
    assert.match(adapter, /2026-12-02/, name);
  }
  const required = {
    'herdr.md': ['HC_TERMINAL_ID', 'HERDR_ENV', '--no-daemon', 'first_message.sent', 'hc wait --children', 'reason: message', 'herdr.space', '--direction right'],
    'orca.md': ['--environment local', 'worker-read --dispatch', '--retry-of', '--screen', 'wait.satisfied', '--retry-launch', 'control bytes'],
    'paradev.md': ['compatibility alias', 'terminals read --workspace', 'panes equalize --workspace', '--terminal <t>', '--local'],
    'agentsroom.md': ['accountProfileId', 'reasoningEffort', 'useWorktree', 'worktreeBranch', 'cardId', 'step'],
    't3code.md': ['--option id=value', 'reasoningEffort=high', 'native subagents', 'delegate_task', 'supported channel'],
    'teamctl.md': ['--ro', '--fresh', 'recovery copy', 'OpenCode'],
    'agent-types.md': ['--no-daemon', 'codex debug models --bundled', 'session-only', 'agy models'],
  };
  for (const [name, fragments] of Object.entries(required)) {
    for (const fragment of fragments) assert.ok(reference(name).includes(fragment), name + ': ' + fragment);
  }
});

test('a worker leaves an explicitly requested commit for its master', () => {
  assert.match(skill, /workers on the non-committing path/);
  assert.match(skill, /explicitly requested a commit.*master makes it itself after verifying.*only the paths of this work.*profile forbids commits/);
  assert.match(skill, /every other proposed commit for approval at the end/);
  assert.match(skill, /Push, tag, publish and release each require/);
});

test('the supervision package cannot persist a broad window-control grant', () => {
  const { needs } = JSON.parse(readFileSync(join(offer, 'permissions.json'), 'utf8'));
  const appNeeds = needs.filter(need => need.prefixes?.some(prefix => prefix.startsWith('herdr-app')));
  assert.deepEqual(appNeeds.map(need => [need.tier, need.prefixes]), [
    ['low', ['herdr-app --skill', 'herdr-app commands', 'herdr-app ls', 'herdr-app status']],
    ['high', ['herdr-app do tab.new', 'herdr-app do pane.split', 'herdr-app do tab.select', 'herdr-app do layout.resize']],
  ]);
});

test('fixtures of eight host families acquire only coordinating-agents and read its metadata without a harness', (t) => {
  const fixture = mkdtempSync(join(tmpdir(), 'coordinating-agents-host-matrix-'));
  t.after(() => rmSync(fixture, { recursive: true, force: true }));
  const hosts = new Map([
    ['claude', '.claude/skills'], ['codex', '.codex/skills'], ['warp', '.warp/skills'],
    ['oz', '.agents/skills'], ['gemini/agy', '.gemini/skills'], ['opencode', '.agents/skills'],
    ['crush', '.config/crush/skills'], ['kimi', '.kimi-code/skills'],
  ]);
  for (const [host, location] of hosts) {
    const skills = join(fixture, host, location);
    const target = join(skills, 'coordinating-agents');
    mkdirSync(skills, { recursive: true });
    cpSync(offer, target, { recursive: true });
    assert.deepEqual(readdirSync(skills), ['coordinating-agents'], `${host}: no sibling offers`);
    const installed = readFileSync(join(target, 'SKILL.md'), 'utf8');
    assert.match(installed, /^name: coordinating-agents$/m, `${host}: selection by name`);
    assert.match(installed, /^description: .*Use when.*dispatch, monitor, coordinate, answer or recover.*Not for choosing/m, `${host}: selection by description`);
    assert.deepEqual(readdirSync(join(target, 'references')).sort(), references, `${host}: references travel with the skill`);
    assert.doesNotMatch(installed, HARNESS);
  }
});
