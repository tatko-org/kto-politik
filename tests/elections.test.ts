import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { electionSnapshot, parliamentRoster } from '../src/lib/election-schema.js';
import { officialMpProfile, type ElectionId } from '../src/lib/elections.js';
import summary from '../src/lib/data/election-index.json';
import roster from '../src/lib/data/parliament.json';

const readElection = (id: ElectionId) => electionSnapshot.parse(JSON.parse(readFileSync(new URL(`../static/data/volby/${id}.json`, import.meta.url), 'utf8')));

test('all 25 parliamentary lists include non-winning and withdrawn candidacies', () => {
  const data = readElection('nrsr-2023');
  assert.equal(data.sources.length, 25);
  assert.equal(data.candidates.length, 2722);
  assert.equal(data.candidates.filter((row) => row[8] === 'elected').length, 150);
  assert.equal(data.candidates.filter((row) => row[8] === 'withdrawn').length, 86);
  assert.ok(data.candidates.some((row) => row[8] === null));
});

test('EP includes every registered list, even the one absent from the vote results', () => {
  const data = readElection('ep-2024');
  assert.equal(data.sources.length, 24);
  const withdrawn = data.candidates.filter((row) => row[8] === 'list-withdrawn');
  assert.equal(withdrawn.length, 15);
  assert.ok(withdrawn.every((row) => data.nominations[row[3]] === 'Pirátska strana - Slovensko'));
  assert.equal(data.candidates.filter((row) => row[8] === 'elected').length, 15);
});

test('regional and municipal candidate lists preserve both race types without inferring results or collecting private fields', () => {
  for (const id of ['vuc-2026', 'komunalne-2026'] as const) {
    const data = readElection(id);
    assert.equal(data.candidates.length, summary[id].count);
    assert.equal(new Set(data.candidates.map((row) => row[4])).size, 2);
    assert.ok(data.candidates.every((row) => row[5] !== null && row[8] === null && row.length === 9));
    if (id === 'komunalne-2026') assert.ok(data.candidates.every((row) => row[6] !== null));
  }
});

test('the roster has 150 independently sourced members and links to official IDs', () => {
  const { members, source } = parliamentRoster.parse(roster);
  assert.equal(members.length, 150);
  assert.equal(new URL(source).hostname, 'parlamentsr.sk');
  const profile = new URL(officialMpProfile(1198));
  assert.equal(profile.hostname, 'www.nrsr.sk');
  assert.equal(profile.searchParams.get('PoslanecID'), '1198');
  assert.ok(members.some((member) => member.id === 1198));
  assert.ok(members.every((member) => Object.keys(member).length === 4));
});