import assert from 'node:assert/strict';
import { test } from 'node:test';
import national from '../static/data/volby/nrsr-2023.json';
import { electionSnapshot, type Candidate } from '../src/lib/election-schema.js';
import { candidateHref, candidateName, directoryPeople, findCandidate, linkedCandidateSlug, parliamentRecords } from '../src/lib/person-records.js';

const snapshot = electionSnapshot.parse(national);

test('linked mandates share a detail page with their catalog roles', () => {
  const { person, officialUrl } = parliamentRecords.find(({ id }) => id === 1114)!;
  assert.equal(person.slug, 'michal-simecka');
  assert.ok(person.roles.some(({ institution }) => institution === 'national-council'));
  assert.ok(person.roles.some(({ institution }) => institution === 'party'));
  assert.match(officialUrl, /PoslanecID=1114/);
  assert.equal(directoryPeople.filter(({ name }) => name === person.name).length, 1);
  assert.ok(directoryPeople.some(({ slug }) => slug === 'nrsr-1198'));
});

test('linked candidacies point to the existing profile, not to someone with only a matching name', () => {
  const fico = snapshot.candidates.find((row) => candidateName(row) === 'Robert Fico')!;
  assert.equal(candidateHref('nrsr-2023', fico), '/politici/robert-fico/');
  const otherRace: Candidate = [...fico];
  otherRace[2] += 100;
  assert.equal(linkedCandidateSlug('nrsr-2023', otherRace), undefined);
  const otherName: Candidate = [...fico];
  otherName[0] = 'Martin';
  assert.equal(linkedCandidateSlug('nrsr-2023', otherName), undefined);
});

test('standalone candidate detail URLs round-trip a specific ballot record', () => {
  const row = snapshot.candidates[0];
  const url = new URL(candidateHref('nrsr-2023', row), 'https://example.org');
  const key = url.searchParams.get('zaznam')!;
  assert.equal(url.pathname, '/politici/kandidat/');
  assert.equal(url.searchParams.get('volby'), 'nrsr-2023');
  assert.equal(findCandidate(snapshot, key, url.searchParams.get('meno')!), row);
  assert.equal(findCandidate(snapshot, key, 'Another name'), undefined);
});
