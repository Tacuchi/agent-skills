import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import test from 'node:test';

const root = resolve(import.meta.dirname, '..');
const skillDir = join(root, 'skills', 'engineering', 'exploring-ideas');

const skill = () => readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
const description = () => JSON.parse(/^description: (.+)$/m.exec(skill())[1]);

function filesOf(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? filesOf(join(dir, entry.name)) : [join(dir, entry.name)]);
}

// The text under one heading, up to the next heading of the same or a higher level.
function section(title) {
  const lines = skill().split('\n');
  const start = lines.findIndex((line) => /^#{2,3} /.test(line) && line.replace(/^#+ /, '') === title);
  assert.notEqual(start, -1, `section "${title}" exists`);
  const level = lines[start].match(/^#+/)[0].length;
  const length = lines.slice(start + 1).findIndex((line) => /^#{1,3} /.test(line) && line.match(/^#+/)[0].length <= level);
  return lines.slice(start + 1, length === -1 ? undefined : start + 1 + length).join('\n');
}

test('the skill folder holds the skill, its template and its release files, and no script', () => {
  const files = filesOf(skillDir).map((file) => relative(skillDir, file)).sort();
  assert.deepEqual(files, ['CHANGELOG.md', 'LICENSE', 'RELEASE_NOTES.md', 'SKILL.md', 'assets/research-template.md']);
});

test('the description triggers on exploration phrases in English and Spanish and yields to adjacent work', () => {
  const text = description();
  assert.match(text, /^Explores an idea before anyone commits to it/);
  for (const phrase of ['explore this idea', 'is it worth', 'exploremos', 'investiguemos', 'dime si conviene', 'vale la pena']) {
    assert.ok(text.includes(phrase), `trigger phrase: ${phrase}`);
  }
  // The scope clause sits before the trigger phrases: a host that shortens descriptions cuts the tail.
  const scope = /Not for ([^.]+)\./.exec(text)?.[1] ?? '';
  assert.ok(text.indexOf('Not for') < text.indexOf('Use when'), 'the scope clause comes before the triggers');
  for (const yielded of [/writing a spec or a requirement/, /diagnosing a failure/, /decision already taken/, /already decided to (?:make|build)/]) {
    assert.match(scope, yielded);
  }
});

test('step 1 restates the idea, asks why first when it is missing, and names the question in one line', () => {
  const frame = section('1. Frame');
  assert.match(frame, /Restate the idea in your own words/);
  assert.match(frame, /did not say why[^\n]*ask that first[^\n]*before anything else/);
  assert.match(frame, /question this exploration must decide, in one line/);
  assert.ok(skill().indexOf('## 1. Frame') < skill().indexOf('## 2. Look before asking'), 'framing comes before reading');
});

test('step 2 reads before asking, says what it read, stops on three conditions and asks before using the web', () => {
  const look = section('2. Look before asking');
  assert.match(look, /before you ask the person anything/);
  assert.match(look, /say what you looked at/);
  const stops = /Stop reading when one of these holds:\n((?:- .+\n?)+)/.exec(look)?.[1].trim().split('\n') ?? [];
  assert.equal(stops.length, 3, 'three stop conditions');
  assert.match(stops[0], /the evidence answers the question/);
  assert.match(stops[1], /running code or a remote environment/);
  assert.match(stops[2], /how to build/);
  assert.match(look, /web only after the person allows it for this exploration/);
  assert.match(look, /cite every page you use/);
});

test('the exploration is read-only for the agent and its subagents, apart from the research document', () => {
  const limits = section('Limits');
  assert.match(limits, /you and the subagents you start change no file other than the research document/);
  assert.match(limits, /write to no database/);
  assert.match(limits, /run nothing against an environment/);
  assert.match(section('3. Read in parallel'), /read-only subagent/);
});

test('step 5 weighs two or three options, recommends one with its reason and names its most likely failure', () => {
  const weigh = section('5. Weigh the options');
  assert.match(weigh, /two or three real options, each with what it gains and what it costs/i);
  assert.match(weigh, /Recommend one, with the reason/);
  assert.match(weigh, /assume the recommended option failed and name the most likely cause/);
});

test('step 6 is skipped without a screen, asks which tool or none, says where data goes and uses invented data', () => {
  const design = section('6. Design (only when the idea changes a screen)');
  assert.match(design, /Skip this step when the idea changes no screen/);
  assert.match(design, /which one to use, or none/);
  assert.match(design, /where it sends/);
  assert.match(design, /invented sample data/);
});

test('the conclusion carries its five parts', () => {
  const conclusion = section('Conclusion');
  for (const part of ['findings', 'options', 'recommendation', 'what could fail', 'what is still open']) {
    assert.ok(conclusion.includes(part), `conclusion part: ${part}`);
  }
});

test('the document takes the next free number, updates a topic that has one, defers to the repository and needs a repository', () => {
  const document = section('Document');
  assert.match(document, /Outside a repository, write no file: the conclusion in the conversation is the deliverable/);
  assert.match(document, /its own way to save numbered documents[^\n]*use that/);
  assert.match(document, /already covers this topic, update it and create no new one/);
  assert.match(document, /`docs\/research\/NNN-research-\[slug\]\.md`/);
  assert.match(document, /highest number in the folder plus one, in three digits/);
  assert.ok(document.includes('](assets/research-template.md)'), 'the template is linked');
  assert.ok(skill().indexOf('### Conclusion') < skill().indexOf('### Document'), 'the conclusion comes first');
  assert.ok(skill().indexOf('### Document') < skill().indexOf('### Record'), 'the record comes last');
});

test('the record follows the repository instruction file, shows the exact draft and waits for approval', () => {
  const record = section('Record');
  assert.match(record, /instruction file/);
  assert.match(record, /says nothing[^\n]*say so and record nothing/);
  assert.match(record, /show the exact draft/);
  assert.match(record, /Write it only after the person approves/);
  assert.match(record, /tools the session already has/);
});

test('no secret or personal data enters the document, the record or a subagent brief, nor the skill folder', () => {
  assert.match(section('Limits'), /No secret[^\n]*no personal data[^\n]*the document, the record or a subagent brief/);
  for (const file of filesOf(skillDir)) {
    const content = readFileSync(file, 'utf8');
    const where = relative(skillDir, file);
    assert.doesNotMatch(content, /\/Users\/|\/home\/[a-z]|~\/Git\b/, `${where}: no user path`);
    assert.doesNotMatch(content, /\b[0-9a-f]{32}\b/, `${where}: no page or database identifier`);
    assert.doesNotMatch(content, /[\w.+-]+@[\w-]+\.[a-z]{2,}/i, `${where}: no email address`);
  }
});

test('a host without subagents or a question tool reads inline and asks in text', () => {
  assert.match(section('3. Read in parallel'), /Without subagents, read the areas yourself/);
  assert.match(section('4. Converse'), /host without one[^\n]*in text/);
});

test('the template has every section the close fills', () => {
  const template = readFileSync(join(skillDir, 'assets', 'research-template.md'), 'utf8');
  const headings = [...template.matchAll(/^## (.+)$/gm)].map(([, title]) => title);
  assert.deepEqual(headings, ['Question', 'Why', 'Findings', 'Options', 'Recommendation', 'What could fail', 'Design', 'Open', 'Record']);
});

test('the trigger queries are labeled, dominated by near misses, and never name the skill', () => {
  const { queries } = JSON.parse(readFileSync(join(root, 'test', 'fixtures', 'exploring-ideas', 'trigger-queries.json'), 'utf8'));
  assert.ok(queries.length >= 18, `at least 18 queries (${queries.length})`);
  assert.equal(new Set(queries.map(({ id }) => id)).size, queries.length, 'ids are unique');
  const triggers = queries.filter(({ expect }) => expect === 'trigger');
  const skips = queries.filter(({ expect }) => expect === 'skip');
  assert.equal(triggers.length + skips.length, queries.length, 'every query expects trigger or skip');
  assert.ok(triggers.length >= 7, 'at least 7 queries must trigger');
  assert.ok(skips.length > triggers.length, 'near misses dominate');
  for (const { id, text } of queries) {
    assert.ok(typeof text === 'string' && text.length > 10, `${id}: has a text`);
    assert.doesNotMatch(text, /exploring-ideas/, `${id}: does not name the skill`);
  }
  for (const { id, owner } of skips) assert.ok(typeof owner === 'string' && owner.length > 0, `${id}: a near miss says who handles it`);
});
