import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { parties } from '../src/lib/catalog.js';
import { electionSnapshot } from '../src/lib/election-schema.js';
import { nominationPartyIds, partyCandidateLists } from '../src/lib/party-candidates.js';

const read = (id: string) => electionSnapshot.parse(JSON.parse(readFileSync(new URL(`../static/data/volby/${id}.json`, import.meta.url), 'utf8')));

test('party pages include full national lists, not only elected or linked profiles', () => {
  const snapshot = read('nrsr-2023');
  const [list] = partyCandidateLists('218725', snapshot);
  assert.equal(list.nomination, 'Progresívne Slovensko');
  assert.equal(list.joint, false);
  const candidates = snapshot.candidates.filter((row) => row[4] === list.sourceIndex);
  assert.equal(candidates.length, 150);
  assert.ok(candidates.some((row) => row[8] !== 'elected'));
});

test('historical labels and coalition partners are explicit; joint lists are not personal membership', () => {
  const snapshot = read('nrsr-2023');
  const [slovensko] = partyCandidateLists('201471', snapshot);
  assert.equal(slovensko.joint, true);
  assert.deepEqual(partyCandidateLists('223985', snapshot), [slovensko]);
  assert.deepEqual(partyCandidateLists('153164', snapshot), [slovensko]);
  assert.equal(partyCandidateLists('152973', snapshot)[0].nomination, 'Kresťanskodemokratické hnutie');
  assert.equal(partyCandidateLists('200623', snapshot)[0].nomination, 'SME RODINA');
  assert.deepEqual(nominationPartyIds('Some coalition with Progresívne Slovensko'), []);
  assert.deepEqual(partyCandidateLists('228341', snapshot), []);
});

test('withdrawn EP list remains visible and all mappings reference catalog IDs', () => {
  const snapshot = read('ep-2024');
  const [pirates] = partyCandidateLists('159071', snapshot);
  const candidates = snapshot.candidates.filter((row) => row[4] === pirates.sourceIndex);
  assert.equal(candidates.length, 15);
  assert.ok(candidates.every((row) => row[8] === 'list-withdrawn'));
  for (const id of ['nrsr-2023', 'ep-2024']) {
    for (const source of read(id).sources) {
      const ids = nominationPartyIds(source.label.replace(/^\d+\. /u, ''));
      assert.equal(new Set(ids).size, ids.length);
      assert.ok(ids.every((id) => parties.some((party) => party.id === id)));
    }
  }
});
