import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';

const scripts = resolve(import.meta.dirname, '..', 'skills', 'agents', 'creating-tools', 'scripts');

function workspace(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'creating-tools-runs-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const run = (script, ...args) => spawnSync(process.execPath, [join(scripts, script), ...args], { cwd, encoding: 'utf8' });
  return { cwd, run };
}

test('the scaffolder keeps run logs and outputs out of git', (t) => {
  const { cwd, run } = workspace(t);
  assert.equal(run('scaffold-tool.mjs', 'demo').status, 0);
  const ignore = readFileSync(join(cwd, 'docs', 'tools', 'demo', '.gitignore'), 'utf8');
  assert.match(ignore, /^runs\/$/m);
  assert.match(ignore, /^output\/$/m);
});

test('two back-to-back runs never share a run folder', (t) => {
  const { cwd, run } = workspace(t);
  assert.equal(run('scaffold-tool.mjs', 'demo').status, 0);
  const first = run('record-run.mjs', 'demo', '--', process.execPath, '-e', 'console.log("first")');
  const second = run('record-run.mjs', 'demo', '--', process.execPath, '-e', 'console.log("second")');
  assert.equal(first.status, 0, first.stderr);
  assert.equal(second.status, 0, second.stderr);
  const runsDir = join(cwd, 'docs', 'tools', 'demo', 'runs');
  const runs = readdirSync(runsDir).sort();
  assert.equal(runs.length, 2, `two folders: ${runs.join(', ')}`);
  for (const name of runs) assert.match(name, /^\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}-\d{3}(?:-\d+)?$/);
  const logs = runs.map((name) => readFileSync(join(runsDir, name, 'run.log'), 'utf8').trim()).sort();
  assert.deepEqual(logs, ['first', 'second']);
  assert.match(second.stderr, /run\.log/, 'the last message names the log');
  assert.ok(existsSync(join(runsDir, runs[0], 'output')));
});
